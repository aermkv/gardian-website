import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import type { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { createVersionedManager } from './asset-versions';
import { DARK_VIEWER, FLOOR_TINT, TY_GARD_SCENE as C, type BakedShadow, type ProductScene } from './ty-gard-3d.config';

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
export type TyGardLayer = 'container' | 'ty-patch' | 'ty-gard' | 'railcar' | 'cargo' | 'shock-gard' | 'details';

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

/** Recolours materials listed in C.materialColors (e.g. the white cab, a touch greyer than the page). */
function applyMaterialColors(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((material) => {
      const hex = material && C.materialColors[material.name];
      const colored = material as THREE.MeshStandardMaterial;
      if (hex && colored.color) colored.color.set(hex);
    });
  });
}

/**
 * Light floor grid (Anton 04.11): anti-aliased lines (screen-space width via fwidth, so no moiré towards the horizon)
 * on the y = 0 plane, fading out with the horizontal distance from the middle of the scene.
 */
function createFloorGrid(): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(C.floorGridColor) },
      uOpacity: { value: C.floorGridOpacity },
      uCell: { value: C.floorGridCell },
      uLineWidth: { value: C.floorGridLineWidth },
      uCenter: { value: new THREE.Vector2() },
      uFadeStart: { value: C.floorGridFadeStart },
      uFadeEnd: { value: C.floorGridFadeEnd },
    },
    vertexShader: /* glsl */ `
      varying vec2 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uCell;
      uniform float uLineWidth;
      uniform vec2 uCenter;
      uniform float uFadeStart;
      uniform float uFadeEnd;
      varying vec2 vWorld;
      void main() {
        vec2 coord = vWorld / uCell;
        vec2 width = fwidth(coord);
        vec2 dist = abs(fract(coord - 0.5) - 0.5) / max(width, vec2(1e-4));
        float line = 1.0 - min(min(dist.x, dist.y) / uLineWidth, 1.0);
        // Cells smaller than ~2 px (grazing view) would shimmer: let the lines go before they get that dense.
        float density = 1.0 - smoothstep(0.25, 0.5, max(width.x, width.y));
        float fade = 1.0 - smoothstep(uFadeStart, uFadeEnd, distance(vWorld, uCenter));
        float alpha = line * density * fade * uOpacity;
        if (alpha <= 0.001) discard;
        gl_FragColor = vec4(uColor, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(C.floorGridFadeEnd * 2.2, C.floorGridFadeEnd * 2.2), material);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -0.002;
  grid.renderOrder = 0;
  grid.frustumCulled = false;
  return grid;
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
  /**
   * Swaps the models for another scene (Ty-Gard application buttons): the new models are loaded first, then they
   * replace the current ones; each layer keeps its toggle state and the camera flies to the new start view.
   * A newer call wins over one that is still loading.
   */
  setScene(product: ProductScene, onProgress?: (fraction: number) => void): Promise<void>;
  /** Tech Hub dark theme on / off: background, floor grid and grey disc change at once. */
  setDark(dark: boolean): void;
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
  options: { soft?: boolean; studio?: boolean; dark?: boolean } = {},
): Promise<TyGardViewer> {
  const soft = options.soft === true;
  let dark = options.dark === true;
  // White studio (Tech Hub 2026-12-08: baked shadows, truck closer, camera 25% out) only where the page asks for it
  // (version D); elsewhere the scenes load as before: original trailer, no offsets, real-time sun shadow.
  const studio = options.studio === true;
  const view = (target: ProductScene): ProductScene =>
    studio
      ? { ...target, ...(target.studio ?? {}) }
      : {
          ...target,
          cameraDistanceScale: undefined,
          bakedShadow: undefined,
          models: target.models.map(({ offset: _offset, ...entry }) => ({
            ...entry,
            file: entry.file.replace('trailer_for_container_close_cab.gltf', 'trailer_for_container.gltf'),
          })),
        };
  product = view(product);
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.backgroundColor);
  const camera = new THREE.PerspectiveCamera(C.fov, width / height, C.near, C.far);

  const startPosition = toVector3(product.startCameraPosition);
  const startTarget = toVector3(product.startCameraTarget);
  const zoomOut = Math.min(C.mobileCameraZoomOut, Math.max(1, C.referenceAspect / (width / height)));
  // Tech Hub camera_distance_scale (white studio, 1.25) times the mobile back-off.
  const startBackOff = (target: ProductScene) => zoomOut * (target.cameraDistanceScale ?? 1);
  if (startBackOff(product) !== 1) {
    startPosition.sub(startTarget).multiplyScalar(startBackOff(product)).add(startTarget);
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
  renderer.shadowMap.type = soft ? THREE.VSMShadowMap : THREE.PCFSoftShadowMap;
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
  controls.maxPolarAngle = C.maxPolarAngle;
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
  // Soft look: the frame goes through N8AO + the output pass (tone mapping); loaded only on that page.
  let composer: EffectComposer | null = null;
  if (soft) {
    const [{ EffectComposer: Composer }, { OutputPass }, n8ao] = await Promise.all([
      import('three/examples/jsm/postprocessing/EffectComposer.js'),
      import('three/examples/jsm/postprocessing/OutputPass.js'),
      import('n8ao'),
    ]);
    composer = new Composer(renderer);
    const ao = new n8ao.N8AOPass(scene, camera, width, height);
    Object.assign(ao.configuration, {
      aoRadius: C.soft.aoRadius,
      distanceFalloff: C.soft.aoDistanceFalloff,
      intensity: C.soft.aoIntensity,
      halfRes: width < 1024,
      gammaCorrection: false,
    });
    composer.addPass(ao);
    composer.addPass(new OutputPass());
  }
  // Background of the current theme. The soft look's output pass tone-maps the whole frame (exposure 0.6), background
  // included: lift it by 1 / exposure so it ends up the intended colour (white in the light theme).
  const applyBackground = () => {
    const color = scene.background as THREE.Color;
    color.set(dark ? DARK_VIEWER.background : C.backgroundColor);
    if (composer) color.multiplyScalar(1 / C.toneMappingExposure);
  };
  applyBackground();
  const setPixelRatio = (ratio: number) => {
    renderer.setPixelRatio(ratio);
    composer?.setPixelRatio(ratio);
  };
  const render = () => (composer ? composer.render() : renderer.render(scene, camera));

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
      setPixelRatio(basePixelRatio);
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
  // Anton 04.11: the camera never goes below the floor — the polar limit keeps it above the target, and panning
  // cannot push the target under y = 0.
  controls.addEventListener('change', () => {
    if (controls.target.y >= 0) return;
    const lift = -controls.target.y;
    controls.target.y = 0;
    camera.position.y += lift;
  });
  controls.addEventListener('start', () => {
    flight = null;
    interacting = true;
    setPixelRatio(Math.min(C.lowQualityPixelRatio, basePixelRatio));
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

  // ---- Light floor grid under the shadows, centred on the scene's start target.
  const grid = createFloorGrid();
  const centerGrid = () => grid.material.uniforms.uCenter.value.set(startTarget.x, startTarget.z);
  centerGrid();
  grid.visible = C.floorGrid;
  scene.add(grid);
  const applyGridTheme = () => {
    grid.material.uniforms.uColor.value.set(dark ? DARK_VIEWER.gridColor : C.floorGridColor);
    grid.material.uniforms.uOpacity.value = dark ? DARK_VIEWER.gridOpacity : C.floorGridOpacity;
  };
  applyGridTheme();
  // The grey disc only belongs on the white studio floor (Tech Hub hides it in the dark theme).
  let tintWanted = false;

  // ---- Tech Hub white studio (contactShadows.js, we224.com 2026-12-08): a light grey disc under the model that fades
  // to the white background, and the baked shadow of the scene (Blender, its alpha is the shadow) in place of the
  // real-time sun shadow. Scenes without bakedShadow (Shock-Gard) and the soft-shadow page keep the sun shadow.
  const tint = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(FLOOR_TINT.color) },
        uCenter: { value: new THREE.Vector2() },
        uInner: { value: 1 },
        uOuter: { value: 10 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vWorld;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform vec2 uCenter;
        uniform float uInner;
        uniform float uOuter;
        varying vec2 vWorld;
        void main() {
          float alpha = 1.0 - smoothstep(uInner, uOuter, distance(vWorld, uCenter));
          if (alpha <= 0.002) discard;
          gl_FragColor = vec4(uColor, alpha);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  tint.rotation.x = -Math.PI / 2;
  tint.position.y = -0.003;
  tint.renderOrder = -1;
  tint.frustumCulled = false;
  tint.visible = false;
  scene.add(tint);

  const baked = new THREE.Mesh(
    // XY plane turned flat: the texture's top (v = 1) points to -z and its left edge to -x, as rendered in Blender.
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: { tShadow: { value: null as THREE.Texture | null }, uOpacity: { value: 1 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tShadow;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float alpha = texture2D(tShadow, vUv).a * uOpacity;
          if (alpha <= 0.002) discard;
          gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
        }
      `,
    }),
  );
  baked.renderOrder = 2;
  baked.frustumCulled = false;
  baked.visible = false;
  scene.add(baked);
  const textureLoader = new THREE.TextureLoader();
  let bakedUrl = '';

  const applyGround = (target: ProductScene, roots: THREE.Object3D[]) => {
    const shadow: BakedShadow | undefined = soft ? undefined : target.bakedShadow;
    floor.visible = C.planeVisible && !shadow;
    if (!shadow) {
      baked.visible = false;
      tintWanted = false;
      tint.visible = false;
      bakedUrl = '';
      return;
    }
    baked.position.set(shadow.center[0], 0.0015, shadow.center[1]);
    baked.scale.set(shadow.size[0], 1, shadow.size[1]);
    baked.material.uniforms.uOpacity.value = shadow.opacity;
    if (shadow.url !== bakedUrl) {
      bakedUrl = shadow.url;
      baked.visible = false;
      textureLoader.load(shadow.url, (texture) => {
        if (bakedUrl !== shadow.url) {
          texture.dispose();
          return;
        }
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        baked.material.uniforms.tShadow.value?.dispose();
        baked.material.uniforms.tShadow.value = texture;
        baked.visible = true;
        requestRender();
      });
    } else {
      baked.visible = Boolean(baked.material.uniforms.tShadow.value);
    }
    // Grey disc: centred on the models, inner / outer in half-diagonals of their footprint.
    const box = new THREE.Box3();
    roots.forEach((root) => box.expandByObject(root));
    if (box.isEmpty()) {
      tintWanted = false;
      tint.visible = false;
      return;
    }
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const halfDiagonal = Math.max(Math.hypot(size.x, size.z) / 2, 0.01);
    const uniforms = tint.material.uniforms;
    uniforms.uCenter.value.set(center.x, center.z);
    uniforms.uInner.value = halfDiagonal * FLOOR_TINT.inner;
    uniforms.uOuter.value = halfDiagonal * FLOOR_TINT.outer;
    const extent = uniforms.uOuter.value * 2.2;
    tint.scale.set(extent, extent, 1);
    tint.position.set(center.x, -0.003, center.z);
    tintWanted = true;
    tint.visible = !dark;
  };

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
  sun.shadow.bias = soft ? C.soft.shadowBias : C.shadowBias;
  if (soft) {
    sun.shadow.radius = C.soft.shadowRadius;
    sun.shadow.blurSamples = C.soft.shadowBlurSamples;
  }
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
    composer?.setSize(w, h);
    requestRender();
  });
  resizeObserver.observe(container);

  // ---- Load HDRI + all models (progress = loaded parts / total parts).
  // Every file request carries its content fingerprint (?v=…), so changed models and textures load at once.
  const manager = createVersionedManager();
  const draco = new DRACOLoader(manager);
  draco.setDecoderPath(C.dracoDecoderPath);
  draco.setDecoderConfig({ type: 'wasm' });
  const gltfLoader = new GLTFLoader(manager);
  gltfLoader.setDRACOLoader(draco);

  const total = product.models.length + 1;
  let done = 0;
  const step = () => onProgress(++done / total);

  const environment = new RGBELoader(manager)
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

  /** Models of the scene being loaded, so a failed load can free the parts that did arrive. */
  let loadingRoots: THREE.Object3D[] = [];
  const loadModels = (target: ProductScene, onStep: () => void) =>
    Promise.all(
      target.models.map((entry) =>
        gltfLoader.loadAsync(`${target.base}${entry.file}`).then((gltf) => {
          loadingRoots.push(gltf.scene);
          processModel(gltf.scene, entry.mipmaps);
          applyMaterialColors(gltf.scene);
          if (target.scale !== 1) gltf.scene.scale.setScalar(target.scale);
          // Tech Hub `offset` (modelLoader.js): the model's position in the scene, e.g. the container moved
          // 0.862 m towards the cab.
          if (entry.offset) gltf.scene.position.set(entry.offset[0], entry.offset[1], entry.offset[2]);
          onStep();
          return gltf.scene;
        }),
      ),
    );

  /** Puts loaded models into the scene and groups the layer models; `visibility` keeps toggled-off layers hidden. */
  let current: THREE.Object3D[] = [];
  const attach = (target: ProductScene, roots: THREE.Object3D[], visibility: Map<TyGardLayer, number>) => {
    roots.forEach((model) => scene.add(model));
    current = roots;
    layers.clear();
    target.models.forEach((entry, index) => {
      if (!entry.layer) return;
      const name = entry.layer as TyGardLayer;
      const alpha = visibility.get(name) ?? 1;
      const layer = layers.get(name);
      if (layer) layer.roots.push(roots[index]!);
      else layers.set(name, { roots: [roots[index]!], materials: [], alpha, from: alpha, target: alpha, start: 0, duration: 0 });
    });
    layers.forEach((layer) => {
      layer.materials = collectMaterials(layer.roots);
      applyLayerAlpha(layer);
    });
  };

  const disposeModels = (roots: THREE.Object3D[]) => {
    roots.forEach((root) => {
      scene.remove(root);
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((material) => {
          if (!material) return;
          Object.values(material).forEach((value) => {
            if (value instanceof THREE.Texture) value.dispose();
          });
          material.dispose();
        });
      });
    });
  };


  /**
   * Centres the start view horizontally: the models' on-screen extent gets equal empty space on the
   * left and on the right of the canvas. The start camera and target slide sideways along the camera's right
   * axis; distance and angle stay as in the Tech Hub. A few passes absorb the perspective.
   */
  const centerStartView = (roots: THREE.Object3D[]) => {
    // Sample points of the real geometry (not the bounding-box corners, which stick out of the silhouette).
    const points: THREE.Vector3[] = [];
    roots.forEach((root) => {
      root.updateMatrixWorld(true);
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        const position = mesh.isMesh ? mesh.geometry?.attributes.position : undefined;
        if (!position) return;
        const stride = Math.max(1, Math.floor(position.count / 400));
        for (let k = 0; k < position.count; k += stride) {
          points.push(new THREE.Vector3().fromBufferAttribute(position, k).applyMatrix4(mesh.matrixWorld));
        }
      });
    });
    if (points.length === 0) return;
    const corners = points;
    const probe = camera.clone();
    probe.aspect = camera.aspect;
    for (let pass = 0; pass < 4; pass++) {
      probe.position.copy(startPosition);
      probe.lookAt(startTarget);
      probe.updateMatrixWorld();
      probe.updateProjectionMatrix();
      let minX = Infinity;
      let maxX = -Infinity;
      corners.forEach((corner) => {
        const ndc = corner.clone().project(probe);
        minX = Math.min(minX, ndc.x);
        maxX = Math.max(maxX, ndc.x);
      });
      const offset = (minX + maxX) / 2; // NDC: 0 = centred
      if (!Number.isFinite(offset) || Math.abs(offset) < 0.002) break;
      const distance = startPosition.distanceTo(startTarget);
      const halfWidth = Math.tan(THREE.MathUtils.degToRad(probe.fov / 2)) * distance * probe.aspect;
      const right = new THREE.Vector3().setFromMatrixColumn(probe.matrixWorld, 0).setY(0).normalize();
      const shift = right.multiplyScalar(offset * halfWidth);
      startPosition.add(shift);
      startTarget.add(shift);
    }
  };

  const loaded = await loadModels(product, step);
  loadingRoots = [];
  await environment;
  attach(product, loaded, new Map());
  applyGround(product, loaded);
  centerStartView(loaded);
  camera.position.copy(startPosition);
  controls.target.copy(startTarget);
  controls.update();
  centerGrid();
  scene.add(sun);
  render();
  let sceneRequest = 0;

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
        setPixelRatio(Math.min(C.lowQualityPixelRatio, basePixelRatio));
      }
      requestRender();
    },
    setDark(next) {
      if (next === dark) return;
      dark = next;
      applyBackground();
      applyGridTheme();
      tint.visible = tintWanted && !dark;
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
    async setScene(target, onSceneProgress = () => {}) {
      target = view(target);
      const request = ++sceneRequest;
      let parts = 0;
      let roots: THREE.Object3D[];
      try {
        roots = await loadModels(target, () => onSceneProgress(++parts / target.models.length));
      } catch (error) {
        loadingRoots.forEach((root) => disposeModels([root]));
        loadingRoots = [];
        throw error;
      }
      loadingRoots = [];
      if (request !== sceneRequest) {
        disposeModels(roots);
        return;
      }
      const visibility = new Map<TyGardLayer, number>();
      layers.forEach((layer, name) => visibility.set(name, layer.target));
      disposeModels(current);
      attach(target, roots, visibility);
      applyGround(target, roots);
      // The new scene's start view (same mobile back-off as at mount), reached with the home-button flight.
      startPosition.copy(toVector3(target.startCameraPosition));
      startTarget.copy(toVector3(target.startCameraTarget));
      if (startBackOff(target) !== 1) startPosition.sub(startTarget).multiplyScalar(startBackOff(target)).add(startTarget);
      centerStartView(roots);
      centerGrid();
      stopSmoothZoom();
      zoomHold = null;
      flight = { start: performance.now(), duration: 1500, fromPos: camera.position.clone(), fromTarget: controls.target.clone() };
      requestRender();
    },
    dispose() {
      sceneRequest++;
      draco.dispose();
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      grid.geometry.dispose();
      grid.material.dispose();
      composer?.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

