/*
 * Editorial pages (Anton 2026-12-16): the sustainability overview and the leadership page.
 *
 * - Smooth scrolling with Lenis (the library format.obys.agency and twks.ch use; lerp 0.1, synced to the screen's
 *   refresh): on these pages the page glides instead of stepping section by section. Fine pointers and wide windows
 *   only, never with reduced motion. Anchor links glide too.
 * - Arrival: slides, ring charts and isometric drawings get .is-in the first time they're well inside the window.
 * - Ring charts: the centre figure counts up; legend rows (data-ring-key) light their dot.
 * - Scroll accordion: while pinned, the scroll position picks the open item; clicks scroll to an item's place.
 * - Slide counter: marks the slide under the middle of the window and turns light over dark sections.
 * - People list: one bio open at a time; #id in the address opens that person.
 */
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

type LenisLike = { scrollTo: (target: number | string | HTMLElement, opts?: Record<string, unknown>) => void };
let lenis: LenisLike | null = null;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => matchMedia('(pointer: fine) and (min-width: 1024px)').matches;

function scrollToY(y: number): void {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: reduced() ? 'instant' : 'smooth' });
}

function initSmooth(root: HTMLElement): void {
  if (!root.hasAttribute('data-smooth') || reduced() || !wide()) return;
  const l = new Lenis({ lerp: 0.1, autoRaf: true, anchors: true });
  lenis = l as unknown as LenisLike;
  (window as unknown as { lenis?: unknown }).lenis = l;
  document.documentElement.classList.add('lenis');
}

function initArrivals(root: HTMLElement): void {
  const els = Array.from(root.querySelectorAll<HTMLElement>('.slide, .sacc, [data-ring], [data-iso-stack], [data-iso-load], [data-people]'));
  if (reduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
          e.target.querySelectorAll<HTMLElement>('[data-ring-figure]').forEach(countUp);
        }
      }
    },
    { threshold: 0.3 },
  );
  els.forEach((el) => io.observe(el));
}

function countUp(el: HTMLElement): void {
  if (el.dataset.counted) return;
  el.dataset.counted = '1';
  const target = el.dataset.ringFigure ?? '';
  const value = Number(target.replace(/,/g, ''));
  if (!Number.isFinite(value) || reduced()) return;
  const decimals = (target.split('.')[1] ?? '').length;
  const fmt = new Intl.NumberFormat('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const start = performance.now();
  const dur = 1600;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = fmt.format(value * eased);
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  requestAnimationFrame(tick);
}

function initRingKeys(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-ring-key]').forEach((key) => {
    const section = key.closest('section') ?? root;
    const id = key.dataset.ringKey;
    const set = (on: boolean) => section.querySelectorAll(`[data-ring-dot="${id}"]`).forEach((d) => d.classList.toggle('is-hot', on));
    key.addEventListener('mouseenter', () => set(true));
    key.addEventListener('mouseleave', () => set(false));
    key.addEventListener('focusin', () => set(true));
    key.addEventListener('focusout', () => set(false));
  });
}

function initScrollAccordions(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-scroll-accordion]').forEach((section) => {
    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-sacc-item]'));
    const stack = section.querySelector<HTMLElement>('[data-iso-stack]');
    const pinned = () => wide() && !reduced();
    let current = -1;
    const open = (i: number) => {
      if (i === current) return;
      current = i;
      items.forEach((item, k) => {
        const on = k === i;
        item.dataset.open = on ? 'true' : 'false';
        item.querySelector('[data-sacc-toggle]')?.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      if (stack) {
        const layer = i >= 0 ? items[i].dataset.layer ?? 'none' : 'none';
        stack.dataset.layer = layer;
        stack.querySelectorAll<SVGGElement>('[data-plate]').forEach((p) => p.classList.toggle('is-on', layer !== 'all' && p.dataset.plate === layer));
      }
    };
    const progress = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      return { top, span, p: span > 0 ? (window.scrollY - top) / span : 0 };
    };
    const onScroll = () => {
      if (!pinned()) return;
      const { p } = progress();
      open(Math.max(0, Math.min(items.length - 1, Math.floor(p * items.length))));
    };
    items.forEach((item, i) => {
      item.querySelector('[data-sacc-toggle]')?.addEventListener('click', () => {
        if (pinned()) {
          const { top, span } = progress();
          scrollToY(top + ((i + 0.5) / items.length) * span);
        } else open(current === i ? -1 : i);
      });
    });
    open(0);
    let queued = false;
    window.addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        onScroll();
      });
    }, { passive: true });
    onScroll();
  });
}

function initCounter(root: HTMLElement): void {
  const nav = document.querySelector<HTMLElement>('[data-slide-counter]');
  if (!nav) return;
  const marks = Array.from(nav.querySelectorAll<HTMLAnchorElement>('[data-target]'));
  const targets = marks.map((m) => document.getElementById(m.dataset.target ?? ''));
  marks.forEach((m, i) => {
    m.addEventListener('click', (e) => {
      const t = targets[i];
      if (!t || lenis) return; // Lenis handles anchors itself
      e.preventDefault();
      scrollToY(t.getBoundingClientRect().top + window.scrollY);
    });
  });
  let queued = false;
  const update = () => {
    queued = false;
    const mid = window.innerHeight * 0.5;
    let active = 0;
    targets.forEach((t, i) => {
      if (t && t.getBoundingClientRect().top <= mid) active = i;
    });
    marks.forEach((m, i) => (i === active ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
    // theme: the section behind the counter
    const r = nav.getBoundingClientRect();
    const under = document
      .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      .find((el) => !nav.contains(el) && el.closest('section, footer'));
    const band = under?.closest('section, footer');
    const dark = !!band && (band.getAttribute('data-nav-theme') === 'dark' || band.tagName === 'FOOTER');
    nav.dataset.theme = dark ? 'dark' : 'light';
    // out of the way over the footer
    const footer = root.querySelector('footer');
    nav.dataset.hidden = footer && footer.getBoundingClientRect().top < window.innerHeight * 0.6 ? 'true' : 'false';
  };
  window.addEventListener('scroll', () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

function initPeople(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-people]').forEach((list) => {
    const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-person]'));
    const set = (row: HTMLElement | null) => {
      rows.forEach((r) => {
        const on = r === row;
        r.dataset.open = on ? 'true' : 'false';
        r.querySelector('[data-person-toggle]')?.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    };
    rows.forEach((row) => {
      row.querySelector('[data-person-toggle]')?.addEventListener('click', () => {
        const opening = row.dataset.open !== 'true';
        set(opening ? row : null);
        if (opening && row.id) history.replaceState(null, '', `#${row.id}`);
      });
    });
  });
  const hash = decodeURIComponent(location.hash.slice(1));
  const row = hash ? root.querySelector<HTMLElement>(`[data-person][id="${CSS.escape(hash)}"]`) : null;
  if (row) {
    row.querySelector<HTMLElement>('[data-person-toggle]')?.click();
    setTimeout(() => scrollToY(row.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2), 50);
  }
}

function initTrips(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-trip]').forEach((section) => {
    if (!wide() || reduced()) return; // the finished map, all copy shown
    section.dataset.live = '';
    const legs = Array.from(section.querySelectorAll<SVGPathElement>('[data-leg]'));
    const names = JSON.parse(section.querySelector('[data-trip-names]')?.textContent ?? '{}') as Record<string, string>;
    const ends = JSON.parse(section.querySelector('[data-trip-legs]')?.textContent ?? '[]') as [string, string][];
    const miles = legs.map((l) => Number(l.dataset.miles));
    const cycles = legs.map((l) => Number(l.dataset.cycle));
    // scroll share per leg: by distance, with a floor so the 11-mile hops still register
    const weights = miles.map((m) => Math.max(m, 320));
    const W = weights.reduce((a, b) => a + b, 0);
    const lengths = legs.map((l) => l.getTotalLength());
    const panel = section.querySelector<SVGGElement>('[data-trip-panel]');
    const milesEl = section.querySelector<HTMLElement>('[data-trip-miles]');
    const cycleEl = section.querySelector<HTMLElement>('[data-trip-cycle]');
    const legEl = section.querySelector<HTMLElement>('[data-trip-leg]');
    const cities = new Map(Array.from(section.querySelectorAll<SVGGElement>('[data-city]')).map((c) => [c.dataset.city ?? '', c]));
    const blocks = Array.from(section.querySelectorAll<HTMLElement>('.trip__block'));
    const fmt = new Intl.NumberFormat('en-US');
    let last = '';
    const update = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      // a short rest at both ends: the empty map, then the finished one
      const pp = Math.min(1, Math.max(0, (p - 0.05) / 0.88));
      let target = pp * W;
      let i = 0;
      while (i < legs.length - 1 && target > weights[i]) {
        target -= weights[i];
        i++;
      }
      const frac = Math.min(1, target / weights[i]);
      const key = `${i}:${frac.toFixed(3)}`;
      if (key === last) return;
      last = key;
      let done = 0;
      const visited = new Set<string>([ends[0][0]]);
      legs.forEach((l, k) => {
        const off = k < i ? 0 : k === i ? 1 - frac : 1;
        l.style.strokeDashoffset = String(off);
        l.classList.toggle('is-now', k === i && pp > 0 && pp < 1);
        if (k < i) {
          done += miles[k];
          visited.add(ends[k][0]).add(ends[k][1]);
        }
      });
      if (frac > 0.97) visited.add(ends[i][1]);
      const traveled = pp <= 0 ? 0 : done + miles[i] * frac;
      if (milesEl) milesEl.textContent = fmt.format(Math.round(traveled));
      if (cycleEl) cycleEl.textContent = String(pp <= 0 ? 1 : cycles[i]);
      if (legEl) legEl.textContent = `${names[ends[i][0]] ?? ''} → ${names[ends[i][1]] ?? ''}`;
      if (panel) {
        const pt = legs[i].getPointAtLength(lengths[i] * frac);
        panel.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      }
      const here = frac > 0.95 ? ends[i][1] : frac < 0.05 ? ends[i][0] : '';
      cities.forEach((c, id) => {
        c.classList.toggle('is-visited', visited.has(id));
        c.classList.toggle('is-here', id === here);
      });
      blocks.forEach((b) => {
        if (pp >= Number(b.dataset.at ?? 0)) b.dataset.shown = '';
        else delete b.dataset.shown;
      });
    };
    let queued = false;
    window.addEventListener('scroll', () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          update();
        });
      }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
}

export function initEditorial(): void {
  const root = document.querySelector<HTMLElement>('.site-root');
  if (!root) return;
  initSmooth(root);
  initArrivals(root);
  initRingKeys(root);
  initScrollAccordions(root);
  initCounter(root);
  initPeople(root);
  initTrips(root);
}
