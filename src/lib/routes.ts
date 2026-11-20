/**
 * Pages that exist in this build. Navigation built from content ids (footer, mega menu, homepage products
 * panel) looks links up here: a known id becomes a real link, anything else stays a preview link (a toast
 * explains the page is not connected yet). Add a line here as each new page is built.
 *
 * Keys are `${column id}/${link id}` from homepage.json's footer columns, which the mega menu shares.
 */
export const HOME_HREF = '/homepage-c/';

export const ROUTES: Record<string, string> = {
  'products/ty-gard': '/products/ty-gard/',
  'resources/load-planner': '/resources/load-planner/',
};

export function routeFor(columnId: string, linkId: string): string | undefined {
  return ROUTES[`${columnId}/${linkId}`];
}

/** Ty-Gard brand pages (tab row). A tab without `href` is not built yet and renders as a preview link. */
export const TY_GARD_TABS: { id: string; label: string; href?: string }[] = [
  { id: 'portfolio', label: 'Portfolio', href: '/products/ty-gard/' },
  { id: 'how-to-use', label: 'How to Use', href: '/products/ty-gard/how-to-use/' },
  { id: 'tools-accessories', label: 'Tools & Accessories' },
  { id: 'technology', label: 'Technology' },
  { id: 'load-planner', label: 'Load Planner', href: '/products/ty-gard/load-planner/' },
];
