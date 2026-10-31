/**
 * Exclusive accordion (one open item): [data-accordion] > [data-accordion-item] with a
 * [data-accordion-toggle] button and a [data-accordion-panel]. State lives in aria-expanded,
 * data-open (drives the grid-row height transition) and hidden (applied once the collapse has ended).
 */
export function initAccordions(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-accordion]').forEach((group) => {
    const items = Array.from(group.querySelectorAll<HTMLElement>('[data-accordion-item]'));

    const setExpanded = (item: HTMLElement, expanded: boolean) => {
      const toggle = item.querySelector<HTMLButtonElement>('[data-accordion-toggle]');
      const panel = item.querySelector<HTMLElement>('[data-accordion-panel]');
      if (!toggle || !panel) return;
      if ((toggle.getAttribute('aria-expanded') === 'true') === expanded) return;
      toggle.setAttribute('aria-expanded', String(expanded));
      if (expanded) {
        panel.hidden = false;
        void panel.offsetHeight; // flush display change before starting the transition
        panel.dataset.open = 'true';
        return;
      }
      panel.dataset.open = 'false';
      const finish = (event: TransitionEvent) => {
        if (event.target !== panel) return;
        panel.removeEventListener('transitionend', finish);
        if (panel.dataset.open !== 'true') panel.hidden = true;
      };
      panel.addEventListener('transitionend', finish);
    };

    items.forEach((item) => {
      const toggle = item.querySelector<HTMLButtonElement>('[data-accordion-toggle]');
      toggle?.addEventListener('click', () => {
        const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
        items.forEach((other) => setExpanded(other, other === item ? willOpen : false));
      });
    });
  });
}
