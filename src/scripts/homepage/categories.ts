/**
 * Category tiles (Application / Industry / Mode of Transportation) are local toggles.
 * Selection is purely visual demo state: it is never stored or sent anywhere.
 */
export const CATEGORY_EVENT = 'gardian:categories-changed';

export interface CategorySelection {
  titles: string[];
}

export function initCategories(root: ParentNode): void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-category]'));
  if (buttons.length === 0) return;

  const announce = () => {
    const titles = buttons
      .filter((button) => button.getAttribute('aria-pressed') === 'true')
      .map((button) => button.dataset.categoryTitle ?? '');
    document.dispatchEvent(new CustomEvent<CategorySelection>(CATEGORY_EVENT, { detail: { titles } }));
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') === 'true';
      button.setAttribute('aria-pressed', String(!pressed));
      announce();
    });
  });
}
