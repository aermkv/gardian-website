import { getCollection, type CollectionEntry } from 'astro:content';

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

export async function getHomepage(locale: Locale): Promise<HomepageContent> {
  return getSingle('homepage', locale, 'homepage');
}
