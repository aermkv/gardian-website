/*
 * Pinned navigation (Anton, 2026-11-02). Two jobs, both scroll-driven:
 *   1. Show the pinned bar ([data-pinned-nav]) once the hero's static header ([data-site-header]) has
 *      scrolled out of view, and hide it again when the header comes back. An IntersectionObserver on
 *      the static header is enough — no scroll maths for the toggle.
 *   2. Theme the bar to the section currently under it. Sections that need the dark treatment carry
 *      [data-nav-theme="dark"]; when the bar's baseline sits inside one of them the bar flips to
 *      data-theme="dark" (light text + light rules + dark translucent fill), otherwise light.
 *
 * This runs regardless of prefers-reduced-motion — it's navigation, not decoration. The CSS transitions
 * it triggers are what reduced-motion neutralises (via base.css), so those users just get instant swaps.
 * `inert` is toggled with visibility so the duplicated nav stays out of the tab order / a11y tree while hidden.
 */
export function initPinnedNav(root: HTMLElement): void {
  const bar = root.querySelector<HTMLElement>('[data-pinned-nav]');
  const staticHeader = root.querySelector<HTMLElement>('[data-site-header]');
  if (!bar) return;

  // 1. Show/hide off the static header's visibility (fall back to shown if there is no static header).
  if (staticHeader) {
    // The static header can also leave without scrolling out of view: opening the page on the pinned assembly
    // intro, it fades away with the intro copy and is marked data-away (assembly-scroll.ts).
    let inView = true;
    const update = (): void => {
      const show = !inView || staticHeader.hasAttribute('data-away');
      bar.toggleAttribute('data-shown', show);
      if (show) bar.removeAttribute('inert');
      else bar.setAttribute('inert', '');
    };
    const showObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold: 0 },
    );
    showObserver.observe(staticHeader);
    new MutationObserver(update).observe(staticHeader, { attributes: true, attributeFilter: ['data-away'] });
  } else {
    bar.setAttribute('data-shown', '');
    bar.removeAttribute('inert');
  }

  // 2. Theme the bar to the section under its baseline.
  const darkSections = Array.from(root.querySelectorAll<HTMLElement>('[data-nav-theme="dark"]'));
  if (darkSections.length > 0) {
    const applyTheme = (): void => {
      // The detection line sits just inside the bar's lower edge.
      const line = (bar.offsetHeight || 64) - 1;
      const dark = darkSections.some((section) => {
        // data-nav-theme-wide: dark on desktop only (the Load Planner band is light on phones)
        if (section.hasAttribute('data-nav-theme-wide') && window.innerWidth < 1024) return false;
        const rect = section.getBoundingClientRect();
        return rect.top <= line && rect.bottom > line;
      });
      const next = dark ? 'dark' : 'light';
      if (bar.dataset.theme !== next) bar.dataset.theme = next;
    };

    let frame = 0;
    const schedule = (): void => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        applyTheme();
      });
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    applyTheme();
  }
}
