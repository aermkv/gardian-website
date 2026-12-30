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
 * - People list: held while each step opens the next person (Glide & Hold); its portrait on the right; #id opens
 *   that person.
 */
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

type LenisLike = { scrollTo: (target: number | string | HTMLElement, opts?: Record<string, unknown>) => void };
let lenis: LenisLike | null = null;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = () => matchMedia('(pointer: fine) and (min-width: 1024px)').matches;

/** Phones and tablets (no pinned scrubbing): play an animation once, on a timer, when `el` comes into view. `frame`
 *  gets the progress 0 → 1 (eased); `ready` can hold the start back (frames still loading). */
function playOnView(el: Element, ms: number, frame: (p: number) => void, opts: { threshold?: number; ready?: () => boolean; linear?: boolean } = {}): { poke: () => void } {
  let seen = false;
  let started = false;
  const ease = opts.linear ? (t: number) => t : (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const start = () => {
    if (started || !seen || (opts.ready && !opts.ready())) return;
    started = true;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      frame(ease(t));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      seen = true;
      start();
    }
  }, { threshold: opts.threshold ?? 0.5 });
  io.observe(el);
  return { poke: start };
}

function scrollToY(y: number): void {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: reduced() ? 'instant' : 'smooth' });
}

/*
 * Glide & Hold (Anton 2026-12-17): the scrolling of the editorial pages. Lenis moves the page; every gesture (one wheel
 * flick or trackpad swipe, its momentum included) glides to the next stop, never further, and never jumps.
 *
 * Stops:
 * - the top of every section (hero, each section in <main>, the footer);
 * - held sections with steps (data-steps="n", the leadership lists): the section stays pinned while each gesture moves
 *   one step (one person) inside it; after the last step the next gesture glides on to the next section;
 * - pinned sequences without steps (the timeline, the roadmap, the trip map) play freely under the gesture and rest
 *   on their last frame; the next gesture moves on to the next section. Going up they play back and carry straight on
 *   to the stop above (no rest on a first frame). They have a speed limit (Anton 2026-12-22, a hard swipe ran the trip
 *   map in 0.4 s): however hard the swipe, going down a sequence takes at least PACE seconds per screen of its scroll
 *   and never less than PACE_MIN; back up it may go twice as fast. Slower scrolling is untouched. A swipe made while the
 *   page is still gliding to a sequence, or to its last frame, can't skip past it.
 *
 * Smoothness: a glide eases out from the gesture's speed (no slow start), takes 0.5–0.85 s depending on the distance,
 * and never locks the page: a fresh gesture during a glide retargets it to the stop after the one it is heading for,
 * so quick swipes chain without a stall. The tail of a gesture (trackpad momentum) is swallowed once it has moved a
 * stop, so it can't run on. A gesture starts after a pause in wheel events or when the wheel delta jumps up again.
 */
const PACE = 0.74;
const PACE_MIN = 1.85;
/** ms a sequence rests on its last frame before the next gesture counts */
const REST = 540;
interface Block { top: number; h: number; pinned: boolean; end: number; steps: number[]; slow: number }
function blocks(root: HTMLElement): Block[] {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const els = [
    root.querySelector<HTMLElement>('.solid, .hero, .phero'),
    ...Array.from(root.querySelectorAll<HTMLElement>('main > section')),
    root.querySelector<HTMLElement>('footer'),
  ].filter((el): el is HTMLElement => !!el && el.offsetHeight > 0);
  return els.map((el) => {
    const top = Math.min(max, Math.round(el.getBoundingClientRect().top + window.scrollY));
    const h = el.offsetHeight;
    // narrow layouts have no held sections, but long sections: any section taller than the screen scrolls freely
    const pinned = h > vh * (wide() ? 1.3 : 1.02);
    const end = pinned ? Math.min(max, top + h - vh) : top;
    const n = Number(el.dataset.steps ?? 0);
    const steps = pinned && n > 1 ? Array.from({ length: n }, (_, k) => Math.round(top + ((end - top) * k) / (n - 1))) : [];
    // data-glide: seconds for each step's glide going down (the build carousel: one model built per gesture, slowly)
    const slow = Number(el.dataset.glide ?? 0);
    return { top, h, pinned, end, steps, slow };
  });
}

function initSmooth(root: HTMLElement): void {
  if (!root.hasAttribute('data-smooth') || reduced()) return;
  // touch screens (phones, tablets): native scroll with CSS snapping to each section (base.css html.snap), so a swipe
  // settles on one section at a time (Anton 2026-12-20); wheel and trackpad, any width: the gliding stops below
  if (!matchMedia('(pointer: fine)').matches) {
    document.documentElement.classList.add('snap');
    return;
  }
  let gliding = false;
  let goal = 0;
  let spent = false; // the current gesture has already moved the page a stop
  let lastWheel = 0;
  let lastAbs = 0;
  let lastDir = 0;
  let peak = 0; // the largest delta of the current gesture
  let spentAt = 0;
  let restUntil = 0; // after resting on a sequence's last frame, gestures wait a moment
  let rested = -1; // the frame last rested on
  const glide = (target: number, rest = false, slow = 0) => {
    rested = rest ? target : -1;
    const from = l.animatedScroll;
    const dist = Math.abs(target - from);
    gliding = true;
    spent = true;
    spentAt = performance.now();
    goal = target;
    if (slow) restUntil = performance.now() + slow * 1000 + REST; // no gesture cuts a slow step short
    l.scrollTo(target, {
      duration: slow || 0.5 + 0.35 * Math.min(1, dist / window.innerHeight),
      // ease-out: the glide picks up the gesture's speed at once and settles softly (a slow step: a gentler curve, so
      // the animation it plays keeps moving to the end)
      easing: slow ? (t: number) => Math.sin((t * Math.PI) / 2) : (t: number) => 1 - Math.pow(1 - t, 4),
      force: true,
      onComplete: () => {
        gliding = false;
        if (rest) restUntil = performance.now() + REST;
      },
    });
  };
  // the speed limit inside a free sequence: scroll "allowance" builds up with time, at most 0.2 s of it, and what a
  // gesture asks for beyond it is dropped
  let allowance = 0;
  let allowedAt = 0;
  const limit = (dy: number, seq: Block): number => {
    const now = performance.now();
    const span = seq.end - seq.top;
    const seconds = Math.max(PACE_MIN, (PACE * span) / window.innerHeight);
    const speed = (span / seconds / 1000) * (dy < 0 ? 2 : 1); // px per ms
    allowance = Math.min(speed * 200, allowance + speed * (now - allowedAt));
    allowedAt = now;
    const move = Math.min(Math.abs(dy), allowance);
    allowance -= move;
    return Math.sign(dy) * move;
  };
  const decide = (data: { deltaY: number }): boolean => {
    let dy = data.deltaY;
    // true: let Lenis scroll this event itself (inside a free pinned sequence)
    // where the page is heading: the glide's goal, or Lenis's own target while it scrolls freely
    const y = gliding ? goal : l.targetScroll;
    const list = blocks(root);
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    // inside a pinned sequence without steps: free, until it would run past an end
    const seq = !gliding && list.find((b) => b.pinned && !b.steps.length && y >= b.top - 2 && y <= b.end + 2);
    // on the way to a sequence, or to its last frame: it plays before anything else
    const plays = (b: Block) => b.pinned && (!b.steps.length || b.slow > 0);
    if (gliding && dy > 0 && list.some((b) => plays(b) && (Math.abs(goal - b.top) < 2 || Math.abs(goal - b.end) < 2))) {
      spent = true;
      return false;
    }
    if (seq) {
      dy = data.deltaY = limit(dy, seq); // Lenis scrolls by the limited amount
      const atEnd = y >= seq.end - 2;
      const atStart = y <= seq.top + 2;
      // reached the end by scrolling freely, without a rest yet: rest here before moving on (going down only; going
      // up, the first frame is no point to stop on)
      if (dy > 0 && atEnd && rested !== seq.end) {
        glide(seq.end, true);
        return false;
      }
      if (dy > 0 && !atEnd) {
        if (y + dy > seq.end) {
          // rest on the last frame first (Anton 2026-12-17): the next gesture moves on to the next section, and not
          // before a short pause there, so a long scroll can't run straight through
          glide(seq.end, true);
          return false;
        }
        return true;
      }
      if (dy < 0 && !atStart) {
        if (y + dy < seq.top + vh * 0.25) {
          // out of the top of the sequence (or into its first quarter screen, where a gesture's momentum would leave
          // the page on an almost-first frame that reads as an extra stop): straight on to the stop above in one glide
          const above = list.filter((b) => b.top < seq.top - 2).pop();
          glide(above ? (above.pinned ? above.end : above.top) : 0);
          return false;
        }
        return true;
      }
    }
    // stops going down: section tops and steps; going up also the last frame of a free sequence
    const down: number[] = [];
    const up: number[] = [];
    list.forEach((b) => {
      down.push(b.top, ...b.steps);
      up.push(b.top, ...b.steps);
      if (b.pinned && !b.steps.length) up.push(b.end);
    });
    const clampY = (v: number) => Math.max(0, Math.min(max, v));
    const sort = (a: number[]) => [...new Set(a.map(clampY))].sort((p, q) => p - q);
    let target: number | undefined;
    if (dy > 0) {
      target = sort(down).find((v) => v > y + 2);
      if (target === undefined && y < max - 2) target = max;
    } else {
      target = sort(up).reverse().find((v) => v < y - 2);
    }
    // the last step of a held list (first, going up) is a rest too
    const t = target;
    const edge = t !== undefined && dy > 0 && list.some((b) => b.steps.length && b.steps[b.steps.length - 1] === t);
    // a slow held section (data-glide), going down from one of its steps to the next: the step plays at its own pace
    // and rests when it lands, so a long or fast scroll can't run on through the next steps (Anton 2026-12-22)
    const slowBlock = t !== undefined && dy > 0 ? list.find((b) => b.slow && b.steps.length && y >= b.top - 2 && t > b.top + 2 && t <= b.end + 2) : undefined;
    if (slowBlock && t !== undefined) glide(t, true, slowBlock.slow);
    else if (t !== undefined) glide(t, edge);
    return false;
  };
  const l = new Lenis({
    lerp: 0.1,
    autoRaf: true,
    anchors: { offset: 0 },
    virtualScroll: (data) => {
      const e = data.event as WheelEvent | TouchEvent | KeyboardEvent;
      if (e.type !== 'wheel' || (e as WheelEvent).ctrlKey) return true; // touch and pinch zoom stay free
      const now = performance.now();
      const dy = data.deltaY;
      const abs = Math.abs(dy);
      // a new gesture: after a pause, or a fresh swipe on top of the fading momentum of the last one (the delta jumps
      // up again after it had dropped well below its peak; not the ramp-up at the start of a swipe)
      // (by the events' own timestamps: a busy page, e.g. a 3D viewer starting up, can't fake a pause and turn one swipe
      // into two)
      const stamp = e.timeStamp || now;
      // after a gap, input still fading in the same direction is the same swipe arriving late (as in scroll-steps.ts); a
      // new swipe starts small and grows, a mouse wheel's notches repeat the same size
      const gap = stamp - lastWheel;
      const lateTail = spent && Math.sign(dy) === lastDir && gap < 1500 && abs < lastAbs && abs > 2;
      const pause = gap > 160 && !lateTail;
      const reswipe = spent && now - spentAt > 220 && abs > 14 && abs > lastAbs * 1.6 && lastAbs < peak * 0.4;
      if (pause || reswipe) {
        spent = false;
        peak = 0;
      }
      peak = Math.max(peak, abs);
      lastWheel = stamp;
      lastAbs = abs;
      lastDir = Math.sign(dy);
      if (now < restUntil) spent = true; // resting on a last frame: this gesture is spent
      let own = false;
      if (!spent && abs >= 1) own = decide(data);
      if (!own) e.preventDefault(); // nothing moves the page but the glide
      return own;
    },
  });
  lenis = l as unknown as LenisLike;
  (window as unknown as { lenis?: unknown }).lenis = l;
  document.documentElement.classList.add('lenis');
}

function initArrivals(root: HTMLElement): void {
  const els = Array.from(root.querySelectorAll<HTMLElement>('.slide, .sacc, [data-ring], [data-iso-stack], [data-iso-load], [data-people], [data-locations], [data-list-detail]'));
  if (reduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          e.target.closest('[data-people]')?.classList.add('is-in');
          io.unobserve(e.target);
          e.target.querySelectorAll<HTMLElement>('[data-ring-figure]').forEach(countUp);
        }
      }
    },
    { threshold: 0.3 },
  );
  // held sections are several screens tall and never 30% visible: watch their frame instead
  els.forEach((el) => io.observe(el.matches('[data-people]') ? el.querySelector('.people__frame') ?? el : el));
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
  // Held (desktop, motion allowed): the section pins and the scroll position picks the open person, one step each,
  // starting on the first. Otherwise the rows open on click, one at a time.
  const held = () => wide() && !reduced();
  root.querySelectorAll<HTMLElement>('[data-people]').forEach((section) => {
    const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-person]'));
    const shots = Array.from(section.querySelectorAll<HTMLElement>('[data-shot]'));
    const main = section.querySelector<HTMLElement>('.people__main');
    const list = section.querySelector<HTMLElement>('.people__list');
    let open: HTMLElement | null = null;
    const show = (id: string | undefined) => {
      if (!id || !shots.some((s) => s.dataset.shot === id)) return;
      shots.forEach((s) => (s.dataset.on = s.dataset.shot === id ? 'true' : 'false'));
    };
    // when an open bio would run below the screen, lift the column so it fits (it slides up with the opening row); the
    // portrait's top follows the rule above the first name (Anton 2026-12-17)
    const fit = (row: HTMLElement | null) => {
      if (!main || !list) return;
      if (!row || !section.hasAttribute('data-held')) {
        main.style.translate = '';
        section.style.removeProperty('--shot-top');
        return;
      }
      const frame = main.parentElement as HTMLElement;
      const pad = parseFloat(getComputedStyle(frame).paddingTop);
      // the list's top in the frame, padding included (measured from boxes: the column's translate makes it the
      // offsetParent once it has one)
      const listTop = main.offsetTop + list.getBoundingClientRect().top - main.getBoundingClientRect().top;
      const i = rows.indexOf(row);
      let top = listTop;
      for (let k = 0; k < i; k++) top += rows[k].querySelector<HTMLElement>('.person__title')?.offsetHeight ?? 0;
      const bottom = top + (row.querySelector<HTMLElement>('.person__title')?.offsetHeight ?? 0) + (row.querySelector<HTMLElement>('.person__inner')?.scrollHeight ?? 0);
      const shift = Math.max(0, bottom - (window.innerHeight - pad * 0.5));
      main.style.translate = `0 ${-shift}px`;
      section.style.setProperty('--shot-top', `${Math.max(pad * 0.6, listTop - shift)}px`);
    };
    const set = (row: HTMLElement | null) => {
      if (row === open) return;
      open = row;
      rows.forEach((r) => {
        const on = r === row;
        r.dataset.open = on ? 'true' : 'false';
        r.querySelector('[data-person-toggle]')?.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      if (row) show(row.dataset.person);
      fit(row);
    };
    const span = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const step = rows.length > 1 ? (section.offsetHeight - window.innerHeight) / (rows.length - 1) : 0;
      return { top, step };
    };
    const onScroll = () => {
      if (!section.hasAttribute('data-held')) return;
      const { top, step } = span();
      const i = step > 0 ? Math.round((window.scrollY - top) / step) : 0;
      set(rows[Math.max(0, Math.min(rows.length - 1, i))]);
    };
    const mode = () => {
      if (held()) section.dataset.held = '';
      else delete section.dataset.held;
      open = null;
      if (held()) onScroll();
      else set(null);
    };
    rows.forEach((row, i) => {
      const toggle = row.querySelector<HTMLElement>('[data-person-toggle]');
      toggle?.addEventListener('click', () => {
        if (section.hasAttribute('data-held')) {
          const { top, step } = span();
          scrollToY(top + i * step);
        } else {
          set(row.dataset.open !== 'true' ? row : null);
        }
        if (row.id) history.replaceState(null, '', `#${row.id}`);
      });
      // the row under the pointer previews its portrait; leaving the list goes back to the open one. Not while held:
      // there the scroll picks the person, and rows sliding under a still pointer would show the wrong portrait
      const preview = () => {
        if (!section.hasAttribute('data-held')) show(row.dataset.person);
      };
      toggle?.addEventListener('pointerenter', preview);
      toggle?.addEventListener('focus', preview);
    });
    list?.addEventListener('pointerleave', () => {
      if (open && !section.hasAttribute('data-held')) show(open.dataset.person);
    });
    let queued = false;
    window.addEventListener('scroll', () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          onScroll();
        });
      }
    }, { passive: true });
    let wasHeld = held();
    window.addEventListener('resize', () => {
      if (held() !== wasHeld) {
        wasHeld = held();
        mode();
      } else fit(open);
    });
    mode();
  });
  // /about/team/#david-fox: that person (held: scroll to their step)
  const hash = decodeURIComponent(location.hash.slice(1));
  const row = hash ? root.querySelector<HTMLElement>(`[data-person][id="${CSS.escape(hash)}"]`) : null;
  if (row) {
    const section = row.closest<HTMLElement>('[data-people]');
    if (section?.hasAttribute('data-held')) {
      setTimeout(() => row.querySelector<HTMLElement>('[data-person-toggle]')?.click(), 50);
    } else {
      row.querySelector<HTMLElement>('[data-person-toggle]')?.click();
      setTimeout(() => scrollToY(row.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.25), 50);
    }
  }
}

function initTrips(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-trip]').forEach((section) => {
    if (reduced()) return; // the finished map, all copy shown
    const auto = !wide(); // phones and tablets: the map draws itself once it's in view; the copy is all shown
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
    const render = (pp: number) => {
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
      if (auto) return;
      blocks.forEach((b) => {
        if (pp >= Number(b.dataset.at ?? 0)) b.dataset.shown = '';
        else delete b.dataset.shown;
      });
    };
    if (auto) {
      blocks.forEach((b) => (b.dataset.shown = ''));
      render(0);
      // about 8.5 s for the 25 cycles, steady through the middle
      playOnView(section.querySelector('.trip__svg') ?? section, 8500, render, { threshold: 0.6 });
      return;
    }
    const update = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      // a short rest at both ends: the empty map, then the finished one
      render(Math.min(1, Math.max(0, (p - 0.05) / 0.88)));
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

function initTimelines(root: HTMLElement): void {
  // the vertical timeline (TimelineSlide): the scroll through the held section moves the band (--p, 0 → 1) and marks
  // the years it has reached; copy shows at its `at`
  root.querySelectorAll<HTMLElement>('[data-timeline]').forEach((section) => {
    if (reduced()) return; // the whole timeline, all copy shown
    const auto = !wide(); // phones and tablets: the band fills once the timeline is in view; the copy is all shown
    if (!auto) section.dataset.live = '';
    const from = Number(section.dataset.from);
    const to = Number(section.dataset.to);
    const rows = Array.from(section.querySelectorAll<HTMLElement>('.tl__row'));
    const shows = Array.from(section.querySelectorAll<HTMLElement>('[data-at]'));
    const render = (pp: number) => {
      section.style.setProperty('--p', pp.toFixed(4));
      const now = from + pp * (to - from);
      rows.forEach((r) => {
        const y = Number(r.dataset.year);
        r.dataset.state = y <= now + 0.02 ? (y > now - 1 ? 'now' : 'past') : 'next';
      });
      if (auto) return;
      shows.forEach((el) => {
        if (pp >= Number(el.dataset.at ?? 0)) el.dataset.shown = '';
        else delete el.dataset.shown;
      });
    };
    if (auto) {
      render(0);
      // about half a second a year
      playOnView(section.querySelector('.tl__strip') ?? section, Math.max(1900, (to - from) * 420), render, { threshold: 0.4 });
      return;
    }
    const update = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      render(Math.min(1, Math.max(0, (p - 0.04) / 0.9)));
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

function initCalendars(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-calendar]').forEach((section) => {
    if (!wide() || reduced()) return; // the finished calendar, all copy shown
    section.dataset.live = '';
    const from = Number(section.dataset.from);
    const to = Number(section.dataset.to);
    const total = (to - from) * 12; // months from January of `from` to January of `to`
    const digits = Array.from(section.querySelectorAll<HTMLElement>('.cal__digit'));
    const months = Array.from(section.querySelectorAll<HTMLElement>('[data-month]'));
    const years = Array.from(section.querySelectorAll<HTMLElement>('[data-year]'));
    const fill = section.querySelector<HTMLElement>('[data-cal-fill]');
    const shows = Array.from(section.querySelectorAll<HTMLElement>('[data-at]'));
    let last = -1;
    const update = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      const pp = Math.min(1, Math.max(0, (p - 0.04) / 0.9));
      shows.forEach((el) => {
        if (pp >= Number(el.dataset.at ?? 0)) el.dataset.shown = '';
        else delete el.dataset.shown;
      });
      const m = Math.round(pp * total);
      if (m === last) return;
      last = m;
      const year = from + Math.floor(m / 12);
      const month = m % 12;
      String(year).split('').forEach((d, i) => {
        const el = digits[i];
        const inner = el?.firstElementChild as HTMLElement | null;
        if (inner && inner.textContent !== d) {
          inner.textContent = d;
          el.classList.remove('is-rolling');
          void el.offsetWidth;
          el.classList.add('is-rolling');
        }
      });
      months.forEach((el, i) => (el.dataset.state = i < month ? 'past' : i === month ? 'now' : 'next'));
      years.forEach((el) => {
        const y = Number(el.dataset.year);
        el.dataset.state = y < year ? 'past' : y === year ? 'now' : 'next';
      });
      if (fill) fill.style.setProperty('--f', String(m / total));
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
    update();
  });
}

// Rendered sequences in held slides (IsoSequence): the frame follows the scroll through the slide. Frames load in
// passes (every 8th, 4th, 2nd, then all), so the sequence plays roughly at once and sharpens as the rest arrive.
function initIsoSequences(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-isoseq]').forEach((box) => {
    const section = box.closest<HTMLElement>('[data-hold]');
    const count = Number(box.dataset.framesCount ?? 0);
    const canvas = box.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas || !count || reduced()) return; // the last frame, still
    const auto = !wide() || !section; // phones and tablets: plays through once it's in view and loaded
    let autoP = 0;
    const base = box.dataset.framesBase ?? '';
    const url = (i: number) => `${base}f${String(i + 1).padStart(3, '0')}.webp`;
    const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
    const ctx = canvas.getContext('2d');
    let shown = -1;
    const size = () => {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      shown = -1;
    };
    const want = () => {
      if (auto || !section) return Math.round(autoP * (count - 1));
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      // a short still at both ends, like the other held sections
      const pp = Math.min(1, Math.max(0, (p - 0.04) / 0.88));
      return Math.round(pp * (count - 1));
    };
    const draw = () => {
      const w = want();
      // the nearest loaded frame at or before the one wanted (or after it, early on)
      let i = w;
      while (i >= 0 && !frames[i]) i--;
      if (i < 0) {
        i = w;
        while (i < count && !frames[i]) i++;
      }
      if (i >= count || i === shown || !ctx) return;
      const img = frames[i]!;
      const s = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
      shown = i;
      box.dataset.ready = '';
    };
    const order: number[] = [];
    const seen = new Set<number>();
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < count; i += stride) if (!seen.has(i)) { seen.add(i); order.push(i); }
    }
    if (!seen.has(count - 1)) order.push(count - 1);
    let next = 0;
    let loaded = 0;
    // phones: about 4.5 s for the 90 frames, once every frame is in
    const player = auto
      ? playOnView(box, Math.max(1550, count * 38), (p) => {
          autoP = p;
          draw();
        }, { threshold: 0.5, ready: () => loaded >= count })
      : null;
    const loadOne = () => {
      if (next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[i] = img;
        loaded++;
        shown = -1;
        draw();
        player?.poke();
        loadOne();
      };
      img.onerror = () => {
        loaded++;
        player?.poke();
        loadOne();
      };
      img.src = url(i);
    };
    // start loading when the slide comes near
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        size();
        for (let k = 0; k < 6; k++) loadOne();
      }
    }, { rootMargin: '150% 0px' });
    io.observe(section ?? box);
    let queued = false;
    window.addEventListener('scroll', () => {
      if (auto || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        draw();
      });
    }, { passive: true });
    window.addEventListener('resize', () => {
      size();
      draw();
    });
  });
}

function initPaperStacks(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-paper-stack]').forEach((section) => {
    if (!wide() || reduced()) return; // the full stack, all copy shown
    section.dataset.live = '';
    const sheets = Array.from(section.querySelectorAll<SVGGElement>('[data-sheet]'));
    const valueEl = section.querySelector<HTMLElement>('[data-pstack-value]');
    const cap = section.querySelector<SVGGElement>('[data-pstack-cap]');
    const step = Number(cap?.dataset.step ?? 0);
    const value = Number(section.dataset.value);
    const shows = Array.from(section.querySelectorAll<HTMLElement>('[data-at]'));
    const fmt = new Intl.NumberFormat('en-US');
    let last = -1;
    const update = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      const pp = Math.min(1, Math.max(0, (p - 0.04) / 0.88));
      shows.forEach((el) => {
        if (pp >= Number(el.dataset.at ?? 0)) el.dataset.shown = '';
        else delete el.dataset.shown;
      });
      const n = Math.round(pp * sheets.length);
      if (n === last) return;
      last = n;
      sheets.forEach((g, i) => {
        g.dataset.on = i < n ? 'true' : 'false';
      });
      // the purple top rides on the highest sheet (or rests on the floor before the first)
      if (cap) cap.style.setProperty('--lift', String(Math.max(0, n - 1) * step));
      if (valueEl) valueEl.textContent = fmt.format(Math.round((value * n) / sheets.length));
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
    update();
  });
}

/**
 * Patent stacks. Desktop: the slide is held and the scroll drives the filing, so it runs backwards going up, like the
 * paper stack before it (Anton 2026-12-22). Phones: it plays once when in view. The figure counts the sheets as they
 * land; the CSS delays are the clock in both.
 */
function initPatents(root: HTMLElement): void {
  if (reduced() || !('IntersectionObserver' in window)) return;
  root.querySelectorAll<HTMLElement>('[data-patents]').forEach((el) => {
    const value = el.querySelector<HTMLElement>('[data-patents-value]');
    const fall = Number(el.dataset.fall ?? 0);
    const delays = Array.from(el.querySelectorAll<SVGGElement>('[data-delay]'), (g) => Number(g.dataset.delay));
    const lands = delays.map((d) => d + fall * 0.55).sort((a, b) => a - b);
    const count = (t: number) => {
      const n = lands.filter((at) => at <= t).length;
      if (value) value.textContent = String(n);
      return n;
    };
    el.dataset.live = '';
    count(-1);
    const section = el.closest<HTMLElement>('[data-hold]');
    if (section && wide()) {
      el.dataset.play = '';
      const anims = el.getAnimations({ subtree: true });
      anims.forEach((a) => a.pause());
      const total = Math.max(...delays) + fall;
      let last = -1;
      const update = () => {
        const span = section.offsetHeight - window.innerHeight;
        const p = span > 0 ? -section.getBoundingClientRect().top / span : 1;
        const t = Math.min(1, Math.max(0, (p - 0.03) / 0.9)) * total;
        if (t === last) return;
        last = t;
        anims.forEach((a) => {
          a.currentTime = t * 1000;
        });
        count(t);
      };
      let queued = false;
      window.addEventListener('scroll', () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          update();
        });
      }, { passive: true });
      window.addEventListener('resize', update);
      update();
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      el.dataset.play = '';
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = (now - t0) / 1000;
        if (count(t) < lands.length) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
  });
}

/**
 * Company history (HistoryTimeline): desktop, the held scroll pays the band out from the roll. Everything follows from
 * `pan`, the length of band laid out (frame units): the milestones' place, the roll's radius and turn, the year.
 * Phones: the band and its roll follow the scroll down the list. Both run back when scrolling up.
 */
function initHistory(root: HTMLElement): void {
  const section = root.querySelector<HTMLElement>('[data-history]');
  const list = section?.querySelector<HTMLElement>('[data-history-list]');
  if (!section || !list || reduced()) return;
  section.dataset.live = '';
  const items = Array.from(list.children) as HTMLElement[];
  const years = items.map((li) => Number(li.dataset.year));
  const reels = Array.from(section.querySelectorAll<HTMLElement>('.hist__reel'));
  const roll = section.querySelector<SVGElement>('.hist__roll');
  const spin = section.querySelector('[data-history-spin]');
  const circles = section.querySelectorAll('[data-history-clip], [data-history-edge]');
  const PITCH = 300; // between milestones
  const FIRST = 120; // the first milestone's x
  const CONTACT = 1170; // where the band leaves the roll
  const [R0, R1] = [172, 98]; // the roll's radius at the start and at the end
  const from = FIRST + PITCH / 2 - CONTACT; // pan with only the first milestone out
  const to = from + (items.length - 1) * PITCH;
  const state = (li: HTMLElement, value: string) => {
    if (li.dataset.state !== value) li.dataset.state = value;
  };
  const desktop = () => {
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = section.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, span > 0 ? (window.scrollY - top) / span : 1));
    // first step: from the first milestone to the fourth; every later step: four more
    const steps = Number(section.dataset.steps) - 1;
    const s = p * steps;
    const out = s <= 1 ? s * 3 : 3 + (s - 1) * 4;
    const pan = from + out * PITCH;
    section.style.setProperty('--pan', pan.toFixed(1));
    // the band's length and the roll's area shrink together; the turn follows from the radius at each point
    const area = (R0 ** 2 - R1 ** 2) / (to - from);
    const r = Math.sqrt(R0 ** 2 - area * (pan - from));
    section.style.setProperty('--r', r.toFixed(2));
    circles.forEach((c) => c.setAttribute('r', r.toFixed(2)));
    spin?.setAttribute('transform', `rotate(${(((2 * (R0 - r)) / area) * (180 / Math.PI)).toFixed(2)})`);
    items.forEach((li, i) => {
      const x = FIRST + i * PITCH - pan;
      state(li, x > CONTACT - 24 ? 'next' : x < FIRST - 60 ? 'past' : 'now');
    });
    // the year holds while its milestone settles, then rolls on to the next one's
    const at = Math.min(items.length - 1, Math.floor(out + 1e-6));
    const f = Math.min(1, Math.max(0, (out - at - 0.08) / 0.84));
    const eased = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
    const year = years[at]! + ((years[at + 1] ?? years[at]!) - years[at]!) * eased;
    // digits, right to left: a wheel moves only while the one to its right goes from 9 to 0
    let carry = year % 10;
    reels[3]?.style.setProperty('--d', carry.toFixed(3));
    for (let k = 2, unit = 10; k >= 0; k -= 1, unit *= 10) {
      carry = (Math.floor(year / unit) % 10) + Math.max(0, carry - 9);
      reels[k]?.style.setProperty('--d', carry.toFixed(3));
    }
  };
  const phone = () => {
    const box = list.getBoundingClientRect();
    // the band ends two thirds down the screen, and at the bottom of the list by the time the section ends
    const through = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)));
    const fill = Math.min(box.height, Math.max(0, window.innerHeight * (0.68 + 0.27 * through ** 3) - box.top));
    list.style.setProperty('--fill', `${fill.toFixed(1)}px`);
    roll?.style.setProperty('--roll-top', `${(list.offsetTop + fill).toFixed(1)}px`);
    spin?.setAttribute('transform', `rotate(${(fill * 2.2).toFixed(1)})`);
    circles.forEach((c) => c.setAttribute('r', '172'));
    items.forEach((li) => state(li, li.offsetTop + 8 <= fill ? 'now' : 'next'));
  };
  const update = () => (wide() ? desktop() : phone());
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
  initCalendars(root);
  initTimelines(root);
  initHistory(root);
  initPaperStacks(root);
  initPatents(root);
  initIsoSequences(root);
  initBuildHero(root);
}

/** A canvas that shows frames of a sequence (f001.webp …), drawing the nearest frame loaded so far. */
function frameCanvas(box: HTMLElement) {
  const count = Number(box.dataset.framesCount ?? 0);
  const base = box.dataset.framesBase ?? '';
  const canvas = box.querySelector<HTMLCanvasElement>('canvas');
  const ctx = canvas?.getContext('2d') ?? null;
  const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
  let shown = -1;
  let want = 0;
  const size = () => {
    if (!canvas) return;
    const r = box.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    shown = -1;
  };
  const draw = () => {
    let i = want;
    while (i >= 0 && !frames[i]) i--;
    if (i < 0) {
      i = want;
      while (i < count && !frames[i]) i++;
    }
    if (i >= count || i === shown || !ctx || !canvas) return;
    const img = frames[i]!;
    // the frames are square with room round the model; on a wide box they're drawn larger (data-zoom, up to it),
    // which only crops the faded margins (Anton 2026-12-22: the models a little larger)
    const zmax = Number(box.dataset.zoom ?? 1);
    const z = Math.min(zmax, Math.max(1, (canvas.width / canvas.height) * 0.75));
    const s = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight) * z;
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
    shown = i;
    box.dataset.ready = '';
  };
  return {
    count,
    url: (i: number) => `${base}f${String(i + 1).padStart(3, '0')}.webp`,
    set(i: number, img: HTMLImageElement) {
      frames[i] = img;
      shown = -1;
    },
    show(p: number) {
      want = Math.round(Math.min(1, Math.max(0, p)) * (count - 1));
      draw();
    },
    size,
    draw,
  };
}

function initBuildHero(root: HTMLElement): void {
  // the build carousel hero (BuildHero.astro): desktop, the scroll through the held hero builds the models one after
  // another; phones and tablets, it plays through once when it comes into view; reduced motion, the first model built
  root.querySelectorAll<HTMLElement>('[data-build-hero]').forEach((section) => {
    if (reduced()) return;
    const boxes = Array.from(section.querySelectorAll<HTMLElement>('[data-build-model]'));
    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-build-item]'));
    const seqs = boxes.map(frameCanvas);
    if (!seqs.length || seqs.some((q) => !q.count)) return;
    section.dataset.live = '';
    const N = seqs.length;
    const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    let lastP = -1;
    const render = (p: number) => {
      lastP = p;
      // one model per third of the scroll, each finished exactly at its Glide & Hold stop (data-steps = models + 1):
      // the next model comes in from the right as the last one leaves to the left, at the start of its own third
      const seg = clamp(p) * N;
      const k = Math.min(N - 1, Math.floor(seg));
      const t = seg - k;
      const swap = k > 0 && t < 0.15 ? ease(t / 0.15) : 1;
      boxes.forEach((b, i) => {
        let x = i < k ? -24 : 24;
        let o = 0;
        let f = i < k ? 1 : 0;
        if (i === k) {
          x = 24 * (1 - swap);
          o = swap;
          f = clamp((t - 0.12) / 0.85);
          seqs[i].show(f);
        } else if (i === k - 1 && swap < 1) {
          x = -24 * swap;
          o = 1 - swap;
          seqs[i].show(1);
        }
        b.style.setProperty('--x', x.toFixed(2));
        b.style.setProperty('--o', o.toFixed(3));
        b.toggleAttribute('data-on', i === k);
        items[i]?.toggleAttribute('data-on', i === k);
        items[i]?.style.setProperty('--fill', (i < k ? 1 : i === k ? f : 0).toFixed(3));
      });
      section.style.setProperty('--bp', clamp(p).toFixed(4));
    };
    // frames: every 8th of each model first (the first model ahead), then the gaps
    const order: [number, number][] = [];
    const seen = seqs.map(() => new Set<number>());
    for (const stride of [8, 4, 2, 1]) {
      seqs.forEach((q, m) => {
        for (let i = 0; i < q.count; i += stride) if (!seen[m].has(i)) { seen[m].add(i); order.push([m, i]); }
        if (!seen[m].has(q.count - 1)) { seen[m].add(q.count - 1); order.push([m, q.count - 1]); }
      });
    }
    let next = 0;
    let loaded = 0;
    const total = order.length;
    const auto = !wide();
    const player = auto
      ? playOnView(section.querySelector('.bhero__models') ?? section, N * 2600, render, { threshold: 0.6, linear: true, ready: () => loaded >= total })
      : null;
    const loadOne = () => {
      if (next >= order.length) return;
      const [m, i] = order[next++];
      const img = new Image();
      img.decoding = 'async';
      const done = () => {
        loaded++;
        player?.poke();
        loadOne();
      };
      img.onload = () => {
        seqs[m].set(i, img);
        if (lastP >= 0) render(lastP);
        done();
      };
      img.onerror = done;
      img.src = seqs[m].url(i);
    };
    seqs.forEach((q) => q.size());
    for (let c = 0; c < 6; c++) loadOne();
    window.addEventListener('resize', () => {
      seqs.forEach((q) => q.size());
      if (lastP >= 0) render(lastP);
    });
    if (auto) {
      render(0);
      return;
    }
    const update = () => {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const span = section.offsetHeight - window.innerHeight;
      const p = span > 0 ? (window.scrollY - top) / span : 1;
      render(clamp(p));
    };
    let queued = false;
    window.addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    }, { passive: true });
    update();
  });
}
