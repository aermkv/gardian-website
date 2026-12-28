import { setText } from '../lib/product-names';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Ty-Gard® band (prototype, Anton 2026-12-14): the Tech Hub's "Ty-Gard" model (we224 option ty_gard:
 * ty-gard_17-5.gltf, a roll that unwinds over a 5 s baked clip — roll rotation plus 126 shape keys — and
 * ty-gard_17-5_info.gltf, the layer callouts the Tech Hub shows after the clip) in two treatments:
 *
 * - [data-band-viewer]: the products-card window. The band unravels once when the card comes on screen (eased, a
 *   touch slower than the Tech Hub), the camera eases round to the callout view and the callouts fade in. Drag to
 *   orbit; "Replay" winds it back and plays it again.
 * - [data-band-scroll]: a pinned section whose scroll scrubs the same clip, so the band unrolls with the page; the
 *   camera travels to the callout view and the callouts and the step copy follow the scroll.
 *
 * Settings from the Tech Hub config (scale 5, cameras, tone mapping 0.6 linear, sun 1.2 at 50°/50°, shadow 0.2).
 * The roll is the web version made by scripts/optimize-band-model.mjs (18 MB → 2.4 MB, Anton 2026-12-23), and it loads
 * as soon as the page is idle, so it's ready before the section comes up.
 * The studio HDRI is replaced by three's RoomEnvironment so no extra file is needed.
 */

const BASE = '/models/ty-gard-band/';
const SCALE = 5;
const CLIP_END = 4.999;
const DISTANCE = 1.25;
const CAM_START = { p: new THREE.Vector3(4.77, 2.76, 4.1), t: new THREE.Vector3(0.18, 0.76, -0.8) };
const CAM_INFO = { p: new THREE.Vector3(7.94, 3.05, 4.3), t: new THREE.Vector3(1.09, 0.54, -1.62) };

const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const easeInOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The seven layers, top to bottom, by the info model's text node that marks each one. */
const LAYERS: [string, string][] = [
  ['Text039', 'Perforated White Stitchbond PET Fabric'],
  ['Text040', 'Acetate Dispersion Adhesive'],
  ['Text041', '1500 Denier PET Fiber'],
  ['Text042', 'Blue Acrylic PSA'],
  ['Text043', 'Perforated PET Carrier'],
  ['Text045', 'Acrylic PSA – Wall Side'],
  ['Text046', 'Printed PET Release Liner'],
];

interface Callout {
  text: string;
  label: THREE.Vector3;
  point: THREE.Vector3;
  ez?: boolean;
}

/** The vertex of a shape-keyed mesh, as currently morphed, that lies closest to `to` (world space). */
/** Calls `fn` with every vertex of a shape-keyed mesh as currently morphed, in world space. */
function eachMorphedVertex(mesh: THREE.Mesh, fn: (v: THREE.Vector3) => void) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position!;
  const morphs = geo.morphAttributes.position ?? [];
  const infl = mesh.morphTargetInfluences ?? [];
  const live = infl.map((w, i) => [w, i] as const).filter(([w]) => w > 1e-4);
  const v = new THREE.Vector3();
  const m = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    for (const [w, k] of live) {
      m.fromBufferAttribute(morphs[k]!, i);
      if (geo.morphTargetsRelative) v.addScaledVector(m, w);
      else v.lerp(m, w);
    }
    fn(v.applyMatrix4(mesh.matrixWorld));
  }
}

/** World bounds of everything under `root` as it is morphed right now. */
function morphedBox(root: THREE.Object3D, minY = -Infinity) {
  const box = new THREE.Box3();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) eachMorphedVertex(mesh, (v) => v.y >= minY && box.expandByPoint(v));
  });
  return box;
}

function nearestMorphedVertex(mesh: THREE.Mesh, to: THREE.Vector3) {
  const geo = mesh.geometry;
  const pos = geo.attributes.position!;
  const morphs = geo.morphAttributes.position ?? [];
  const infl = mesh.morphTargetInfluences ?? [];
  const live = infl.map((w, i) => [w, i] as const).filter(([w]) => w > 1e-4);
  const v = new THREE.Vector3();
  const best = new THREE.Vector3();
  let bestD = Infinity;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    for (const [w, k] of live) {
      const m = morphs[k]!;
      if (geo.morphTargetsRelative) v.add(new THREE.Vector3().fromBufferAttribute(m, i).multiplyScalar(w));
      else v.lerp(new THREE.Vector3().fromBufferAttribute(m, i), w);
    }
    v.applyMatrix4(mesh.matrixWorld);
    const d = v.distanceToSquared(to);
    if (d < bestD) {
      bestD = d;
      best.copy(v);
    }
  }
  return best;
}

/**
 * HTML callouts over the canvas: Adelle Sans labels and thin technical leader lines (a dot on the layer, a straight
 * run, a short horizontal tick into the label). EZ Peel Perforation sits up and to the right of its perforation,
 * with a vertical drop line and an arrowhead.
 */
class CalloutOverlay {
  private root: HTMLDivElement;
  private svg: SVGSVGElement;
  private items: { c: Callout; el: HTMLSpanElement; path: SVGPathElement; dot: SVGCircleElement }[];
  private w = 1;
  private h = 1;

  constructor(private host: HTMLElement, callouts: Callout[], color?: THREE.ColorRepresentation) {
    const ink = color !== undefined ? `#${new THREE.Color(color).getHexString()}` : '#202020';
    this.root = document.createElement('div');
    this.root.className = 'band-callouts';
    this.root.setAttribute('aria-hidden', 'true');
    this.root.style.cssText = `position:absolute;inset:0;pointer-events:none;opacity:0;color:${ink};`;
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;';
    this.root.append(this.svg);
    this.items = callouts.map((c) => {
      const el = document.createElement('span');
      setText(el, c.text);
      el.style.cssText =
        'position:absolute;left:0;top:0;white-space:nowrap;font-weight:400;line-height:1;letter-spacing:0.01em;will-change:transform;';
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', 'currentColor');
      path.setAttribute('stroke-width', '0.75');
      path.setAttribute('stroke-opacity', '0.75');
      path.setAttribute('vector-effect', 'non-scaling-stroke');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '2.75');
      dot.setAttribute('fill', 'none');
      dot.setAttribute('stroke', 'currentColor');
      dot.setAttribute('stroke-width', '1');
      this.svg.append(path, dot);
      this.root.append(el);
      return { c, el, path, dot };
    });
    host.append(this.root);
    this.resize();
  }

  resize() {
    const r = this.host.getBoundingClientRect();
    this.w = r.width || 1;
    this.h = r.height || 1;
    this.root.style.fontSize = `${Math.min(Math.max(this.w * 0.0135, this.w < 560 ? 9.5 : 10.5), 17)}px`;
  }

  draw(camera: THREE.Camera, k: number) {
    this.root.style.opacity = String(k);
    if (k <= 0) return;
    const fs = parseFloat(this.root.style.fontSize);
    const toScreen = (v: THREE.Vector3) => {
      const p = v.clone().project(camera);
      return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h };
    };
    // one left edge for every label (Anton 2026-12-14): the column the middle layers' labels fall on, i.e. the
    // nearest that a fixed run from any layer end reaches, kept inside the frame
    const pts = this.items.map(({ c }) => ({ a: toScreen(c.point), l: toScreen(c.label) }));
    const widest = Math.max(...this.items.map(({ el }) => el.offsetWidth));
    // narrow screens: the column stays by the layer ends and the labels wrap into the space to the right
    const narrow = this.w < 560;
    const near = Math.min(...pts.filter((_, i) => !this.items[i]!.c.ez).map(({ a }) => a.x + fs * 3.2));
    // narrow screens: the labels keep to the right of the layer ends and wrap into what's left of the width
    const col = narrow ? near : Math.min(near, this.w - (widest + fs * 1.5));
    for (const { el } of this.items) {
      el.style.whiteSpace = narrow ? 'normal' : 'nowrap';
      el.style.maxWidth = narrow ? `${Math.max(this.w - col - fs * 1.2, 50)}px` : 'none';
      el.style.lineHeight = narrow ? '1.15' : '1';
    }
    // On narrow screens the layer ends sit closer together than a (wrapped) label is tall: labels are stacked from
    // the top with a minimum gap, and their leaders bend once to reach them. Elsewhere each label is level with its layer.
    const labelY = new Map<number, number>();
    if (narrow) {
      let floor = -Infinity;
      this.items
        .map((it, i) => ({ it, i, y: pts[i]!.a.y }))
        .filter(({ it }) => !it.c.ez)
        .sort((p1, p2) => p1.y - p2.y)
        .forEach(({ it, i, y }) => {
          const hgt = it.el.offsetHeight;
          const top = Math.max(y - fs * 0.5, floor);
          labelY.set(i, top + fs * 0.5);
          floor = top + hgt + fs * 0.35;
        });
    }
    this.items.forEach(({ c, el, path, dot }, i) => {
      const { a } = pts[i]!;
      if (c.ez) {
        // above and to the right of the perforation, on the same left edge; a run out to above the perforation
        // and a drop line with an arrowhead onto it
        const ly = a.y - fs * 4.6;
        el.style.transform = `translate(${(col + fs * 0.5).toFixed(1)}px, ${(ly - fs * 0.5).toFixed(1)}px)`;
        const head = fs * 0.45;
        const tipY = a.y - 3;
        path.setAttribute(
          'd',
          `M${(col + fs * 0.15).toFixed(1)},${ly.toFixed(1)} H${a.x.toFixed(1)} V${tipY.toFixed(1)}` +
            ` M${(a.x - head * 0.6).toFixed(1)},${(tipY - head).toFixed(1)} L${a.x.toFixed(1)},${tipY.toFixed(1)} L${(a.x + head * 0.6).toFixed(1)},${(tipY - head).toFixed(1)}`,
        );
        dot.setAttribute('r', '0');
        return;
      }
      dot.setAttribute('cx', a.x.toFixed(1));
      dot.setAttribute('cy', a.y.toFixed(1));
      // leader: a straight horizontal line from the hollow ring on the layer end to the label, which sits level
      // with its layer end (Anton 2026-12-14)
      const ly = labelY.get(i) ?? a.y;
      el.style.transform = `translate(${(col + fs * 0.5).toFixed(1)}px, ${(ly - fs * 0.5).toFixed(1)}px)`;
      path.setAttribute(
        'd',
        Math.abs(ly - a.y) < 0.5
          ? `M${(a.x + 2.75).toFixed(1)},${ly.toFixed(1)} H${(col + fs * 0.2).toFixed(1)}`
          : `M${(a.x + 2.75).toFixed(1)},${a.y.toFixed(1)} L${(col - fs * 0.4).toFixed(1)},${ly.toFixed(1)} H${(col + fs * 0.2).toFixed(1)}`,
      );
    });
  }
}

let models: Promise<{ band: GLTF; info: GLTF }> | undefined;
function loadModels() {
  if (!models) {
    const draco = new DRACOLoader();
    draco.setDecoderPath('/vendor/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    loader.setMeshoptDecoder(MeshoptDecoder);
    models = Promise.all([loader.loadAsync(`${BASE}ty-gard_17-5.web.glb`), loader.loadAsync(`${BASE}ty-gard_17-5_info.gltf`)]).then(
      ([band, info]) => ({ band, info }),
    );
  }
  return models;
}

/** Runs `fn` once the page has loaded and the browser has a free moment. */
function whenIdle(fn: () => void) {
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

/** Visitors who asked their browser to save data get the model only when they come near it. */
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
  readonly target = CAM_START.t.clone();
  controls?: OrbitControls;
  mixer?: THREE.AnimationMixer;
  callouts: Callout[] = [];
  /** Bounds of the whole sequence (roll, every shape key, the callouts): narrow screens frame this. */
  /** Narrow screens: what the band covers at 11 points of the unroll (0, 0.1 … 1 of the clip). */
  fit?: THREE.Sphere[];
  private clip = 0;
  private view = 0;
  overlay?: CalloutOverlay;
  private labelsK = 0;
  ready: Promise<void>;
  private dirty = true;
  /** Nothing is drawn until the model is in and its shaders are built. */
  private drawable = false;
  /** Callout text from the page (CMS copy, BandUnroll data-band-callouts): the seven layers, then EZ Peel. */
  labelText?: string[];

  constructor(private canvas: HTMLCanvasElement, interactive: boolean, labelColor?: THREE.ColorRepresentation) {
    try {
      const raw = canvas.closest<HTMLElement>('[data-band-callouts]')?.dataset.bandCallouts;
      if (raw) this.labelText = JSON.parse(raw);
    } catch {}
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.LinearToneMapping;
    this.renderer.toneMappingExposure = 0.75;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(this.renderer), 0.04).texture;

    // sun at 50° / 50°, as in the Tech Hub
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    const az = THREE.MathUtils.degToRad(50);
    const el = THREE.MathUtils.degToRad(50);
    sun.position.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).multiplyScalar(12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0001;
    sun.shadow.normalBias = 0.01;
    sun.shadow.radius = 6;
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 });
    this.scene.add(sun, sun.target);

    this.camera.position.copy(CAM_START.p).sub(CAM_START.t).multiplyScalar(DISTANCE).add(CAM_START.t);
    this.camera.lookAt(this.target);

    if (interactive) {
      const controls = new OrbitControls(this.camera, canvas);
      controls.target.copy(this.target);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enableZoom = false; // the page scroll keeps working over the card
      controls.enablePan = false;
      controls.minPolarAngle = 0.2;
      controls.maxPolarAngle = Math.PI / 2 - 0.05;
      controls.addEventListener('change', () => (this.dirty = true));
      this.controls = controls;
    }

    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!);
    this.resize();

    this.ready = loadModels().then(async ({ band, info }) => {
      const root = band.scene.clone(true);
      root.scale.setScalar(SCALE);
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false; // the shape keys move the band well outside its rest bounds
        for (const m of ([] as THREE.Material[]).concat(mesh.material)) {
          (m as THREE.MeshStandardMaterial).envMapIntensity = 0.6;
        }
      });
      this.scene.add(root);
      this.mixer = new THREE.AnimationMixer(root);
      const action = this.mixer.clipAction(band.animations[0]!);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
      this.mixer.setTime(0);

      // Callouts (Anton 2026-12-14): the Tech Hub's 3D text is replaced by HTML labels in Adelle Sans with thin
      // leader lines. The info model only supplies where each label sits; the layer ends are read from the band
      // itself at the end of the clip.
      const labels = info.scene.clone(true);
      labels.scale.setScalar(SCALE);
      labels.updateMatrixWorld(true);
      const anchor = (name: string) => labels.getObjectByName(name)!.getWorldPosition(new THREE.Vector3());
      this.mixer.setTime(CLIP_END);
      root.updateMatrixWorld(true);
      const layerMeshes: THREE.Mesh[] = [];
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && mesh.morphTargetInfluences?.length) layerMeshes.push(mesh);
      });
      const used = new Set<THREE.Mesh>();
      this.callouts = LAYERS.map(([node, fallback], i) => {
        const text = this.labelText?.[i] || fallback;
        const at = anchor(node);
        // the point of the nearest layer (not already taken) closest to the label: its free end
        let best: { mesh: THREE.Mesh; point: THREE.Vector3; d: number } | undefined;
        for (const mesh of layerMeshes) {
          if (used.has(mesh)) continue;
          const point = nearestMorphedVertex(mesh, at);
          const d = point.distanceTo(at);
          if (!best || d < best.d) best = { mesh, point, d };
        }
        if (best) {
          used.add(best.mesh);
          // its twin face (top_front / top_back) belongs to the same layer
          for (const twin of layerMeshes) if (/^top_/.test(twin.name) && /^top_/.test(best.mesh.name)) used.add(twin);
        }
        return { text, label: at, point: best?.point ?? at.clone() };
      });
      const line = labels.getObjectByName('Line003')!;
      const lineBox = new THREE.Box3().setFromObject(line);
      const tip = new THREE.Vector3((lineBox.min.x + lineBox.max.x) / 2, lineBox.min.y, (lineBox.min.z + lineBox.max.z) / 2);
      this.callouts.push({ text: this.labelText?.[LAYERS.length] || 'EZ Peel Perforation', label: anchor('Text044'), point: tip, ez: true });
      // What the band covers through the unroll, sampled at 11 points. The layers that hang down below the roll are
      // left out (they run off the bottom anyway), so the framing follows the roll and the split layer ends.
      this.mixer.setTime(0);
      const rollBox = morphedBox(root);
      const minY = rollBox.min.y - 0.35 * (rollBox.max.y - rollBox.min.y);
      this.fit = Array.from({ length: 11 }, (_, i) => {
        this.mixer!.setTime(Math.min(i / 10, 0.9999) * 5);
        return morphedBox(root, minY).getBoundingSphere(new THREE.Sphere());
      });
      this.mixer.setTime(0);
      this.setView(this.view);
      this.overlay = new CalloutOverlay(this.canvas.parentElement!, this.callouts, labelColor);

      // shadow catcher on the floor under the roll
      const box = new THREE.Box3().setFromObject(root);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.2 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = box.min.y;
      floor.receiveShadow = true;
      this.scene.add(floor);
      // shaders are built in the background, so the first picture doesn't hold up the scroll
      await this.renderer.compileAsync(this.scene, this.camera).catch(() => undefined);
      this.drawable = true;
      this.dirty = true;
      this.canvas.closest('[data-band-card]')?.setAttribute('data-loaded', '');
    });

    const loop = () => {
      if (this.controls?.update()) this.dirty = true;
      if (this.dirty && this.drawable) {
        this.dirty = false;
        this.renderer.render(this.scene, this.camera);
        this.overlay?.draw(this.camera, this.labelsK);
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  resize() {
    const box = this.canvas.parentElement!.getBoundingClientRect();
    if (!box.width || !box.height) return;
    this.renderer.setSize(box.width, box.height, false);
    this.overlay?.resize();
    this.camera.aspect = box.width / box.height;
    // narrow screens: shift the picture left so the callouts get the right-hand side
    this.camera.updateProjectionMatrix();
    this.setView(this.view);
    this.dirty = true;
  }

  /** Clip time in seconds (0–5). */
  setTime(t: number) {
    this.clip = clamp(t / 5);
    this.mixer?.setTime(clamp(t, 0, CLIP_END));
    if (this.camera.aspect < 1.25) this.setView(this.view);
    this.dirty = true;
  }

  /** 0 = start view, 1 = callout view. */
  setView(k: number) {
    this.view = k;
    const t = CAM_START.t.clone().lerp(CAM_INFO.t, k);
    // the Tech Hub's camera_distance_scale (1.25) pulls both views back from their targets
    let p = CAM_START.p.clone().lerp(CAM_INFO.p, k).sub(t).multiplyScalar(DISTANCE).add(t);
    // Narrow (portrait) screens: the closed roll starts centred and filling the width; as it unrolls the camera eases
    // back and across to hold the whole split band, which then sits left of centre so its callouts get the right side.
    const w = this.renderer.domElement.width / this.renderer.getPixelRatio();
    const h = this.renderer.domElement.height / this.renderer.getPixelRatio();
    if (this.fit && this.camera.aspect < 1.25) {
      // follow the band through the unroll: interpolate between the two nearest samples
      const x = this.clip * 10;
      const i0 = Math.min(Math.floor(x), 9);
      const f = x - i0;
      const s0 = this.fit[i0]!;
      const s1 = this.fit[i0 + 1]!;
      const centre = s0.center.clone().lerp(s1.center, f);
      const radius = THREE.MathUtils.lerp(s0.radius, s1.radius, f);
      // the callout view (k) gives the right ~40% to the labels: the band is fitted into the left share and the
      // picture slides left
      const k = easeInOut(this.view);
      const share = THREE.MathUtils.lerp(0.92, 0.62, k);
      const dir = p.clone().sub(t).normalize();
      const vHalf = THREE.MathUtils.degToRad(this.camera.fov / 2);
      const hFull = Math.atan(Math.tan(vHalf) * this.camera.aspect);
      const dist = (radius * 0.86) / Math.sin(Math.min(vHalf, Math.atan(Math.tan(hFull) * share)));
      t.copy(centre);
      p = t.clone().addScaledVector(dir, dist);
      this.camera.setViewOffset(w, h, w * (1 - share) * 0.46 * k, 0, w, h);
    } else this.camera.clearViewOffset();
    this.camera.position.copy(p);
    this.target.copy(t);
    if (this.controls) this.controls.target.copy(t);
    this.camera.lookAt(t);
    this.dirty = true;
  }

  setLabels(k: number) {
    this.labelsK = k;
    this.dirty = true;
  }
}

/** The products-card window: unravel once on arrival, then settle on the callouts. */
function initViewer(card: HTMLElement) {
  const canvas = card.querySelector<HTMLCanvasElement>('canvas')!;
  const replay = card.querySelector<HTMLButtonElement>('[data-band-replay]');
  let stage: Stage | undefined;
  let run = 0;

  const play = async () => {
    stage ??= new Stage(canvas, true);
    await stage.ready;
    const id = ++run;
    const s = stage;
    s.setTime(0);
    s.setLabels(0);
    s.setView(0);
    if (reduced()) {
      s.setTime(CLIP_END);
      s.setView(1);
      s.setLabels(1);
      return;
    }
    // 5 s clip played over 5.6 s with an ease, then a 1.4 s camera glide while the callouts fade in
    const unroll = 5600;
    const glide = 1400;
    const t0 = performance.now();
    const step = (now: number) => {
      if (id !== run) return;
      const e = now - t0;
      s.setTime(easeInOut(clamp(e / unroll)) * 5);
      const g = clamp((e - unroll * 0.82) / glide);
      s.setView(easeInOut(g));
      s.setLabels(clamp((e - unroll) / (glide * 0.8)));
      if (e < unroll + glide) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry!.isIntersecting) {
        io.disconnect();
        play();
      }
    },
    { threshold: 0.5 },
  );
  io.observe(card);
  if (!savesData()) whenIdle(() => void loadModels());
  replay?.addEventListener('click', () => play());
}

/** The pinned scroll section: scroll position drives the clip, the camera, the callouts and the step copy. */
function initScroll(section: HTMLElement) {
  const canvas = section.querySelector<HTMLCanvasElement>('canvas')!;
  const steps = Array.from(section.querySelectorAll<HTMLElement>('[data-band-step]'));
  let stage: Stage | undefined;
  let frame = 0;

  const update = () => {
    frame = 0;
    if (!stage) return;
    const rect = section.getBoundingClientRect();
    // the stage pins `stick` px down (under a brand page's tab row), so the pinned run is the section's height
    // less the stage's
    const pin = section.querySelector<HTMLElement>('[data-scroll-stage]');
    const stick = pin ? parseFloat(getComputedStyle(pin).top) || 0 : 0;
    const span = Math.max(rect.height - (pin?.offsetHeight ?? innerHeight), 1);
    // phones scroll freely (no stepping): the sequence completes at 80% of the run, so the callouts hold for a
    // while before the footer comes up
    const hold = matchMedia('(max-width: 1023.98px)').matches ? 0.8 : 1;
    const p = reduced() ? 1 : clamp((stick - rect.top) / span / hold);
    // 0–0.7 unrolls the band, 0.62–0.9 glides to the callout view, 0.85–1 brings the callouts in
    stage.setTime(easeInOut(clamp(p / 0.7)) * 5);
    stage.setView(easeInOut(clamp((p - 0.62) / 0.28)));
    stage.setLabels(clamp((p - 0.85) / 0.15));
    const active = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
    steps.forEach((s, i) => (s.dataset.active = String(i === active)));
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const prepare = () => {
    if (stage) return;
    stage = new Stage(canvas, false, section.dataset.bandLabels || undefined);
    stage.ready.then(update);
  };
  // ahead of time: the files as soon as the page is idle, then the scene itself in the next free moment
  if (!savesData()) whenIdle(() => loadModels().then(() => whenIdle(prepare)));
  new IntersectionObserver(
    ([entry]) => {
      if (entry!.isIntersecting) prepare();
    },
    { rootMargin: '100% 0px' },
  ).observe(section);
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
}

document.querySelectorAll<HTMLElement>('[data-band-viewer]').forEach(initViewer);
document.querySelectorAll<HTMLElement>('[data-band-scroll]').forEach(initScroll);
