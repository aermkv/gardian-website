/**
 * Pages that exist in this build. Navigation built from content ids (footer, mega menu, homepage products
 * panel) looks links up here: a known id becomes a real link, anything else stays a preview link (a toast
 * explains the page is not connected yet). Add a line here as each new page is built.
 *
 * Keys are `${column id}/${link id}` from homepage.json's footer columns, which the mega menu shares.
 */
/** The latest homepage: every logo / home link outside the homepages goes here (Anton 2026-12-10: version D). */
export const HOME_HREF = '/homepage-d/';

export const ROUTES: Record<string, string> = {
  'products/ty-gard': '/products/ty-gard/',
  'products/shock-gard': '/products/shock-gard/',
  'products/ty-gard-tools': '/products/ty-gard/tools-accessories/',
  'resources/load-planner': '/resources/load-planner/',
  'resources/compliance': '/resources/compliance/',
  'resources/case-studies': '/resources/case-studies/',
  'contact/contact-us': '/contact/',
  'contact/submit-inquiry': '/contact/#inquiry',
};

/** Contact page (sitemap URL). The inquiry form is a section on it; /contact/inquiry/ forwards there. */
export const CONTACT_HREF = '/contact/';
export const INQUIRY_HREF = '/contact/#inquiry';

/** Case Studies page (sitemap URL): the list and one section per story, each with its own #id. */
export const CASE_STUDIES_HREF = '/resources/case-studies/';

/** Compliance page (sitemap URL); also the homepage accordion's Compliance "Learn more". */
export const COMPLIANCE_HREF = '/resources/compliance/';

/**
 * Version D (/homepage-d/, Anton 2026-12-09): the Sustainability page is clickable there only; the other homepage
 * versions keep it as a preview link. Pages pass these as `routes` to the footer and mega menu.
 */
export const VERSION_D_HOME = '/homepage-d/';
/** Version E (2026-12-24): D's pages under html[data-version='e']. While it is on, BaseLayout points the home links here. */
export const VERSION_E_HOME = '/homepage-e/';
/** Versions G and G-full (trial, 2026-12-29): E with a film in the hero, at /homepage-g/ and /homepage-g-full/. */
/** Version F, "alt-minimal" (trial, 2026-12-28): two standalone pages so far; everything else leads to the shared pages. */
export const VERSION_F_HOME = '/homepage-f/';
export const VERSION_F_TY_GARD = '/ty-gard-f/';
export const VERSION_D_ROUTES: Record<string, string> = {
  // the general page sits at the sitemap URL (Anton 2026-12-10); /sustainability/ forwards there
  'about/sustainability': '/about/sustainability/',
  'about/team': '/about/team/',
  // Anton 2026-12-23: the About us page (sitemap "Our Story") and the video library
  'about/our-story': '/about/story/',
  'resources/videos': '/resources/videos/',
  // Anton 2026-12-22: the two hubs, by cargo and by how it travels
  'securement/applications': '/applications/',
  'securement/modes-of-transportation': '/modes-of-transportation/',
  // Anton 2026-12-30: the third hub, by industry
  'securement/industries': '/industries/',
};

/** Sitemap URL of the general sustainability page. */
export const SUSTAINABILITY_HREF = '/about/sustainability/';

export function routeFor(columnId: string, linkId: string, extra?: Record<string, string>): string | undefined {
  return extra?.[`${columnId}/${linkId}`] ?? ROUTES[`${columnId}/${linkId}`];
}

/** Ty-Gard brand pages (tab row). A tab without `href` is not built yet and renders as a preview link. */
export const TY_GARD_TABS: { id: string; label: string; href?: string }[] = [
  // Anton 2026-12-14: an Overview tab opens the brand (the band unrolling with the scroll); Portfolio becomes Products
  { id: 'overview', label: 'Overview', href: '/products/ty-gard/' },
  { id: 'products', label: 'Products', href: '/products/ty-gard/products/' },
  { id: 'how-to-use', label: 'How to Use', href: '/products/ty-gard/how-to-use/' },
  { id: 'tools-accessories', label: 'Tools & Accessories', href: '/products/ty-gard/tools-accessories/' },
  { id: 'technology', label: 'Technology' },
  { id: 'load-planner', label: 'Load Planner', href: '/products/ty-gard/load-planner/' },
];

/** Shock-Gard brand pages (tab row, sitemap / handoff §6). Load Planner is the shared page, never duplicated. */
export const SHOCK_GARD_TABS: { id: string; label: string; href?: string }[] = [
  // Anton 2026-12-15, as Ty-Gard: an Overview tab opens the brand (the film + anatomy of a panel); Portfolio becomes Products
  { id: 'overview', label: 'Overview', href: '/products/shock-gard/' },
  { id: 'products', label: 'Products', href: '/products/shock-gard/products/' },
  { id: 'how-to-use', label: 'How to Use', href: '/products/shock-gard/how-to-use/' },
  { id: 'how-it-works', label: 'How It Works', href: '/products/shock-gard/how-it-works/' },
  { id: 'how-its-made', label: 'How It’s Made', href: '/products/shock-gard/how-its-made/' },
  { id: 'circular-economy', label: 'Circular Economy', href: '/products/shock-gard/circular-economy/' },
  { id: 'load-planner', label: 'Load Planner', href: '/resources/load-planner/' },
];
