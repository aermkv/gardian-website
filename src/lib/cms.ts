/**
 * Copy from the Gardian Website CMS (aermkv.github.io/gardian-cms), pulled into src/content/cms.json by
 * scripts/cms-pull.mjs before each build. `{{token}}` references (product names with their ®/™, taglines, …)
 * are resolved here, so a token edited once in the CMS changes everywhere.
 *
 * Pages keep their own copy files (homepage.json, lib/products/*.ts …) as the fallback: an item is only
 * replaced when it is mapped below and present in the CMS. Map more items as pages move to the CMS.
 */
import cmsData from '../content/cms.json';

type Item = { doc: string; section: string; item: string; text: string; href: string | null; hidden: boolean };
const data = cmsData as { generated_at: string; tokens: Record<string, string>; items: Item[] };
const byKey = new Map(data.items.map((i) => [`${i.doc}/${i.section}/${i.item}`, i]));

/** Replaces {{token}} references with their values; an unknown token is left visible so it gets noticed. */
export function resolveTokens(text: string): string {
  return text.replace(/\{\{([a-z0-9-]+)\}\}/g, (m, id: string) => data.tokens[id] ?? m);
}

/** CMS text for `doc/section/item`, tokens resolved; undefined when the CMS has no (non-empty) text for it. */
export function cmsText(key: string): string | undefined {
  const item = byKey.get(key);
  return item && item.text.trim() ? resolveTokens(item.text) : undefined;
}

/** Link target set in the CMS for `doc/section/item`, if any. */
export function cmsHref(key: string): string | undefined {
  return byKey.get(key)?.href ?? undefined;
}

type Setter<T> = (target: T, value: string) => void;

/** Applies every mapped CMS item that has text onto a deep copy of `base`. */
export function overlay<T>(base: T, map: Record<string, Setter<T>>): T {
  const copy = structuredClone(base);
  for (const [key, set] of Object.entries(map)) {
    const text = cmsText(key);
    if (text !== undefined) set(copy, text);
  }
  return copy;
}

export const CMS_VERSION = data.generated_at;

/**
 * Copy for one CMS page ("doc"). Usage, in a page or data file:
 *
 *   const T = copy('shock-gard-how-to-use');
 *   T('installation.caption', 'Installation instructions')            // text
 *   T('meta.description', '…', { hidden: true })                      // not seen on the page (meta, alt…)
 *   T.list('made.stages', 'Feeder · Flying Splice · Molding')         // " · "-separated list -> string[]
 *   T.href('training.cta', '/contact/inquiry/')                       // link target
 *
 * The second argument is the text as it stands in the code: it is used until the CMS has the item, and
 * scripts/cms-extract.mjs collects every call to add missing items to the CMS. Keys are "section.item";
 * keep the default a single-quoted one-line string so the script can read it.
 */
export type CopyOpts = { hidden?: boolean; label?: string };
export function copy(doc: string) {
  const key = (k: string) => `${doc}/${k.replace('.', '/')}`;
  const T = (k: string, fallback: string, _opts?: CopyOpts): string => cmsText(key(k)) ?? fallback;
  T.list = (k: string, fallback: string, _opts?: CopyOpts): string[] => T(k, fallback).split(/\s+·\s+/);
  T.href = (k: string, fallback: string): string => cmsHref(key(k)) ?? fallback;
  return T;
}
