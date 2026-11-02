/*
 * Scroll effects (Anton, 2026-11-02): a subtle scale-on-scroll parallax on photos and a staggered
 * reveal on the intro band's text. Both are opt-in via data attributes:
 *   [data-parallax]  — the image scales 1.02 → 1.06 as it travels through the viewport
 *                      (the wheelsof.com treatment from the design handoff, section 8), via --parallax-scale.
 *   [data-glow-grow] — the element's orange glow "breathes" larger as it travels through the viewport:
 *                      --glow-grow runs 1 → 1.08, multiplied into the glow's background-size in the component.
 *   [data-reveal]    — the element fades + rises into place once, the first time it scrolls into view.
 *                      Applied per element (not per container), so stacked blocks reveal independently
 *                      in reading order as you scroll over them. Optional --reveal-order staggers items
 *                      that reveal together. The hidden state + animation live in base.css.
 *
 * The motion lives in CSS so the global prefers-reduced-motion rule in base.css already neutralises it;
 * we additionally bail out of the JS here so the scroll listener never runs, images stay at rest scale,
 * and every [data-reveal] is shown immediately for those users.
 */

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/*
 * Scroll-linked scale targets: each maps a progress-through-viewport value (0 entering from the bottom,
 * 1 leaving past the top) onto a CSS custom property the component's stylesheet consumes.
 */
interface ScaleTarget {
  selector: string;
  varName: string;
  from: number;
  to: number;
}
const SCALE_TARGETS: ScaleTarget[] = [
  { selector: '[data-parallax]', varName: '--parallax-scale', from: 1.02, to: 1.06 },
  { selector: '[data-glow-grow]', varName: '--glow-grow', from: 1, to: 1.08 },
];

function initScrollScale(root: HTMLElement): void {
  const targetFor = new Map<HTMLElement, ScaleTarget>();
  for (const target of SCALE_TARGETS) {
    root.querySelectorAll<HTMLElement>(target.selector).forEach((el) => targetFor.set(el, target));
  }
  if (targetFor.size === 0) return;

  // Only the elements currently on screen are updated on scroll; the observer keeps that set small.
  const active = new Set<HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) active.add(el);
        else active.delete(el);
      }
      schedule();
    },
    { rootMargin: '0px', threshold: 0 },
  );
  targetFor.forEach((_target, el) => io.observe(el));

  const update = (el: HTMLElement): void => {
    const target = targetFor.get(el);
    if (!target) return;
    const rect = el.getBoundingClientRect();
    const viewport = window.innerHeight || document.documentElement.clientHeight;
    const progress = clamp((viewport - rect.top) / (viewport + rect.height), 0, 1);
    const value = target.from + (target.to - target.from) * progress;
    el.style.setProperty(target.varName, value.toFixed(4));
  };

  let frame = 0;
  const run = (): void => {
    frame = 0;
    active.forEach(update);
  };
  const schedule = (): void => {
    if (frame) return;
    frame = requestAnimationFrame(run);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  run();
}

function initReveal(root: HTMLElement): void {
  const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (items.length === 0) return;

  const io = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.2 },
  );
  // The hidden state is gated on html.js (set in the <head> before paint), so just observe each element;
  // when it scrolls into view we flip .is-revealed and the CSS animation plays.
  items.forEach((el) => io.observe(el));
}

export function initScrollFx(root: HTMLElement): void {
  // Respect the user's motion preference: leave photos at rest scale and reveal content immediately.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  initScrollScale(root);
  initReveal(root);
}
