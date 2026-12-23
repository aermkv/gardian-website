import { getCollection, type CollectionEntry } from 'astro:content';
import { copy, overlay } from './cms';

export type Locale = CollectionEntry<'pages'>['data']['locale'];
export type HomepageContent = CollectionEntry<'homepage'>['data'];

async function getSingle<C extends 'pages' | 'messages' | 'homepage'>(
  collection: C,
  locale: Locale,
  stableId: string,
): Promise<CollectionEntry<C>['data']> {
  const entries = await getCollection(
    collection,
    ({ data }) => data.locale === locale && data.stableId === stableId,
  );
  if (entries.length !== 1) {
    throw new Error(`Expected one ${collection} entry for ${locale}/${stableId}, found ${entries.length}.`);
  }
  return entries[0]!.data as CollectionEntry<C>['data'];
}

export async function getPage(locale: Locale, stableId: string) {
  return getSingle('pages', locale, stableId);
}

export async function getText(locale: Locale, stableId: string): Promise<string> {
  const entry = await getSingle('messages', locale, stableId);
  if (UI_CMS[stableId]) return UI_CMS[stableId]();
  const m = MENU_IDS.indexOf(stableId);
  if (m >= 0) return menuLabels()[m] || entry.text;
  return entry.text;
}

/** Resolves several UI strings at once; every key must exist for the locale. */
export async function getTexts<K extends string>(locale: Locale, stableIds: readonly K[]): Promise<Record<K, string>> {
  const result = {} as Record<K, string>;
  for (const id of stableIds) {
    result[id] = await getText(locale, id);
  }
  return result;
}

type H = HomepageContent;
const byId = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id);

/** Homepage + shared header/footer/assistant copy that the CMS edits (doc/section/item -> field). */
const HOMEPAGE_CMS: Record<string, (h: H, v: string) => void> = {
  'homepage/meta/title': (h, v) => { h.title = v; },
  'homepage/meta/description': (h, v) => { h.description = v; },
  'homepage/hero/alt': (h, v) => { h.hero.image.alt = v; },
  'homepage/intro/text': (h, v) => { h.intro.text = v; },
  'homepage/intro/link': (h, v) => { h.intro.link.label = v; },
  'homepage/products/heading': (h, v) => { h.products.heading = v; },
  'homepage/products/ty-gard-desc': (h, v) => { const i = byId(h.products.items, 'ty-gard'); if (i) i.description = v; },
  'homepage/products/shock-gard-desc': (h, v) => { const i = byId(h.products.items, 'shock-gard'); if (i) i.description = v; },
  'homepage/products/shock-gard-alt': (h, v) => { const i = byId(h.products.items, 'shock-gard'); if (i?.scene) i.scene.image.alt = v; },
  'homepage/products/tech-hub-link': (h, v) => { h.products.link.label = v; },
  'homepage/assistant/text': (h, v) => { h.assistant.text = v; },
  'homepage/assistant/placeholder': (h, v) => { h.assistant.placeholder = v; },
  'homepage/categories/heading': (h, v) => { h.categoriesHeading = v; },
  'homepage/contact/heading': (h, v) => { h.contact.heading = v; },
  'homepage/case/label': (h, v) => { h.caseStudy.label = v; },
  'homepage/case/quote': (h, v) => { h.caseStudy.quoteMain = v; },
  'homepage/case/accent': (h, v) => { h.caseStudy.quoteAccent = v; },
  'homepage/info/sustainability': (h, v) => { const i = byId(h.info.items, 'sustainability'); if (i) i.text = v; },
  'homepage/info/compliance': (h, v) => { const i = byId(h.info.items, 'compliance'); if (i) i.text = v; },
  'homepage/info/link': (h, v) => { h.info.link.label = v; },
  'shared/footer/tagline': (h, v) => { h.footer.tagline = v; },
  'shared/footer/copyright': (h, v) => { h.footer.copyright = v; },
  'shared/chat/title': (h, v) => { h.chat.title = v; },
  'shared/chat/status': (h, v) => { h.chat.status = v; },
  'shared/chat/greeting': (h, v) => { h.chat.greeting = v; },
  'shared/chat/placeholder': (h, v) => { h.chat.placeholder = v; },
  'shared/chat/sample-user': (h, v) => { if (h.chat.sample) h.chat.sample.user = v; },
  'shared/chat/sample-answer': (h, v) => { if (h.chat.sample) h.chat.sample.answer = v; },
};

// Lists and labels the CMS holds as one item each ("A · B · C"), applied by position.
const HP = copy('homepage');
const SH = copy('shared');
function setLabels<T extends { label: string }>(list: T[], labels: string[]) {
  list.forEach((x, i) => { if (labels[i]) x.label = labels[i]; });
}
function applyLists(h: H) {
  setLabels(h.nav, SH.list('nav.items', 'Gardian Products · Securement Solutions · Resources · About · Contact', { label: 'Items' }));
  const cols: Record<string, [string, string, string]> = {
    products: ['Products', 'Ty-Gard® · Shock-Gard® · Ty-Gard® Tools & Accessories · Custom Manufacturing', 'Products'],
    securement: ['Securement', 'Applications · Industries · Modes of Transportation · Gardian AI Assistant', 'Securement'],
    resources: ['Resources', 'Tech Hub · Load Planner · Compliance · Case Studies · Downloads', 'Resources'],
    about: ['About', 'Our Story · News · Leadership · Careers · Sustainability', 'About'],
  };
  const colTitle: Record<string, string> = {
    products: SH('footer.products-title', 'Products', { label: 'Products column: title' }),
    securement: SH('footer.securement-title', 'Securement', { label: 'Securement column: title' }),
    resources: SH('footer.resources-title', 'Resources', { label: 'Resources column: title' }),
    about: SH('footer.about-title', 'About', { label: 'About column: title' }),
  };
  const colLinks: Record<string, string[]> = {
    products: SH.list('footer.products', 'Ty-Gard® · Shock-Gard® · Ty-Gard® Tools & Accessories · Custom Manufacturing', { label: 'Products column' }),
    securement: SH.list('footer.securement', 'Applications · Industries · Modes of Transportation · Gardian AI Assistant', { label: 'Securement column' }),
    resources: SH.list('footer.resources', 'Tech Hub · Load Planner · Compliance · Case Studies · Downloads', { label: 'Resources column' }),
    about: SH.list('footer.about', 'Our Story · News · Leadership · Careers · Sustainability', { label: 'About column' }),
  };
  void cols;
  for (const c of h.footer.columns) {
    if (colTitle[c.id]) c.title = colTitle[c.id];
    if (colLinks[c.id]) setLabels(c.links, colLinks[c.id]);
  }
  // added after the column's list was in the CMS (2026-12-23), so it has its own item
  const videos = h.footer.columns.find((c) => c.id === 'resources')?.links.find((x) => x.id === 'videos');
  if (videos) videos.label = SH('footer.videos', 'Videos', { label: 'Resources column: Videos' });
  h.footer.contact.title = SH('footer.contact-title', 'Contact', { label: 'Contact column: title' });
  setLabels(h.footer.contact.links, SH.list('footer.contact', 'Contact Us · Submit an Inquiry', { label: 'Contact column' }));
  setLabels(h.footer.legal, SH.list('footer.legal', 'Privacy policy · Terms of use', { label: 'Legal links' }));

  // Category cards: the full list; a card shows the first four and "+N" when there are more than five.
  const cat: Record<string, [string, string[]]> = {
    application: [HP('categories.application-title', 'Application', { label: 'Application: title' }), HP.list('categories.application', 'Drums · IBC Totes · FIBC Bags · Pulp & Paper · Palletized', { label: 'Application' })],
    industry: [HP('categories.industry-title', 'Industry', { label: 'Industry: title' }), HP.list('categories.industry', 'Food & Beverage · Chemicals · Automotive · Defense · Pharmaceuticals · Consumer Goods · Construction Materials · Agriculture · Pulp & Paper', { label: 'Industry' })],
    'mode-of-transportation': [HP('categories.mode-title', 'Mode of Transportation', { label: 'Mode of Transportation: title' }), HP.list('categories.mode', 'Over the Road · Ocean · Rail · Road & Ocean · Intermodal', { label: 'Mode of Transportation' })],
  };
  for (const c of h.categories) {
    const v = cat[c.id];
    if (!v) continue;
    c.title = v[0];
    c.items = v[1];
    c.tags = v[1].length > 5 ? [...v[1].slice(0, 4), `+${v[1].length - 4}`] : v[1];
  }

  // 3D viewer labels and layer toggles ("scene 1 layers — scene 2 layers").
  const [loading, hintPointer, hintTouch, reset, zoomIn, zoomOut, layersLabel] = HP.list('products.viewer', 'Loading 3D model… · Click & hold to rotate · Swipe to rotate · Re-center · Zoom in · Zoom out · Show or hide layers', { hidden: true, label: 'Viewer labels' });
  Object.assign(h.products.model, Object.fromEntries(Object.entries({ loading, hintPointer, hintTouch, reset, zoomIn, zoomOut, layersLabel }).filter(([, v]) => v)));
  const layerSets = HP('products.layers', 'Container walls · Ty-Patch® · Ty-Gard® · Cargo — Railcar walls · Shock-Gard® panel · Cargo', { label: 'Layer toggles' }).split(/\s+—\s+/);
  h.products.items.forEach((item, i) => { if (item.scene && layerSets[i]) setLabels(item.scene.layers, layerSets[i].split(/\s+·\s+/)); });
  const explore: Record<string, string> = {
    'ty-gard': HP('products.explore', 'Explore Ty-Gard®', { label: 'Explore link' }).replace(/\s*→\s*$/, ''),
    'shock-gard': HP('products.explore-shock-gard', 'Explore Shock-Gard®', { label: 'Explore link: Shock-Gard' }),
  };
  for (const item of h.products.items) if (explore[item.id]) (item as { hrefLabel?: string }).hrefLabel = explore[item.id];
  const names: Record<string, string> = {
    'ty-gard': HP('products.ty-gard-title', 'Ty-Gard®', { label: 'Ty-Gard: name' }),
    'shock-gard': HP('products.shock-gard-title', 'Shock-Gard®', { label: 'Shock-Gard: name' }),
  };
  for (const item of h.products.items) if (names[item.id]) item.title = names[item.id];

  // Assistant chat buttons and suggestions.
  const [submitLabel, minimizeLabel, expandLabel, menuLabel, newConversation, handoff] = SH.list('chat.controls', 'Send your message · Minimize the assistant · Open the assistant · More options · New conversation · Send this conversation to a specialist', { hidden: true, label: 'Controls' });
  Object.assign(h.chat, Object.fromEntries(Object.entries({ submitLabel, minimizeLabel, expandLabel, menuLabel, newConversation, handoff }).filter(([, v]) => v)));
  h.chat.suggestions = SH.list('chat.suggestions', 'Which Shock-Gard® panel? · Request a sample · Talk to a specialist', { label: 'Suggested replies' });
  h.chat.newReplyLabel = SH('chat.new-reply', 'new reply', { hidden: true, label: 'New reply badge' });
  h.chat.typingLabel = SH('chat.typing', 'Gardian AI Assistant is typing…', { hidden: true, label: 'Typing indicator' });
  return h;
}

export async function getHomepage(locale: Locale): Promise<HomepageContent> {
  return applyLists(overlay(await getSingle('homepage', locale, 'homepage'), HOMEPAGE_CMS));
}

/** Interface text (messages.json) the CMS edits, by message id. */
const UI_CMS: Record<string, () => string> = {
  'skip-to-content': () => SH('ui.skip', 'Skip to content', { hidden: true, label: 'Skip link' }),
  'home-link': () => SH('ui.home', 'Gardian — home', { hidden: true, label: 'Home link label' }),
  'preview-link-notice': () => SH('ui.preview', 'Preview only — this link is not connected to a page yet.', { label: 'Preview-link notice' }),
  'accordion-placeholder': () => SH('ui.accordion', 'Content for this item is not part of the prototype yet.', { label: 'Accordion placeholder' }),
  'assistant-demo-notice': () => SH('chat.demo', 'Interface preview: nothing was sent. The assistant is not connected in this prototype, so there is no answer — your message stays on this page only.', { label: 'Demo notice' }),
};
const MENU_IDS = ['menu-open', 'menu-close', 'site-menu', 'main-navigation', 'footer-navigation', 'legal-navigation'];
const menuLabels = () => SH.list('ui.menu', 'Open menu · Close menu · Site menu · Main navigation · Footer navigation · Legal', { hidden: true, label: 'Menu' });
