/*
 * Section stepping (prototype, /homepage-c-assembly/): one scroll gesture moves the page exactly one stop.
 * That means one mouse-wheel notch, one trackpad swipe (its momentum included) or one arrow/Page/Space key.
 * After the stop is reached the page rests there, so every section lands anchored to the top of the screen
 * and nothing can fly past. Modelled on ururu.store.
 *
 * Stops:
 * - the top of every top-level block (hero, each section in <main>, the footer — clamped to the page end);
 * - a section taller than the screen by more than a quarter screen also gets a stop where its bottom meets
 *   the bottom of the screen (and one per screen in between);
 * - the pinned Ty-Gard® assembly gets one stop per step, resting where that step's animation completes,
 *   so each gesture plays one step of the build;
 * - any other pinned section can list its own rests in data-scroll-stops (fractions of its pinned scroll).
 *
 * Left alone: wheel events inside anything that can scroll itself (the Load Planner form, the chat), pinch
 * zoom / Ctrl-wheel (the 3D viewers), keys typed into fields, an open menu. Scrollbar drags, links to
 * anchors and find-in-page still scroll freely; the next gesture steps on from wherever the page is.
 * Off for touch screens, narrow windows and reduced motion: those scroll normally.
 */
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
// Motion curve for a step: cubic-bezier(0.45, 0, 0.15, 1), a gentle start and a long, soft landing, like a
// trackpad coasting to rest (a symmetric ease-in-out lands too abruptly at this distance).
function bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sy = (u: number) => ((ay * u + by) * u + cy) * u;
  const dx = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let u = t;
    for (let i = 0; i < 8; i++) { const d = dx(u); if (Math.abs(d) < 1e-6) break; u -= (sx(u) - t) / d; }
    u = clamp(u, 0, 1);
    return sy(u);
  };
}
const ease = bezier(0.45, 0, 0.15, 1);

export function initScrollSteps(root: HTMLElement): void {
  if (!root.hasAttribute('data-scroll-steps')) return;
  const enabled = () =>
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    matchMedia('(pointer: fine) and (min-width: 1024px)').matches;

  // ---- stops ---------------------------------------------------------------------------------------------------
  let stops: number[] = [0];
  const pageTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
  function measure(): void {
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    const blocks = [
      root.querySelector('.hero, .phero, .solid'),
      ...Array.from(root.querySelectorAll('main > section')),
      root.querySelector('footer'),
    ].filter((el): el is HTMLElement => !!el && (el as HTMLElement).offsetHeight > 0);
    // The top of the page is always a stop (pages whose opening block isn't a .hero had none, so scrolling up from the
    // first section had nowhere to go; Anton 2026-12-11).
    const list: number[] = [0];
    // Brand pages: the section right under the tab row stops with the tab row showing, tucked under the pinned nav bar
    // (Anton 2026-12-10), so the tabs stay in view on arrival.
    const bar = root.querySelector<HTMLElement>('[data-pinned-nav] .pinned__bar');
    for (const el of blocks) {
      const top = pageTop(el), h = el.offsetHeight;
      // (skipping a visually hidden H1 that some tabs put between the tab row and their first section)
      let tabs = el.previousElementSibling;
      while (tabs?.matches('.visually-hidden')) tabs = tabs.previousElementSibling;
      // (measured from the section, not the tab row: a tab row that sticks under the bar, as on the Ty-Gard Overview,
      // reports where it is stuck rather than where it sits in the page)
      if (tabs?.matches('.btabs')) list.push(top - (tabs as HTMLElement).offsetHeight - (bar?.offsetHeight ?? 0));
      else list.push(top);
      if (el.hasAttribute('data-assembly')) {
        // Rest where each step's animation is complete (just inside the step, so its caption is the lit one).
        // With an intro screen, its share of the scroll comes first: one stop where the intro has played out
        // (copy gone, empty truck in), then the steps over the rest.
        const span = h - vh;
        const intro = Number(el.dataset.introPortion ?? 0);
        if (intro > 0) list.push(top + span * intro);
        // Each rest lands on a whole frame of the sequence, so the picture at rest is one clean frame (in between,
        // assembly-scroll.ts cross-fades neighbouring frames).
        const last = Math.max(1, Number(el.dataset.framesCount ?? 2) - 1);
        el.querySelectorAll<HTMLElement>('[data-asm-step]').forEach((s) => {
          const to = Math.min(1, Number(s.dataset.to));
          const q = to >= 1 ? 1 : Math.floor((to - 0.005) * last) / last;
          list.push(top + span * (intro + (1 - intro) * q));
        });
      } else if (el.dataset.scrollStops) {
        // A pinned section that lists its own rests (data-scroll-stops: fractions 0–1 of its pinned scroll), e.g. the
        // Sustainability economy steps: one gesture plays one step.
        // A stage that pins below the top of the screen ([data-scroll-stage] with a sticky top, e.g. under a brand page's
        // tab row) starts pinning `stick` px earlier and runs the section's height less its own.
        const stage = el.querySelector<HTMLElement>('[data-scroll-stage]');
        const stick = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
        const span = stage ? h - stage.offsetHeight : h - vh;
        el.dataset.scrollStops.split(',').map(Number).filter((f) => f > 0 && f <= 1).forEach((f) => list.push(top - stick + span * f));
      } else if (h - vh > vh * 0.25) {
        for (let y = top + vh; y < top + h - vh; y += vh) list.push(y);
        list.push(top + h - vh);
      }
    }
    list.push(max);
    stops = [...new Set(list.map((y) => Math.round(clamp(y, 0, max))))]
      .sort((a, b) => a - b)
      .filter((y, i, a) => i === 0 || y - a[i - 1] > 24);
  }
  measure();
  new ResizeObserver(() => measure()).observe(document.body);
  window.addEventListener('load', measure);

  const nextStop = (y: number, dir: number) =>
    dir > 0 ? stops.find((s) => s > y + 2) : [...stops].reverse().find((s) => s < y - 2);

  // ---- moving ------------------------------------------------------------------------------------------------------
  let anim = 0, moving = false;
  function step(dir: number): void {
    if (moving) return;
    const to = nextStop(window.scrollY, dir);
    if (to !== undefined) moveTo(to);
  }
  function moveTo(to: number): void {
    const from = window.scrollY;
    if (Math.abs(to - from) < 2) return;
    moving = true;
    const vh = window.innerHeight;
    // Longer travel takes a little longer, so the assembly steps play out rather than flash by.
    const dur = clamp(650 + (Math.abs(to - from) / vh) * 450, 900, 1600);
    const t0 = performance.now();
    const run = (now: number) => {
      const f = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: from + (to - from) * ease(f), behavior: 'instant' });
      if (f < 1) { anim = requestAnimationFrame(run); return; }
      moving = false;
    };
    anim = requestAnimationFrame(run);
  }
  const stopMoving = () => { cancelAnimationFrame(anim); moving = false; };

  // A link elsewhere asks for a particular spot (e.g. the assembly intro's "explore products"): go there with
  // the same eased move, landing on the nearest stop. Cancelling the event tells the sender it was handled.
  window.addEventListener('scrollsteps:goto', (e) => {
    if (!enabled()) return;
    const y = (e as CustomEvent<{ y: number }>).detail?.y;
    if (typeof y !== 'number') return;
    e.preventDefault();
    const to = stops.reduce((best, s) => (Math.abs(s - y) < Math.abs(best - y) ? s : best), stops[0]);
    stopMoving();
    moveTo(to);
  });

  const menuOpen = () => document.querySelector<HTMLElement>('#site-menu')?.dataset.open === 'true';
  // Does something under the pointer scroll by itself in this direction? Then the wheel is its.
  function ownScroller(t: EventTarget | null, dy: number): boolean {
    for (let el = t instanceof Element ? t : null; el && el !== document.body; el = el.parentElement) {
      if (el.closest('.chat, [data-scroll-free]')) return true;
      const oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
    }
    return false;
  }

  // ---- wheel / trackpad ----------------------------------------------------------------------------------------------
  // One gesture = one stop. Once a gesture has moved the page, every further wheel event is swallowed until the
  // input has been still for QUIET ms (by the events' own timestamps, so a busy page can't fake a pause). Trackpad
  // momentum jitters as it coasts, so its size alone can't tell a new swipe; the only exception is a clearly
  // harder flick after the move has finished (the recent deltas far above the ones before them).
  const QUIET = 220, MIN_SWIPE = 25;
  let lastT = -1e9, dirNow = 0, sum = 0, locked = false, hist: number[] = [];
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  window.addEventListener('wheel', (e) => {
    if (!enabled() || e.ctrlKey || e.defaultPrevented || menuOpen()) return;
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy) || ownScroller(e.target, dy)) return;
    e.preventDefault();
    const t = e.timeStamp || performance.now(), mag = Math.abs(dy), dir = Math.sign(dy);
    // After a pause, input that is still fading in the same direction is the same swipe's momentum arriving late
    // (the page was busy, e.g. a 3D viewer starting up); a new swipe starts small and grows, and a mouse wheel's
    // notches repeat the same size, so both still count as new gestures.
    const lastMag = hist.length ? hist[hist.length - 1] : 0;
    const lateTail = dir === dirNow && t - lastT < 1000 && mag < lastMag && mag > 2;
    if ((t - lastT > QUIET && !lateTail) || dir !== dirNow) { locked = false; sum = 0; hist = []; dirNow = dir; }
    lastT = t;
    hist.push(mag);
    if (hist.length > 8) hist.shift();
    if (locked) {
      const flick = !moving && hist.length === 8 && avg(hist.slice(4)) > Math.max(40, avg(hist.slice(0, 4)) * 2.5);
      if (!flick) return;
      locked = false; sum = 0; hist = [];
    }
    sum += dy;
    if (Math.abs(sum) >= MIN_SWIPE && !moving) { locked = true; step(dir); }
  }, { passive: false });

  // ---- keys ------------------------------------------------------------------------------------------------------------
  window.addEventListener('keydown', (e) => {
    if (!enabled() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || menuOpen()) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest('input, textarea, select, [contenteditable], .chat')) return;
    let dir = 0;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') dir = 1;
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') dir = -1;
    else if (e.key === ' ' && !t?.closest('button, a, summary')) dir = e.shiftKey ? -1 : 1;
    else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault(); stopMoving();
      window.scrollTo({ top: e.key === 'Home' ? 0 : stops[stops.length - 1], behavior: 'smooth' });
      return;
    }
    if (!dir) return;
    e.preventDefault();
    // a held key repeats; it still moves one section per press
    if (!e.repeat) step(dir);
  });

  // A scrollbar drag or a click on an in-page link takes over from a step in progress.
  window.addEventListener('mousedown', (e) => { if (moving && e.target === document.documentElement) stopMoving(); });
}
