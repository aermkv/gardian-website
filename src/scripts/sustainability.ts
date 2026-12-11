/**
 * Sustainability page: the linear → circular economy sequence (components/sustainability/EconomySequence.astro).
 *
 * Both sections are pinned; scroll progress p through the pinned part drives them. On desktop with a fine pointer
 * the page steps (homepage/scroll-steps.ts, data-scroll-stops), so one gesture plays one step; a scrollbar or
 * touch scroll plays the same thing continuously.
 *
 * Linear (n cards): the first card is in front on arrival; card m (m ≥ 1) slides in while p goes from (m-1)/n to
 * m/n, and every earlier card is pushed back by the cards after it (--s). The last share (p from (n-1)/n to 1)
 * is the one-gesture rest on the finished stack.
 *
 * Circular (4 stages): p 0 → 3/4 turns the loop a quarter per step, bringing each stage to the top and lighting it;
 * the last share (3/4 → 1, one gesture, which steps straight on to the next section) starts the loop revolving on
 * its own clock while the graphic shrinks and fades away with the scroll.
 * The stages sit on a squashed ellipse and scale with depth, so the lit top stage is the largest.
 *
 * Phones run the same steps (layout under the text). Reduced motion: no turning or sliding.
 */
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeInOutSine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function pinnedProgress(section: HTMLElement): number {
  const rect = section.getBoundingClientRect();
  const travel = Math.max(rect.height - window.innerHeight, 1);
  return clamp(-rect.top / travel);
}

export function initEconomySequence(): void {
  const desktop = window.matchMedia('(min-width: 1024px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animated = () => !reduced.matches;
  const updates: (() => void)[] = [];

  const lin = document.querySelector<HTMLElement>('[data-lin]');
  if (lin) {
    const cards = [...lin.querySelectorAll<HTMLElement>('[data-lin-step]')];
    const n = cards.length;
    updates.push(() => {
      const p = animated() ? pinnedProgress(lin) : 1;
      // how far each card has come in (the first is always in)
      const k = cards.map((_, m) => (m === 0 ? 1 : easeInOut(clamp((p - (m - 1) / n) * n))));
      cards.forEach((card, m) => {
        const pushed = animated() ? k.slice(m + 1).reduce((sum, v) => sum + v, 0) : 0;
        card.style.setProperty('--k', k[m]!.toFixed(4));
        card.style.setProperty('--s', pushed.toFixed(4));
      });
    });
  }

  const loop = document.querySelector<HTMLElement>('[data-loop]');
  if (loop) {
    const graphic = loop.querySelector<HTMLElement>('[data-loop-graphic]')!;
    const ring = loop.querySelector<SVGEllipseElement>('[data-loop-ring]');
    const slots = [...loop.querySelectorAll<HTMLElement>('[data-loop-slot]')];
    const stages = [...loop.querySelectorAll<HTMLElement>('[data-loop-step]')];
    const count = stages.length;
    const quarter = 360 / count;
    const steps = count - 1;
    // The exit: the last gesture starts the loop revolving on its own clock (the opening of a slow 3.6 s, eased
    // full turn), while the scroll shrinks and fades the graphic and carries the page on to the next section, so
    // the turn never has to finish (~1.5 s in all).
    const SPIN_MS = 3600;
    const SPIN_TURN = 360 + quarter;
    const SPIN_PART = 0.5; // the share of that turn's curve that plays before the loop is gone
    let spin = 0; // 0 → 1 through that share
    let spinning = false;
    let spinClock = 0;
    let exit = 0; // 0 → 1 over the last share of the scroll
    const ringOn = () => desktop.matches || !reduced.matches;

    const tick = (now: number) => {
      const dt = spinClock ? now - spinClock : 16;
      spinClock = now;
      spin = Math.min(1, spin + dt / (SPIN_MS * SPIN_PART));
      draw();
      if (spinning && spin < 1) requestAnimationFrame(tick);
      else {
        spinning = false;
        spinClock = 0;
      }
    };

    const draw = () => {
      const p = animated() ? pinnedProgress(loop) : 0;
      // steps 1..3: a quarter turn each, eased, with the scroll
      const stepped = Math.min(p * count, steps);
      const whole = Math.floor(stepped);
      let turn = (whole + easeInOut(stepped - whole)) * quarter + easeInOutSine(spin * SPIN_PART) * SPIN_TURN;
      // The entrance mirrors the exit played backwards: while the section scrolls up into view the loop grows,
      // fades in and turns the last stretch into place, landing on the first stage.
      const enter = animated() ? clamp(loop.getBoundingClientRect().top / window.innerHeight) : 0;
      turn -= easeInOutSine(enter * SPIN_PART) * SPIN_TURN;

      if (!ringOn()) {
        slots.forEach((slot) => slot.removeAttribute('style'));
      } else {
        // The ring in perspective: a circle tilted towards the viewer at the top (front = largest, back = smallest),
        // turned a little off the horizontal so it reads as an object in space rather than a flat ellipse.
        const phone = !desktop.matches;
        const w = graphic.clientWidth;
        const h = graphic.clientHeight;
        const radius = phone ? w * 0.56 : w * (250 / 440);
        const squash = 0.5; // how far the ring is tipped back (1 = facing us, 0 = edge-on)
        const near = 0.42; // perspective strength
        const twist = (-11 * Math.PI) / 180; // turned off the horizontal
        // on phones, keep the front (lit) stage centred under the text; the rest of the ring runs off the sides
        let shiftX = 0;
        const project = (deg: number) => {
          const a = (deg * Math.PI) / 180;
          const z = Math.cos(a); // 1 front/top → -1 back/bottom
          const f = 1 / (1 - near * z * 0.5); // perspective scale: front ~1.27, sides 1, back ~0.83
          const px = Math.sin(a) * radius * f;
          const py = -Math.cos(a) * radius * squash * f;
          return {
            x: px * Math.cos(twist) - py * Math.sin(twist) - shiftX,
            y: px * Math.sin(twist) + py * Math.cos(twist) + radius * squash * 0.12,
            f,
            depth: (z + 1) / 2,
          };
        };
        if (phone) shiftX = project(0).x;
        slots.forEach((slot) => {
          const pt = project(Number(slot.dataset.angle) - turn);
          // perspective size, plus a lift for the stage at the very front so the lit one clearly leads
          const lift = 1 + (phone ? 0.28 : 0.12) * pt.depth ** 6;
          slot.style.setProperty('--x', `${pt.x.toFixed(1)}px`);
          slot.style.setProperty('--y', `${pt.y.toFixed(1)}px`);
          slot.style.setProperty('--d', (pt.f * 0.92 * lift).toFixed(3));
          slot.style.setProperty('--o', (0.5 + 0.5 * pt.depth).toFixed(3));
          slot.style.setProperty('--z', String(Math.round(pt.depth * 100)));
        });
        if (ring) {
          const pts: string[] = [];
          for (let i = 0; i <= 96; i++) {
            const pt = project((i / 96) * 360 - turn);
            pts.push(`${(w / 2 + pt.x).toFixed(1)},${(h / 2 + pt.y).toFixed(1)}`);
          }
          ring.setAttribute('d', `M${pts.join('L')}Z`);
          // the path starts at the turned "0°" point, so the dashes already travel with the turn
        }
      }
      // shrink and fade away as the page moves on
      const away = Math.max(exit, enter);
      const out = away * away;
      graphic.style.opacity = away > 0 ? (1 - out).toFixed(3) : '';
      graphic.style.scale = away > 0 ? (1 - 0.45 * out).toFixed(3) : '';
      // the stage at the top is lit; none once the exit spin is under way
      const atTop = spin > 0.01 || enter > 0.01 ? -1 : ((Math.round(turn / quarter) % count) + count) % count;
      stages.forEach((stage, i) => (stage.dataset.active = String(i === atTop)));
    };

    updates.push(() => {
      const p = animated() ? pinnedProgress(loop) : 0;
      // The last share of the scroll is the exit. Going down it starts the spin (once); going back up winds the
      // spin back with the scroll, so the loop comes back on "Reuse".
      const prev = exit;
      exit = clamp((p - steps / count) * count);
      if (exit < prev) spin = Math.min(spin, exit);
      if (exit > 0.02 && exit >= prev && !spinning && spin < 1) {
        spinning = true;
        spinClock = 0;
        requestAnimationFrame(tick);
      }
      if (exit === 0) spin = 0;
      draw();
    });
  }

  let frame = 0;
  const run = () => {
    frame = 0;
    updates.forEach((update) => update());
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(run);
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  desktop.addEventListener('change', request);
  reduced.addEventListener('change', request);
  run();
}

/**
 * Why rail (components/sustainability/RailImpact.astro): the first column's bar fills while the section scrolls into
 * view; across the pinned scroll each next column fills in turn (one gesture each with section stepping). The column
 * whose bar is filling or last filled is the active one: its figure is the big one at the top.
 * Reduced motion: all bars full, nothing pinned.
 */
export function initRailImpact(): void {
  const section = document.querySelector<HTMLElement>('[data-why]');
  if (!section) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cols = [...section.querySelectorAll<HTMLElement>('[data-why-col]')];
  const bigs = [...section.querySelectorAll<HTMLElement>('[data-why-big]')];
  const steps = Math.max(cols.length - 1, 1);

  const update = () => {
    let fills: number[];
    if (reduced.matches) {
      fills = cols.map(() => 1);
    } else {
      const enter = clamp(section.getBoundingClientRect().top / window.innerHeight);
      const p = pinnedProgress(section);
      fills = cols.map((_, i) => easeInOut(i === 0 ? 1 - enter : clamp(p * steps - (i - 1))));
    }
    let active = 0;
    fills.forEach((f, i) => {
      if (f > 0.35) active = i;
    });
    cols.forEach((col, i) => {
      col.style.setProperty('--f', fills[i]!.toFixed(4));
      col.dataset.active = String(i === active);
    });
    bigs.forEach((big, i) => (big.dataset.active = String(i === active)));
    section.style.setProperty('--active', String(active));
  };

  let frame = 0;
  const request = () => {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  reduced.addEventListener('change', request);
  update();
}
