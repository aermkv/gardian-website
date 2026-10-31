/** UI string ids (messages collection) that the homepage components need. */
export const homepageUiKeys = [
  'skip-to-content',
  'home-link',
  'menu-open',
  'menu-close',
  'main-navigation',
  'site-menu',
  'preview-link-notice',
  'assistant-demo-notice',
  'assistant-empty-notice',
  'assistant-selected-label',
  'assistant-none-selected',
  'accordion-placeholder',
  'category-select',
  'footer-navigation',
  'legal-navigation',
] as const;

export type HomepageUiKey = (typeof homepageUiKeys)[number];
