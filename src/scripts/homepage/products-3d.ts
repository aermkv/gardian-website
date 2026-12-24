/**
 * Lazy mount of the product 3D scenes in the products card (Ty-Gard: truck with IBC totes; Shock-Gard: railcar with
 * transmissions). Only the scene of the open product is shown (data-active); a scene is mounted the first time it is
 * shown near the viewport. three.js and the model files are only
 * fetched when the card comes near the viewport; without WebGL (or on a load error) the poster render
 * of the same view stays in place. Also drives the Tech Hub viewer extras: the home button (camera back
 * to the start view), the zoom in / out buttons under it and the "Click & hold to rotate" hint, which
 * appears 0.5 s after the scene is ready and disappears for good at the first rotation, pan or zoom.
 * Zoom buttons: a click is one smooth 0.35 step (eased in and out by the viewer); holding the button
 * for more than 250 ms keeps zooming with a speed that ramps up, and releasing it glides to a stop.
 * Layer toggles (Container, Ty-Patch, Ty-Gard, Cargo; Railcar, Shock-Gard, Cargo): a click flips aria-pressed and fades the
 * layer out or in.
 */
import type { TyGardLayer } from './ty-gard-3d';
import { applicationScenes, PRODUCT_SCENES } from './ty-gard-3d.config';

const HINT_DELAY_MS = 500;
const ZOOM_HOLD_DELAY_MS = 250;

type ZoomViewer = { zoom(direction: 1 | -1): void; setZoomHold(direction: 1 | -1 | 0): void };

function setupZoomButtons(figure: HTMLElement, viewer: ZoomViewer, onUse: () => void): void {
  let holdTimer = 0;
  let holding = false;
  const stop = () => {
    window.clearTimeout(holdTimer);
    holdTimer = 0;
    if (holding) viewer.setZoomHold(0);
    holding = false;
  };
  figure.querySelectorAll<HTMLButtonElement>('[data-ty-gard-zoom]').forEach((button) => {
    const direction: 1 | -1 = button.dataset.tyGardZoom === 'out' ? -1 : 1;
    button.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      stop();
      onUse();
      viewer.zoom(direction);
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Capture is optional; pointerleave still ends the hold.
      }
      holdTimer = window.setTimeout(() => {
        holding = true;
        viewer.setZoomHold(direction);
      }, ZOOM_HOLD_DELAY_MS);
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach((type) => button.addEventListener(type, stop));
    // Keyboard (Enter / Space) and assistive tech send clicks with detail 0: one smooth step each. Mouse
    // and touch clicks (detail ≥ 1) were already handled on pointerdown.
    button.addEventListener('click', (event) => {
      if (event.detail !== 0) return;
      onUse();
      viewer.zoom(direction);
    });
  });
  window.addEventListener('blur', stop);
}

function setupLayerButtons(
  figure: HTMLElement,
  viewer: { setLayerVisible(layer: TyGardLayer, visible: boolean): void },
  onUse: () => void,
): void {
  figure.querySelectorAll<HTMLButtonElement>('[data-ty-gard-layer]').forEach((button) => {
    button.addEventListener('click', (event) => {
      const visible = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(visible));
      // Only a pointer click leaves the cursor on the button; keyboard clicks (detail 0) need no hover hold.
      if (event.detail !== 0) button.dataset.hoverHold = '';
      onUse();
      viewer.setLayerVisible(button.dataset.tyGardLayer as TyGardLayer, visible);
    });
    button.addEventListener('pointerleave', () => delete button.dataset.hoverHold);
  });
}

/**
 * Layer presets from outside the viewer (How to Use step buttons): a `gardian:layers` event on the figure with
 * `{ detail: { container: true, cargo: false, … } }` shows / hides those layers. A preset set before the scene
 * was ready is kept in data-layers (JSON) and applied once it is.
 */
export const LAYERS_EVENT = 'gardian:layers';
function setupLayerPresets(figure: HTMLElement, viewer: { setLayerVisible(layer: TyGardLayer, visible: boolean): void }): void {
  const apply = (preset: Record<string, boolean>) => {
    Object.entries(preset).forEach(([layer, visible]) => {
      viewer.setLayerVisible(layer as TyGardLayer, visible);
      figure.querySelector(`[data-ty-gard-layer="${layer}"]`)?.setAttribute('aria-pressed', String(visible));
    });
  };
  figure.addEventListener(LAYERS_EVENT, (event) => apply((event as CustomEvent<Record<string, boolean>>).detail));
  if (figure.dataset.layers) {
    try {
      apply(JSON.parse(figure.dataset.layers) as Record<string, boolean>);
    } catch {
      /* ignore a malformed preset */
    }
  }
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function setupHint(figure: HTMLElement, stage: HTMLElement): () => void {
  const hint = figure.querySelector<HTMLElement>('[data-ty-gard-hint]');
  const label = hint?.querySelector<HTMLElement>('[data-hint-pointer]');
  if (!hint) return () => {};
  if (label && window.matchMedia('(pointer: coarse)').matches) {
    label.textContent = label.dataset.hintTouch ?? label.textContent;
  }

  let dismissed = false;
  let timer = 0;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    window.clearTimeout(timer);
    hint.dataset.visible = 'false';
    events.forEach(([type, handler]) => stage.removeEventListener(type, handler));
  };
  const onPointerMove = (event: Event) => {
    if ((event as PointerEvent).buttons !== 0) dismiss();
  };
  const onWheel = (event: Event) => {
    if ((event as WheelEvent).ctrlKey || (event as WheelEvent).metaKey) dismiss();
  };
  const events: [string, EventListener][] = [
    ['pointermove', onPointerMove],
    ['touchmove', dismiss],
    ['wheel', onWheel],
  ];
  events.forEach(([type, handler]) => stage.addEventListener(type, handler, { passive: true }));

  timer = window.setTimeout(() => {
    if (!dismissed) hint.dataset.visible = 'true';
  }, HINT_DELAY_MS);
  return dismiss;
}

/**
 * Shows the scene (figure + Tech Hub link, [data-product-scene]) of the product whose accordion item is open. When
 * every item is closed, or the open product has no scene, the last scene stays.
 */
function setupSceneSwitch(root: ParentNode): void {
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-product-scene]'));
  const ids = new Set(scenes.map((scene) => scene.dataset.productScene));
  root.querySelectorAll<HTMLButtonElement>('[data-accordion-toggle]').forEach((toggle) => {
    const id = toggle.getAttribute('aria-controls')?.replace(/^product-/, '');
    if (!id || !ids.has(id)) return;
    // Runs after the accordion's own click handler (registered first), so aria-expanded is already updated.
    toggle.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      scenes.forEach((scene) => (scene.dataset.active = String(scene.dataset.productScene === id)));
    });
  });
}

// ---- Viewer theme (Tech Hub theme.js): the products card opens dark (Anton 2026-12-17); the sun / moon button in the
// canvas corner switches both product scenes at once, and the choice is kept for the next visit.
const THEME_KEY = 'gardian-viewer-theme';
type ViewerTheme = 'dark' | 'light';
const themeViewers = new Set<{ setDark(dark: boolean): void }>();
let viewerTheme: ViewerTheme = 'dark';
try {
  if (window.localStorage.getItem(THEME_KEY) === 'light') viewerTheme = 'light';
} catch {
  // Storage blocked: stay on the default.
}
// Version E: the viewers open in the page's own theme; the button still switches them, for this page only.
const pageTheme = document.documentElement.dataset.version === 'e' ? document.documentElement.dataset.sections : undefined;
if (pageTheme === 'light' || pageTheme === 'dark') viewerTheme = pageTheme;
function applyViewerTheme(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-ty-gard-3d]').forEach((figure) => (figure.dataset.viewerTheme = viewerTheme));
  root.querySelectorAll<HTMLButtonElement>('[data-ty-gard-theme]').forEach((button) => {
    // Tech Hub shows the current theme's icon and names it (Light theme / Dark theme).
    const label = (viewerTheme === 'dark' ? button.dataset.labelDark : button.dataset.labelLight) ?? '';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.setAttribute('aria-pressed', String(viewerTheme === 'dark'));
  });
  themeViewers.forEach((viewer) => viewer.setDark(viewerTheme === 'dark'));
}
function setupThemeButtons(root: ParentNode): void {
  applyViewerTheme(root);
  root.querySelectorAll<HTMLButtonElement>('[data-ty-gard-theme]').forEach((button) => {
    button.addEventListener('click', () => {
      viewerTheme = viewerTheme === 'dark' ? 'light' : 'dark';
      try {
        if (!pageTheme) window.localStorage.setItem(THEME_KEY, viewerTheme);
      } catch {
        // Not kept between visits.
      }
      applyViewerTheme(root);
    });
  });
}

/**
 * Transport units and cargo (hub pages): opening a row loads its first load, unless one of its loads is already in a
 * viewer. The viewer that carries the load shows (Ty-Gard for road loads, Shock-Gard for railcars); a row can mix both.
 */
function setupUnitSwitch(root: ParentNode): void {
  const toggles = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-unit-toggle]'));
  if (!toggles.length) return;
  const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-product-scene]'));
  const viewerOf = (load: HTMLButtonElement) => scenes.find((scene) => scene.dataset.productScene === load.dataset.appProduct);
  const inViewer = (load: HTMLButtonElement) => viewerOf(load)?.dataset.application === load.dataset.tyGardApp;
  const lists = toggles.map((toggle) =>
    Array.from(toggle.closest('[data-accordion-item]')?.querySelectorAll<HTMLButtonElement>('[data-ty-gard-app]') ?? []),
  );
  /** Shows the load's viewer; only the load on screen stays pressed (the hidden viewer keeps its own). */
  const show = (load: HTMLButtonElement) => {
    const viewer = viewerOf(load);
    scenes.forEach((scene) => (scene.dataset.active = String(scene === viewer)));
    lists.flat().forEach((other) => other.setAttribute('aria-pressed', String(viewerOf(other) === viewer && inViewer(other))));
  };
  // after the figures' own listeners (initFigure), which load the scene
  root.addEventListener('click', (event) => {
    const load = (event.target as Element).closest<HTMLButtonElement>('[data-ty-gard-app]');
    if (load && lists.some((list) => list.includes(load))) show(load);
  });
  toggles.forEach((toggle, index) => {
    toggle.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      const current = lists[index].find(inViewer);
      if (current) show(current);
      else lists[index][0]?.click(); // before the viewer shows: one that is not mounted yet opens straight on this load
    });
  });
}

export function initProducts3d(root: ParentNode): void {
  setupSceneSwitch(root);
  setupUnitSwitch(root);
  setupThemeButtons(root);
  root.querySelectorAll<HTMLElement>('[data-ty-gard-3d]').forEach((figure) => initFigure(figure));
}

function initFigure(figure: HTMLElement): void {
  const stage = figure.querySelector<HTMLElement>('[data-ty-gard-stage]');
  // Variant C: the card opens on its default application scene and its application buttons swap it.
  // Variant C: each product card (Ty-Gard, Shock-Gard) has its own application buttons for this figure.
  const productId = figure.dataset.productScene ?? 'ty-gard';
  const applications = figure.dataset.application ? applicationScenes(productId) : [];
  const appButtons = figure.dataset.application
    ? Array.from(document.querySelectorAll<HTMLButtonElement>(`[data-ty-gard-app][data-app-product="${productId}"]`))
    : [];
  const applicationScene = (id: string | undefined) => applications.find((app) => app.id === id);
  let chosen = figure.dataset.application;
  const product = applicationScene(chosen) ?? PRODUCT_SCENES[productId];
  let viewerReady: { setScene(scene: NonNullable<ReturnType<typeof applicationScene>>): Promise<void> } | null = null;
  const controlsHint = 'Drag to rotate, right-drag to move, Ctrl + scroll or pinch to zoom.';
  const stageLabel = (label: string) =>
    productId === 'shock-gard'
      ? `Interactive 3D model: railcar with ${label} protected by Shock-Gard® panels. ${controlsHint}`
      : `Interactive 3D model: Ty-Gard® and Ty-Patch® securing ${label}. ${controlsHint}`;
  if (figure.dataset.application && product) {
    figure.querySelector('[data-ty-gard-stage]')?.setAttribute('aria-label', stageLabel(applicationScene(chosen)!.label));
  }
  /** The application whose models are on screen (the pressed button returns to it if a load fails). */
  let shown = chosen;
  const markChosen = (id: string | undefined) => {
    if (id) figure.dataset.application = id;
    appButtons.forEach((other) => other.setAttribute('aria-pressed', String(other.dataset.tyGardApp === id)));
    const scene = applicationScene(id);
    if (!scene) return;
    figure.querySelector('[data-ty-gard-stage]')?.setAttribute('aria-label', stageLabel(scene.label));
    // Trailer scenes (Tech Hub layer "Trailer Walls") name the walls toggle after the trailer.
    const walls = figure.querySelector<HTMLButtonElement>('[data-ty-gard-layer="container"]');
    if (walls) {
      walls.dataset.containerLabel ??= walls.textContent?.trim() ?? 'Container walls';
      const label = scene.models.some((model) => model.name === 'Trailer Walls') ? 'Trailer walls' : walls.dataset.containerLabel;
      walls.textContent = label;
      walls.setAttribute('aria-label', label);
      walls.title = label;
    }
  };
  const switchTo = (viewer: NonNullable<typeof viewerReady>, scene: NonNullable<ReturnType<typeof applicationScene>>) => {
    figure.dataset.switching = 'true';
    void viewer
      .setScene(scene)
      .then(() => {
        if (chosen === scene.id) shown = scene.id;
      })
      .catch((error) => {
        console.error(`${productId} application ${scene.id} could not be loaded`, error);
        if (chosen === scene.id) {
          chosen = shown;
          markChosen(shown);
        }
      })
      .finally(() => {
        if (chosen === scene.id || chosen === shown) delete figure.dataset.switching;
      });
  };
  appButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const scene = applicationScene(button.dataset.tyGardApp);
      if (!scene || button.dataset.tyGardApp === chosen) return;
      chosen = scene.id;
      markChosen(chosen);
      if (viewerReady) switchTo(viewerReady, scene); // Not mounted yet: the mount below picks up `chosen`.
    });
  });
  if (!stage || !product) return;
  const resetButton = figure.querySelector<HTMLButtonElement>('[data-ty-gard-reset]');

  if (!webglAvailable()) {
    figure.dataset.state = 'fallback';
    return;
  }

  const start = async () => {
    figure.dataset.state = 'loading';
    try {
      const { mountTyGardViewer } = await import('./ty-gard-3d');
      const mountedScene = applicationScene(chosen) ?? product;
      // /homepage-b-shadows/: softer sun shadows + ambient occlusion (data-render-quality on the page root).
      const soft = figure.closest<HTMLElement>('[data-homepage]')?.dataset.renderQuality === 'soft';
      const viewer = await mountTyGardViewer(
        stage,
        (fraction) => figure.style.setProperty('--progress', String(fraction)),
        mountedScene,
        {
          soft,
          studio: figure.closest<HTMLElement>('[data-homepage]')?.dataset.versionD !== undefined,
          dark: figure.dataset.viewerTheme === 'dark',
        },
      );
      if (figure.querySelector('[data-ty-gard-theme]')) {
        themeViewers.add(viewer);
        viewer.setDark(viewerTheme === 'dark'); // the theme may have changed while the scene was loading
      }
      figure.dataset.state = 'ready';
      viewerReady = viewer;
      if (mountedScene !== product || figure.dataset.application) shown = (mountedScene as { id?: string }).id ?? shown;
      // A button pressed while the first scene was loading.
      const pending = applicationScene(chosen);
      if (pending && pending !== mountedScene) switchTo(viewer, pending);
      const dismissHint = setupHint(figure, stage);
      resetButton?.addEventListener('click', () => {
        dismissHint();
        viewer.reset();
      });
      setupZoomButtons(figure, viewer, dismissHint);
      setupLayerButtons(figure, viewer, dismissHint);
      setupLayerPresets(figure, viewer);
    } catch (error) {
      console.error(`${figure.dataset.productScene} 3D scene could not be loaded`, error);
      stage.replaceChildren();
      figure.dataset.state = 'fallback';
    }
  };

  if (!('IntersectionObserver' in window)) {
    void start();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void start();
      }
    },
    // two screens ahead: one scroll gesture covers a whole screen in under a second (Anton 2026-12-23)
    { rootMargin: '200% 0px' },
  );
  observer.observe(figure);
}
