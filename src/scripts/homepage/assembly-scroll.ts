/**
 * Scroll-scrubbed image sequence for the Ty-Gard® assembly section (components/homepage/AssemblyScroll.astro).
 *
 * - Progress = how far the pinned section has been scrolled (0 at its top, 1 when its end reaches the viewport end).
 * - Frames load in passes (every 8th, then every 4th, 2nd, all) so scrubbing works almost at once and sharpens in time.
 *   The nearest loaded frame is drawn while the exact one is still on its way.
 * - Drawn "cover" into a canvas at device resolution (capped at 2x); on portrait screens the frame is scaled so the
 *   truck stays in view rather than filling the height.
 * - prefers-reduced-motion: no scrubbing; the section shows the final frame and all four steps (.is-static).
 * - With an intro screen (data-intro-portion > 0), the first part of the scroll runs the intro instead
 *   (CSS variables --asm-k, --asm-k-a, --asm-k-b, --asm-show) and the sequence plays over the rest. While the
 *   section is still arriving, --asm-e-a / --asm-e-b bring the intro copy and heading in from below.
 * - The intro's "explore products" link ([data-asm-explore]) jumps to where the first step's animation completes.
 *   It asks scroll-steps.ts to make the move (event 'scrollsteps:goto', so it eases like any other step) and
 *   falls back to a smooth scroll where section stepping is off.
 * - With anchor frames (data-asm-anchors), the page never rests between two steps: see settleOnAnchors below.
 */
export function initAssemblyScroll(): void {
  document.querySelectorAll<HTMLElement>('[data-assembly]').forEach(setup);
}

function setup(root: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('is-static');
    return;
  }
  const canvas = root.querySelector<HTMLCanvasElement>('[data-asm-canvas]');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    root.classList.add('is-static');
    return;
  }
  const base = root.dataset.framesBase ?? '';
  const count = Number(root.dataset.framesCount ?? 0);
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-asm-step]'));
  const intro = Number(root.dataset.introPortion ?? 0);
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const ease = (f: number) => (f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2);
  const explore = root.querySelector<HTMLElement>('[data-asm-explore]');
  // Opening the page, the intro carries the site menu; once the copy has floated away it is marked away, which
  // hides it and tells pinned-nav.ts to show the pinned bar instead.
  const siteHeader = root.querySelector<HTMLElement>('[data-site-header]');
  const url = (i: number) => `${base}f${String(i + 1).padStart(3, '0')}.webp`;

  const frames: (HTMLImageElement | null)[] = new Array(count).fill(null);
  let current = -1;
  let wanted = 0;

  // ---- loading, in passes -----------------------------------------------------------------------------------------
  const order: number[] = [];
  const seen = new Set<number>();
  for (const stride of [8, 4, 2, 1]) {
    for (let i = 0; i < count; i += stride) if (!seen.has(i)) { seen.add(i); order.push(i); }
  }
  if (!seen.has(count - 1)) order.push(count - 1);
  let started = false;
  const load = () => {
    if (started) return;
    started = true;
    let next = 0;
    const PARALLEL = 6;
    const pump = () => {
      if (next >= order.length) return;
      const i = order[next++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[i] = img;
        if (!root.classList.contains('is-ready')) { root.classList.add('is-ready'); resize(); }
        if (current === -1 || Math.abs(i - wanted) < 1.5 || Math.abs(i - wanted) < Math.abs(current - wanted)) draw(wanted);
        pump();
      };
      img.onerror = () => pump();
      img.src = url(i);
    };
    for (let k = 0; k < PARALLEL; k++) pump();
  };
  // Start loading when the section is within two screens of the viewport.
  new IntersectionObserver((entries, obs) => {
    if (entries.some((e) => e.isIntersecting)) { load(); obs.disconnect(); }
  }, { rootMargin: '200% 0px' }).observe(root);

  // ---- drawing ------------------------------------------------------------------------------------------------------
  const nearestLoaded = (i: number): number => {
    for (let d = 0; d < count; d++) {
      if (frames[i - d]) return i - d;
      if (frames[i + d]) return i + d;
    }
    return -1;
  };
  // f is a fractional frame position. When both neighbouring frames are loaded they are cross-faded (added with
  // 'lighter', which on a cleared canvas is an exact blend of the two transparent frames), so the motion keeps
  // gliding as a step slows to rest instead of ticking from one of the 90 frames to the next.
  function draw(f: number): void {
    // within a few % of a whole frame, show that frame alone (no faint second image at rest)
    if (f - Math.floor(f) < 0.05) f = Math.floor(f);
    else if (Math.ceil(f) - f < 0.05) f = Math.ceil(f);
    const i = Math.floor(f), t = f - i;
    const a = frames[i], b = t > 0 ? frames[i + 1] : null;
    const blend = !!(a && b);
    const n = blend ? i : nearestLoaded(Math.round(f));
    if (n < 0) return;
    const img = frames[n]!;
    const cw = canvas!.width, ch = canvas!.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    // Frames are transparent, so the whole frame is fitted above the steps bar (no cropping) and
    // its edges fade out, so the floor grid never ends in a hard line.
    const landscape = cw >= ch;
    const boxTop = ch * (landscape ? 0.06 : 0.1), boxH = ch * (landscape ? 0.72 : 0.56);
    const s = landscape ? Math.min(cw / iw, boxH / ih) * 1.12 : (cw / iw) * 1.0;
    const w = iw * s, h = ih * s;
    const x = (cw - w) / 2, y = boxTop + (boxH - h) / 2;
    ctx!.globalCompositeOperation = 'source-over';
    ctx!.globalAlpha = 1;
    ctx!.clearRect(0, 0, cw, ch);
    if (blend) {
      ctx!.globalCompositeOperation = 'lighter';
      ctx!.globalAlpha = 1 - t;
      ctx!.drawImage(a!, x, y, w, h);
      ctx!.globalAlpha = t;
      ctx!.drawImage(b!, x, y, w, h);
      ctx!.globalAlpha = 1;
    } else {
      ctx!.drawImage(img, x, y, w, h);
    }
    ctx!.globalCompositeOperation = 'destination-in';
    for (const [x0, y0, x1, y1] of [[x, 0, x + w, 0], [0, y, 0, y + h]]) {
      const g = ctx!.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.12, 'rgba(0,0,0,1)');
      g.addColorStop(0.88, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx!.fillStyle = g; ctx!.fillRect(0, 0, cw, ch);
    }
    ctx!.globalCompositeOperation = 'source-over';
    current = blend ? f : n;
  }
  function resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas!.getBoundingClientRect();
    canvas!.width = Math.round(r.width * dpr);
    canvas!.height = Math.round(r.height * dpr);
    current = -1;
    draw(wanted);
  }
  new ResizeObserver(resize).observe(canvas);

  // ---- "explore products" ------------------------------------------------------------------------------------------
  explore?.addEventListener('click', (e) => {
    e.preventDefault();
    const first = steps[0];
    if (!first) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const span = root.offsetHeight - window.innerHeight;
    // the same resting point as scroll-steps.ts: a whole frame just inside the first step's end
    const last = Math.max(1, count - 1);
    const to = Math.min(1, Number(first.dataset.to));
    const q = to >= 1 ? 1 : Math.floor((to - 0.005) * last) / last;
    const y = Math.round(top + span * (intro + (1 - intro) * q));
    const ev = new CustomEvent('scrollsteps:goto', { detail: { y }, cancelable: true });
    if (window.dispatchEvent(ev)) window.scrollTo({ top: y, behavior: 'smooth' });
  });

  // ---- scroll -------------------------------------------------------------------------------------------------------
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = root.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    const raw = span > 0 ? Math.min(Math.max(-r.top / span, 0), 1) : 0;
    // With an intro screen, its share of the scroll runs the intro (k) and the rest plays the sequence (p).
    const k = intro > 0 ? clamp01(raw / intro) : 1;
    const p = intro > 0 ? clamp01((raw - intro) / (1 - intro)) : raw;
    if (intro > 0) {
      // Arriving: as the section rises into view (its top from the bottom of the screen to the top), the copy
      // and then the heading rise in from below, the mirror of how they leave.
      const e = clamp01(1 - r.top / window.innerHeight);
      const eA = ease(clamp01((e - 0.4) / 0.5)), kA = ease(clamp01(k / 0.55));
      // the link is only clickable (and reachable by Tab) while the copy is actually on screen
      if (explore) explore.style.visibility = eA - kA > 0.05 ? '' : 'hidden';
      if (siteHeader) {
        const away = kA > 0.5;
        if (siteHeader.hasAttribute('data-away') !== away) {
          siteHeader.toggleAttribute('data-away', away);
          siteHeader.toggleAttribute('inert', away);
        }
      }
      root.style.setProperty('--asm-e-a', eA.toFixed(4));
      root.style.setProperty('--asm-e-b', ease(clamp01((e - 0.5) / 0.5)).toFixed(4));
      root.style.setProperty('--asm-k', ease(k).toFixed(4));
      root.style.setProperty('--asm-k-a', kA.toFixed(4));
      root.style.setProperty('--asm-k-b', ease(clamp01((k - 0.1) / 0.55)).toFixed(4));
      root.style.setProperty('--asm-show', ease(clamp01((k - 0.45) / 0.55)).toFixed(4));
    }
    root.style.setProperty('--asm-p', p.toFixed(4));
    wanted = p * (count - 1);
    if (Math.abs(wanted - current) > 0.01) draw(wanted);
    for (const s of steps) {
      const on = p >= Number(s.dataset.from) && p < Number(s.dataset.to);
      s.classList.toggle('is-active', on);
    }
  };
  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  const anchors = (root.dataset.asmAnchors ?? '').split(',').filter(Boolean).map((n) => (Number(n) - 1) / (count - 1));
  if (anchors.length) {
    settleOnAnchors(root, anchors.map((q) => intro + (1 - intro) * q), () => {
      // Held between two steps (a finger on the screen, the scrollbar): one whole frame, never two blended ones.
      wanted = Math.round(wanted);
      draw(wanted);
    });
  }
}

/**
 * Where the page scrolls freely: once scrolling has stopped inside the pinned section, glide on to an anchor (a point
 * where a step is finished; the section's top, before the first step, is one too). It carries on in the direction of
 * the scroll, so a small gesture plays the rest of the step; a slip of a few percent past an anchor goes back to it.
 * Any new input takes over at once.
 */
function settleOnAnchors(root: HTMLElement, fractions: number[], onHold: () => void): void {
  const IDLE = 160, SLIP = 0.06;
  let timer = 0, anim = 0, dir = 0, last = window.scrollY, gliding = false, target = 0, touching = false, dragging = false;
  const wait = () => { clearTimeout(timer); timer = window.setTimeout(settle, IDLE); };
  const stop = () => { cancelAnimationFrame(anim); gliding = false; };

  // where one gesture moves one section (scroll-steps.ts), that rests on the same anchors and does the moving
  const stepped = () => !!root.closest('[data-scroll-steps]') && matchMedia('(pointer: fine) and (min-width: 1024px)').matches;

  function settle(): void {
    if (gliding || stepped()) return;
    const span = root.offsetHeight - window.innerHeight;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const y = window.scrollY;
    if (span <= 0 || y <= top || y >= top + span) return;
    if (touching || dragging) { onHold(); return; }
    const stops = [0, ...fractions].map((f) => Math.round(top + span * f));
    let i = 0;
    while (i < stops.length - 2 && stops[i + 1]! <= y) i++;
    const a = stops[i]!, b = stops[i + 1]!, t = (y - a) / (b - a);
    const to = dir > 0 ? (t < SLIP ? a : b) : dir < 0 ? (t > 1 - SLIP ? b : a) : t < 0.5 ? a : b;
    dir = 0;
    if (Math.abs(to - y) < 1.5) { onHold(); return; }
    glide(y, to);
  }

  function glide(from: number, to: number): void {
    gliding = true;
    target = to;
    const dur = Math.min(1200, 450 + (Math.abs(to - from) / window.innerHeight) * 550);
    const t0 = performance.now();
    const run = (now: number) => {
      const f = Math.min(1, Math.max(0, (now - t0) / dur));
      const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      window.scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
      if (f < 1) anim = requestAnimationFrame(run);
      else gliding = false;
    };
    anim = requestAnimationFrame(run);
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (!gliding && y !== last) dir = Math.sign(y - last);
    last = y;
    if (!gliding) wait();
  }, { passive: true });
  window.addEventListener('resize', wait);
  window.addEventListener('wheel', (e) => {
    // the tail of a trackpad swipe is small and runs the same way; anything else is a new gesture
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    if (gliding && dy) {
      const way = Math.sign(target - window.scrollY);
      if (Math.sign(dy) !== way || Math.abs(dy) > 30) { stop(); wait(); }
    }
  }, { passive: true });
  window.addEventListener('touchstart', () => { touching = true; stop(); wait(); }, { passive: true });
  const release = (e: TouchEvent) => { touching = e.touches.length > 0; wait(); };
  window.addEventListener('touchend', release, { passive: true });
  window.addEventListener('touchcancel', release, { passive: true });
  window.addEventListener('keydown', () => { if (gliding) { stop(); wait(); } });
  window.addEventListener('mousedown', (e) => {
    stop();
    dragging = e.clientX >= document.documentElement.clientWidth;
    wait();
  });
  // a scrollbar drag sends no mouseup of its own everywhere; the next move without a button ends it
  const dropped = (e: MouseEvent) => { if (dragging && !(e.buttons & 1)) { dragging = false; wait(); } };
  window.addEventListener('mouseup', dropped);
  window.addEventListener('mousemove', dropped);
}
