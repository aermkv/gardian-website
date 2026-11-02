import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { TY_GARD_SCENE as C, type ProductScene } from './ty-gard-3d.config';

/**
 * Interactive Ty-Gard / IBC scene for the products card. A port of the Gardian Tech Hub viewer
 * (interactive_website_2.0: scene.js, lighting.js, modelLoader.js) reduced to what one fixed scene
 * needs: same renderer, tone mapping, HDRI + sun lighting, fading shadow floor, material handling,
 * OrbitControls settings and uniform zoom step. Differences for the homepage: white background,
 * layer toggle buttons instead of the layer panel (layers fade instead of switching at once), no keyboard
 * flight (it would capture page keys), and the mouse wheel zooms only with Ctrl/⌘ or a trackpad pinch,
 * so scrolling the page over the card keeps working.
 */

/** Layer ids of the product scenes (`layer` in ty-gard-3d.config.ts, ids of the layer buttons). */
export type TyGardLayer = 'container' | 'ty-patch' | 'ty-gard' | 'railcar' | 'cargo' | 'shock-gard';

/** A material of a layer with the values it had after loading, restored once the layer is fully shown again. */
interface FadeMaterial {
  material: THREE.Material;
  opacity: number;
  transparent: boolean;
}

/** Fade state of one layer: alpha runs from `from` to `target` over `duration` ms starting at `start`. */
interface LayerFade {
  roots: THREE.Object3D[];
  materials: FadeMaterial[];
  alpha: number;
  from: number;
  target: number;
  start: number;
  duration: number;
}

function collectMaterials(roots: THREE.Object3D[]): FadeMaterial[] {
  const seen = new Set<THREE.Material>();
  roots.forEach((root) =>
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((material) => {
        if (material) seen.add(material);
      });
    }),
  );
  return [...seen].map((material) => ({ material, opacity: material.opacity, transparent: material.transparent }));
}

/**
 * Applies a layer's alpha: 1 restores the loaded materials (opaque again, no sorting cost), 0 hides the models
 * (so they stop casting shadows), anything between draws them transparent at alpha × their own opacity.
 */
function applyLayerAlpha(layer: LayerFade): void {
  const alpha = layer.alpha;
  layer.roots.forEach((root) => (root.visible = alpha > 0));
  layer.materials.forEach((entry) => {
    const transparent = alpha < 1 ? true : entry.transparent;
    if (entry.material.transparent !== transparent) {
      entry.material.transparent = transparent;
      entry.material.needsUpdate = true;
    }
    entry.material.opacity = entry.opacity * alpha;
  });
}


function toVector3(value: readonly number[]): THREE.Vector3 {
  return new THREE.Vector3(value[0] ?? 0, value[1] ?? 0, value[2] ?? 0);
}

/** Shadow-only floor material whose opacity fades along the sun direction (scene.js createGradientShadowMaterial). */
function createGradientShadowMaterial(): THREE.ShadowMaterial {
  const material = new THREE.ShadowMaterial({ color: 0x000000, opacity: 1 });
  const nearOpacity = Math.max(0, Math.min(1, C.shadowOpacity));
  const farOpacity = Math.min(Math.max(0, Math.min(1, C.shadowOpacityFar)), nearOpacity);
  const fadeDistance = Math.max(0.0001, C.shadowFadeDistance);
  const vertical = THREE.MathUtils.degToRad(C.sunAngle[0]);
  const horizontal = THREE.MathUtils.degToRad(C.sunAngle[1]);
  const shadowX = -(Math.sin(vertical) * Math.cos(horizontal));
  const shadowZ = -(Math.sin(vertical) * Math.sin(horizontal));
  const length = Math.hypot(shadowX, shadowZ);
  const fadeDirection = length > 0.0001 ? new THREE.Vector2(shadowX / length, -shadowZ / length) : new THREE.Vector2(1, 0);
  material.opacity = nearOpacity;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.shadowOpacityNear = { value: nearOpacity };
    shader.uniforms.shadowOpacityFar = { value: farOpacity };
    shader.uniforms.shadowFadeDistance = { value: fadeDistance };
    shader.uniforms.shadowFadeDirection = { value: fadeDirection.clone() };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vShadowPlanePosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShadowPlanePosition = position.xy;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        [
          '#include <common>',
          'varying vec2 vShadowPlanePosition;',
          'uniform float shadowOpacityNear;',
          'uniform float shadowOpacityFar;',
          'uniform float shadowFadeDistance;',
          'uniform vec2 shadowFadeDirection;',
        ].join('\n'),
      )
      .replace(
        'gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',
        [
          'float shadowDirectionalDistance = max(dot(vShadowPlanePosition, shadowFadeDirection), 0.0);',
          'float shadowFade = smoothstep(0.0, max(shadowFadeDistance, 0.0001), shadowDirectionalDistance);',
          'float fadedShadowOpacity = mix(shadowOpacityNear, shadowOpacityFar, shadowFade);',
          'gl_FragColor = vec4( color, fadedShadowOpacity * ( 1.0 - getShadowMask() ) );',
        ].join('\n'),
      );
  };
  material.customProgramCacheKey = () => 'gradient-shadow-material-v1';
  return material;
}

function readNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Material preparation of modelLoader.js: colour spaces, normal scale, env intensity, frosted glass extras. */
function prepareMaterial(
  source: THREE.Material,
  cache: Map<THREE.Material, THREE.Material>,
  mipmaps: number | undefined,
): THREE.Material {
  const cached = cache.get(source);
  if (cached) return cached;
  let material = source as THREE.MeshStandardMaterial;
  const extras = (material.userData ?? {}) as Record<string, unknown>;
  const transparencyRoughness = readNumber(extras.transparency_roughness);
  if (transparencyRoughness !== null && transparencyRoughness > 0 && !(material as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
    const physical = new THREE.MeshPhysicalMaterial();
    physical.copy(material);
    physical.name = material.name;
    physical.userData = { ...material.userData };
    material = physical;
  }

  const processTexture = (texture: THREE.Texture | null, kind: 'color' | 'data') => {
    if (!texture) return;
    texture.flipY = false;
    texture.colorSpace = kind === 'color' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (mipmaps === 9729) {
      // WebGL LINEAR without mipmaps ("sharp_textures" in the Tech Hub settings).
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
    }
    texture.needsUpdate = true;
  };
  processTexture(material.map, 'color');
  processTexture(material.emissiveMap, 'color');
  processTexture(material.normalMap, 'data');
  processTexture(material.bumpMap, 'data');
  processTexture(material.roughnessMap, 'data');
  processTexture(material.metalnessMap, 'data');
  processTexture(material.aoMap, 'data');
  processTexture(material.displacementMap, 'data');

  if (material.normalMap && material.normalScale && (Math.abs(material.normalScale.x) < 1 || Math.abs(material.normalScale.y) < 1)) {
    material.normalScale.set(1, 1);
  }
  if ('envMapIntensity' in material) material.envMapIntensity = 1.0;

  if (transparencyRoughness !== null && transparencyRoughness > 0) {
    const depth = readNumber(extras.transparency_depth);
    const thickness = depth !== null && depth > 0 ? depth : 0.2;
    material.transparent = true;
    material.depthWrite = false;
    material.roughness = Math.max(material.roughness ?? 0, THREE.MathUtils.clamp(transparencyRoughness, 0, 1));
    const physical = material as THREE.MeshPhysicalMaterial;
    if (physical.isMeshPhysicalMaterial) {
      physical.transmission = 1.0;
      physical.metalness = 0.0;
      physical.thickness = Math.max(0.01, thickness);
      physical.attenuationDistance = Math.max(0.01, thickness * 15);
      if (!Number.isFinite(physical.ior) || physical.ior <= 0) physical.ior = 1.5;
      const color = extras.transparency_color;
      if (typeof color === 'string' && color.trim()) {
        physical.attenuationColor.set(color.trim());
      } else if (Array.isArray(color) && color.length >= 3) {
        physical.attenuationColor.setRGB(
          THREE.MathUtils.clamp(Number(color[0]), 0, 1),
          THREE.MathUtils.clamp(Number(color[1]), 0, 1),
          THREE.MathUtils.clamp(Number(color[2]), 0, 1),
        );
      } else {
        physical.attenuationColor.setRGB(1, 1, 1);
      }
      const thinWalled = extras.thin_walled;
      if (thinWalled === true || thinWalled === 'true' || thinWalled === 1 || thinWalled === '1') {
        physical.side = THREE.DoubleSide;
      }
    }
  }
  material.needsUpdate = true;
  cache.set(source, material);
  return material;
}

function processModel(root: THREE.Object3D, mipmaps: number | undefined): void {
  const cache = new Map<THREE.Material, THREE.Material>();
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const geometry = mesh.geometry;
    if (geometry && !geometry.attributes.uv2 && geometry.attributes.uv) {
      geometry.setAttribute('uv2', geometry.attributes.uv.clone());
    }
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((material) => prepareMaterial(material, cache, mipmaps));
    } else if (mesh.material) {
      mesh.material = prepareMaterial(mesh.material, cache, mipmaps);
    }
  });
}

export interface TyGardViewer {
  /** Animates the camera back to the start view (Tech Hub "home" button: 1500 ms, ease-out cubic). */
  reset(): void;
  /** One zoom step (Tech Hub zoom_step_distance 0.35) along the view direction, eased in and out. */
  zoom(direction: 1 | -1): void;
  /** Continuous zoom while a button is held (1 = in, -1 = out, 0 = released): speed ramps up, then glides to a stop. */
  setZoomHold(direction: 1 | -1 | 0): void;
  /** Fades a layer in or out (layerFadeMs, ease-in-out); a toggle during a fade reverses it from where it is. */
  setLayerVisible(layer: TyGardLayer, visible: boolean): void;
  dispose(): void;
}

/**
 * Mounts a product scene (Ty-Gard / IBC by default, Shock-Gard / Auto Parts from PRODUCT_SCENES): models, scale and
 * start camera come from `product`, everything else from the shared settings.
 */
export async function mountTyGardViewer(
  container: HTMLElement,
  onProgress: (fraction: number) => void = () => {},
  product: ProductScene = C,
): Promise<TyGardViewer> {
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.backgroundColor);
  const camera = new THREE.PerspectiveCamera(C.fov, width / height, C.near, C.far);

  const startPosition = toVector3(product.startCameraPosition);
  const startTarget = toVector3(product.startCameraTarget);
  const zoomOut = Math.min(C.mobileCameraZoomOut, Math.max(1, C.referenceAspect / (width / height)));
  if (zoomOut > 1) {
    startPosition.sub(startTarget).multiplyScalar(zoomOut).add(startTarget);
  }
  camera.position.copy(startPosition);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: C.powerPreference });
  const basePixelRatio = Math.min(window.devicePixelRatio || 1, C.maxDevicePixelRatio);
  renderer.setPixelRatio(basePixelRatio);
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.LinearToneMapping;
  renderer.toneMappingExposure = C.toneMappingExposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = true;
  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.outline = 'none';
  canvas.setAttribute('aria-hidden', 'true');
  container.append(canvas);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = C.orbitDampingFactor;
  controls.screenSpacePanning = true;
  controls.minDistance = 0.001;
  controls.maxDistance = 100;
  controls.maxPolarAngle = Math.PI;
  controls.enableZoom = false;
  controls.enableRotate = true;
  controls.enablePan = true;
  controls.rotateSpeed = C.rotateSpeed;
  controls.panSpeed = C.panSpeed;
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN };
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.PAN };
  controls.target.copy(startTarget);
  controls.update();
  // OrbitControls sets touch-action: none; on the homepage vertical swipes must keep scrolling the page,
  // so only horizontal one-finger drags rotate (two-finger pinch/pan are handled below).
  canvas.style.touchAction = 'pan-y';
  const baseOrbitDistance = camera.position.distanceTo(controls.target);

  // Pan speed grows when the camera is very close to the target (scene.js updatePanSpeedForDistance).
  const updatePanSpeed = () => {
    const distance = camera.position.distanceTo(controls.target);
    const floor = Math.max(controls.minDistance, baseOrbitDistance * 0.05, 0.1);
    controls.panSpeed = C.panSpeed * (distance > 0 && distance < floor ? floor / distance : 1);
  };

  // ---- Render on demand: frames only while something moves, low pixel ratio during interaction.
  let frameId = 0;
  let interacting = false;
  let stillFrames = 0;
  let lastTick = performance.now();
  const render = () => renderer.render(scene, camera);

  // ---- Smooth zoom (buttons): the camera-target distance follows zoomTarget through a critically damped
  // spring (Unity-style SmoothDamp): starts from rest, accelerates, decelerates, never overshoots.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let zoomTarget: number | null = null;
  let zoomVelocity = 0;
  let zoomHold: { direction: 1 | -1; since: number; from: number } | null = null;
  const cameraDistance = () => camera.position.distanceTo(controls.target);
  const clampDistance = (distance: number) => Math.min(controls.maxDistance, Math.max(controls.minDistance, distance));
  const setCameraDistance = (distance: number) => {
    const offset = camera.position.clone().sub(controls.target);
    const length = offset.length();
    if (!Number.isFinite(length) || length === 0) return;
    camera.position.copy(controls.target).add(offset.multiplyScalar(distance / length));
  };
  const stopSmoothZoom = () => {
    zoomTarget = null;
    zoomVelocity = 0;
    zoomHold = null;
  };
  const stepZoom = (dt: number) => {
    if (zoomTarget === null && !zoomHold) return false;
    const current = cameraDistance();
    let target = zoomTarget ?? current;
    if (zoomHold) {
      // Hold: the target moves at a speed that eases in (smoothstep over zoomHoldRamp) up to the Tech Hub
      // hold rate. Travel is integrated in closed form from the hold start, so it does not depend on the
      // frame rate: ∫ smoothstep = R·(u³ − u⁴/2) during the ramp, then full speed.
      const ramp = C.zoomHoldRamp;
      const held = (performance.now() - zoomHold.since) / 1000;
      const u = Math.min(held / ramp, 1);
      const travelled = held < ramp ? ramp * (u ** 3 - u ** 4 / 2) : ramp / 2 + (held - ramp);
      target = clampDistance(zoomHold.from - zoomHold.direction * C.zoomHoldSpeed * travelled);
    }
    zoomTarget = target;
    let next = target;
    if (!reducedMotion.matches) {
      const omega = 2 / C.zoomSmoothTime;
      const x = omega * dt;
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const change = current - target;
      const temp = (zoomVelocity + omega * change) * dt;
      zoomVelocity = (zoomVelocity - omega * temp) * decay;
      next = target + (change + temp) * decay;
      if (target - current > 0 === next > target) {
        next = target;
        zoomVelocity = 0;
      }
    }
    setCameraDistance(clampDistance(next));
    updatePanSpeed();
    if (!zoomHold && Math.abs(next - target) < 1e-4 && Math.abs(zoomVelocity) < 1e-3) {
      setCameraDistance(target);
      stopSmoothZoom();
    }
    return true;
  };

  // Camera fly-back (scene.js animateCameraToPosition): lerp position and target with ease-out cubic.
  let flight: { start: number; duration: number; fromPos: THREE.Vector3; fromTarget: THREE.Vector3 } | null = null;
  const stepFlight = () => {
    if (!flight) return false;
    const progress = Math.min((performance.now() - flight.start) / flight.duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    camera.position.lerpVectors(flight.fromPos, startPosition, eased);
    controls.target.lerpVectors(flight.fromTarget, startTarget, eased);
    if (progress >= 1) {
      flight = null;
      updatePanSpeed();
    }
    return true;
  };

  // ---- Layer fades (filled once the models are loaded).
  const layers = new Map<TyGardLayer, LayerFade>();
  const stepLayers = () => {
    let fading = false;
    const now = performance.now();
    layers.forEach((layer) => {
      if (layer.alpha === layer.target) return;
      const progress = layer.duration > 0 ? Math.min((now - layer.start) / layer.duration, 1) : 1;
      // Ease-in-out cubic: the layer starts and ends its fade gently.
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      layer.alpha = progress >= 1 ? layer.target : layer.from + (layer.target - layer.from) * eased;
      applyLayerAlpha(layer);
      fading = true;
    });
    return fading;
  };

  const tick = () => {
    frameId = 0;
    const now = performance.now();
    const dt = Math.min((now - lastTick) / 1000, 0.1);
    lastTick = now;
    const flying = stepFlight();
    const zooming = stepZoom(dt);
    const fading = stepLayers();
    const changed = controls.update();
    render();
    if (flying || zooming || fading || changed || interacting) {
      stillFrames = 0;
      requestRender();
    } else if (renderer.getPixelRatio() !== basePixelRatio && ++stillFrames >= 5) {
      renderer.setPixelRatio(basePixelRatio);
      render();
    } else if (renderer.getPixelRatio() !== basePixelRatio) {
      requestRender();
    }
  };
  const requestRender = () => {
    if (frameId) return;
    // Coming out of idle: start the frame clock now so the first animated step is not one huge dt.
    if (performance.now() - lastTick > 100) lastTick = performance.now() - 1000 / 60;
    frameId = requestAnimationFrame(tick);
  };
  controls.addEventListener('change', requestRender);
  controls.addEventListener('start', () => {
    flight = null;
    interacting = true;
    renderer.setPixelRatio(Math.min(C.lowQualityPixelRatio, basePixelRatio));
    requestRender();
  });
  controls.addEventListener('end', () => {
    interacting = false;
    requestRender();
  });

  // ---- Uniform zoom step along the view direction (scene.js adjustCameraDolly).
  const dolly = (step: number) => {
    flight = null;
    stopSmoothZoom();
    const offset = controls.target.clone().sub(camera.position);
    const distance = offset.length();
    if (!Number.isFinite(distance) || distance === 0) return;
    let desired = step;
    if (step > 0) {
      const remaining = distance - controls.minDistance;
      if (remaining <= 0) return;
      desired = Math.min(step, remaining);
    } else {
      const remaining = controls.maxDistance - distance;
      if (remaining <= 0) return;
      desired = -Math.min(-step, remaining);
    }
    camera.position.add(offset.normalize().multiplyScalar(desired));
    updatePanSpeed();
    controls.update();
    requestRender();
  };

  const onWheel = (event: WheelEvent) => {
    // Plain wheel scrolls the page; Ctrl/⌘ + wheel and trackpad pinch (sent as ctrl+wheel) zoom.
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const trackpadLike = Math.abs(event.deltaY) < 60;
    const step = C.zoomStepDistance * (trackpadLike ? C.pinchZoomSpeedScale : 1);
    dolly(event.deltaY > 0 ? -step : step);
  };
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  // ---- Two-finger touch: pinch = uniform zoom steps, drag = screen-space pan (scene.js installUniformZoomHandlers).
  let pinchLast: number | null = null;
  let pinchAccum = 0;
  let mode: 'none' | 'pinch' | 'pan' = 'none';
  let lastCenter = { x: 0, y: 0 };
  const touchDistance = (a: Touch, b: Touch) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
  const touchCenter = (a: Touch, b: Touch) => ({ x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
  const panBy = (dx: number, dy: number) => {
    flight = null;
    const offset = camera.position.clone().sub(controls.target);
    let targetDistance = offset.length();
    const floor = Math.max(controls.minDistance, baseOrbitDistance * 0.05, 0.1);
    if (!Number.isFinite(targetDistance) || targetDistance < floor) targetDistance = floor;
    targetDistance *= Math.tan((camera.fov * Math.PI) / 180 / 2);
    const panX = (2 * dx * targetDistance) / (canvas.clientWidth || 1);
    const panY = (2 * dy * targetDistance) / (canvas.clientHeight || 1);
    const move = new THREE.Vector3();
    const axis = new THREE.Vector3();
    move.add(axis.setFromMatrixColumn(camera.matrix, 0).multiplyScalar(-panX));
    move.add(axis.setFromMatrixColumn(camera.matrix, 1).multiplyScalar(panY));
    camera.position.add(move);
    controls.target.add(move);
    controls.update();
    requestRender();
  };
  canvas.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 2) return;
      pinchLast = touchDistance(event.touches[0]!, event.touches[1]!);
      pinchAccum = 0;
      mode = 'none';
      lastCenter = touchCenter(event.touches[0]!, event.touches[1]!);
    },
    { passive: false, capture: true },
  );
  canvas.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length !== 2 || pinchLast === null) return;
      const distance = touchDistance(event.touches[0]!, event.touches[1]!);
      const deltaDistance = distance - pinchLast;
      pinchLast = distance;
      const center = touchCenter(event.touches[0]!, event.touches[1]!);
      const dx = center.x - lastCenter.x;
      const dy = center.y - lastCenter.y;
      lastCenter = center;
      if (mode === 'none') {
        if (Math.abs(deltaDistance) >= 6 && Math.abs(deltaDistance) > Math.hypot(dx, dy) * 0.75) mode = 'pinch';
        else if (Math.hypot(dx, dy) >= 4) mode = 'pan';
      }
      if (mode === 'pinch') {
        event.preventDefault();
        event.stopPropagation();
        pinchAccum += deltaDistance;
        let steps = 0;
        while (Math.abs(pinchAccum) >= C.pinchStepThreshold && steps < 8) {
          const direction = pinchAccum > 0 ? 1 : -1;
          dolly(direction * C.zoomStepDistance * C.touchPinchSpeedScale);
          pinchAccum -= direction * C.pinchStepThreshold;
          steps += 1;
        }
      } else if (mode === 'pan') {
        event.preventDefault();
        event.stopPropagation();
        panBy(dx, dy);
      }
    },
    { passive: false, capture: true },
  );
  const touchEnd = () => {
    pinchLast = null;
    pinchAccum = 0;
    mode = 'none';
  };
  canvas.addEventListener('touchend', touchEnd);
  canvas.addEventListener('touchcancel', touchEnd);

  // Cursor: grab while panning with the right/middle button.
  canvas.addEventListener('pointerenter', () => (canvas.style.cursor = 'grab'));
  canvas.addEventListener('pointerleave', () => (canvas.style.cursor = 'auto'));
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button === 1 || event.button === 2) canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointerup', (event) => {
    if (event.button === 1 || event.button === 2) canvas.style.cursor = 'grab';
  });

  // ---- Floor with fading shadows.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(C.shadowFloorRadius, 64), createGradientShadowMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.001;
  floor.receiveShadow = true;
  floor.renderOrder = 1;
  floor.visible = C.planeVisible;
  scene.add(floor);

  // ---- Sun (lighting.js setupDirectionalLight + setupShadows).
  const sun = new THREE.DirectionalLight(C.sunColor, C.sunBrightness);
  const vertical = THREE.MathUtils.degToRad(C.sunAngle[0]);
  const horizontal = THREE.MathUtils.degToRad(C.sunAngle[1]);
  sun.position.set(
    10 * Math.sin(vertical) * Math.cos(horizontal),
    10 * Math.cos(vertical),
    10 * Math.sin(vertical) * Math.sin(horizontal),
  );
  sun.castShadow = true;
  sun.shadow.mapSize.set(C.shadowMapSize, C.shadowMapSize);
  sun.shadow.bias = C.shadowBias;
  sun.shadow.normalBias = C.shadowNormalBias;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 50 });
  sun.shadow.camera.updateProjectionMatrix();

  // ---- Resize with the card.
  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  });
  resizeObserver.observe(container);

  // ---- Load HDRI + all models (progress = loaded parts / total parts).
  const draco = new DRACOLoader();
  draco.setDecoderPath(C.dracoDecoderPath);
  draco.setDecoderConfig({ type: 'wasm' });
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(draco);

  const total = product.models.length + 1;
  let done = 0;
  const step = () => onProgress(++done / total);

  const environment = new RGBELoader()
    .loadAsync(`${C.base}${C.hdriPath}`)
    .then((hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = hdr;
      // Same assignment as the Tech Hub viewer (three r160 has no effect for this property).
      (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = C.hdriIntensity;
      step();
    })
    .catch(() => {
      scene.add(new THREE.AmbientLight('#FFFFFF', 0.1));
      step();
    });

  const models = product.models.map((entry) =>
    gltfLoader.loadAsync(`${product.base}${entry.file}`).then((gltf) => {
      processModel(gltf.scene, entry.mipmaps);
      if (product.scale !== 1) gltf.scene.scale.setScalar(product.scale);
      step();
      return gltf.scene;
    }),
  );

  const loaded = await Promise.all(models);
  await environment;
  loaded.forEach((model) => scene.add(model));
  product.models.forEach((entry, index) => {
    if (!entry.layer) return;
    const name = entry.layer as TyGardLayer;
    const layer = layers.get(name);
    if (layer) layer.roots.push(loaded[index]!);
    else layers.set(name, { roots: [loaded[index]!], materials: [], alpha: 1, from: 1, target: 1, start: 0, duration: 0 });
  });
  layers.forEach((layer) => (layer.materials = collectMaterials(layer.roots)));
  scene.add(sun);
  render();
  draco.dispose();

  return {
    reset() {
      stopSmoothZoom();
      flight = {
        start: performance.now(),
        duration: 1500,
        fromPos: camera.position.clone(),
        fromTarget: controls.target.clone(),
      };
      requestRender();
    },
    zoom(direction) {
      flight = null;
      // Consecutive clicks add up: each step is taken from where the previous one is heading.
      zoomTarget = clampDistance((zoomTarget ?? cameraDistance()) - direction * C.zoomStepDistance);
      requestRender();
    },
    setZoomHold(direction) {
      if (direction === 0) {
        zoomHold = null;
      } else {
        flight = null;
        zoomHold = { direction, since: performance.now(), from: zoomTarget ?? cameraDistance() };
        // Lower resolution while the camera keeps moving (Tech Hub does the same during repeats).
        renderer.setPixelRatio(Math.min(C.lowQualityPixelRatio, basePixelRatio));
      }
      requestRender();
    },
    setLayerVisible(name, visible) {
      const layer = layers.get(name);
      if (!layer) return;
      const target = visible ? 1 : 0;
      if (layer.target === target) return;
      layer.from = layer.alpha;
      layer.target = target;
      layer.start = performance.now();
      // A reversed fade only covers the distance left, at the same speed.
      layer.duration = reducedMotion.matches ? 0 : C.layerFadeMs * Math.abs(target - layer.alpha);
      requestRender();
    },
    dispose() {
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

