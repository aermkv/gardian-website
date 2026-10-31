/**
 * Lazy mount of the Ty-Gard 3D scene in the products card. three.js and the model files are only
 * fetched when the card comes near the viewport; without WebGL (or on a load error) the poster render
 * of the same view stays in place. Also drives the Tech Hub viewer extras: the home button (camera back
 * to the start view), the zoom in / out buttons under it and the "Click & hold to rotate" hint, which
 * appears 0.5 s after the scene is ready and disappears for good at the first rotation, pan or zoom.
 * Zoom buttons: a click is one smooth 0.35 step (eased in and out by the viewer); holding the button
 * for more than 250 ms keeps zooming with a speed that ramps up, and releasing it glides to a stop.
 */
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

export function initProducts3d(root: ParentNode): void {
  const figure = root.querySelector<HTMLElement>('[data-ty-gard-3d]');
  const stage = figure?.querySelector<HTMLElement>('[data-ty-gard-stage]');
  if (!figure || !stage) return;
  const resetButton = figure.querySelector<HTMLButtonElement>('[data-ty-gard-reset]');

  if (!webglAvailable()) {
    figure.dataset.state = 'fallback';
    return;
  }

  const start = async () => {
    figure.dataset.state = 'loading';
    try {
      const { mountTyGardViewer } = await import('./ty-gard-3d');
      const viewer = await mountTyGardViewer(stage, (fraction) => {
        figure.style.setProperty('--progress', String(fraction));
      });
      figure.dataset.state = 'ready';
      const dismissHint = setupHint(figure, stage);
      resetButton?.addEventListener('click', () => {
        dismissHint();
        viewer.reset();
      });
      setupZoomButtons(figure, viewer, dismissHint);
    } catch (error) {
      console.error('Ty-Gard 3D scene could not be loaded', error);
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
    { rootMargin: '600px 0px' },
  );
  observer.observe(figure);
}
