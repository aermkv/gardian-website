import { getCollection, type CollectionEntry } from 'astro:content';
import { overlay } from './cms';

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
  'homepage/hero/heading': (h, v) => { h.hero.heading = v; },
  'homepage/hero/alt': (h, v) => { h.hero.image.alt = v; },
  'homepage/intro/text': (h, v) => { h.intro.text = v; },
  'homepage/intro/link': (h, v) => { h.intro.link.label = v; },
  'homepage/products/heading': (h, v) => { h.products.heading = v; },
  'homepage/products/ty-gard-desc': (h, v) => { const i = byId(h.products.items, 'ty-gard'); if (i) i.description = v; },
  'homepage/products/ty-gard-alt': (h, v) => { const i = byId(h.products.items, 'ty-gard'); if (i?.scene) i.scene.image.alt = v; },
  'homepage/products/shock-gard-desc': (h, v) => { const i = byId(h.products.items, 'shock-gard'); if (i) i.description = v; },
  'homepage/products/shock-gard-alt': (h, v) => { const i = byId(h.products.items, 'shock-gard'); if (i?.scene) i.scene.image.alt = v; },
  'homepage/products/tech-hub-link': (h, v) => { h.products.link.label = v; },
  'homepage/assistant/text': (h, v) => { h.assistant.text = v; },
  'homepage/assistant/placeholder': (h, v) => { h.assistant.placeholder = v; },
  'homepage/categories/heading': (h, v) => { h.categoriesHeading = v; },
  'homepage/contact/heading': (h, v) => { h.contact.heading = v; },
  'homepage/contact/lp-link': (h, v) => { const l = byId(h.contact.links, 'load-planner'); if (l) l.label = v; },
  'homepage/contact/info-link': (h, v) => { const l = byId(h.contact.links, 'contact-information'); if (l) l.label = v; },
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

export async function getHomepage(locale: Locale): Promise<HomepageContent> {
  return overlay(await getSingle('homepage', locale, 'homepage'), HOMEPAGE_CMS);
}
