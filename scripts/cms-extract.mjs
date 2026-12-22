// Collects every piece of copy the site reads through copy()/T() (src/lib/cms.ts) and writes:
//   scripts/cms-registry.json   every item: doc, section, item, default text (product names as {{tokens}}),
//                               hidden / link flags and labels for the CMS
//   supabase/sync.sql           SQL that adds missing pages and items to the CMS without touching edited text,
//                               and marks which items are on the site (only with --sql)
//
//   node scripts/cms-extract.mjs          check: lists items the CMS copy file doesn't have yet
//   node scripts/cms-extract.mjs --sql    also writes the SQL to paste into Supabase
//
// Page titles and section names for the CMS come from scripts/cms-docs.json.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const docsCfg = JSON.parse(readFileSync(join(root, 'scripts/cms-docs.json'), 'utf8'));
const cms = JSON.parse(readFileSync(join(root, 'src/content/cms.json'), 'utf8'));

// ---- 1. find the calls -------------------------------------------------------------------------------
function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(astro|ts)$/.test(n) && !p.endsWith('lib/cms.ts')) out.push(p);
  }
  return out;
}
const titleCase = (s) => s.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const unescape = (s) => s.replace(/\\'/g, "'").replace(/\\\\/g, '\\');
const items = new Map();
const problems = [];

for (const file of walk(join(root, 'src'))) {
  const src = readFileSync(file, 'utf8');
  const vars = new Map([...src.matchAll(/const\s+(\w+)\s*=\s*copy\('([a-z0-9-]+)'\)/g)].map((m) => [m[1], m[2]]));
  for (const [v, doc] of vars) {
    const re = new RegExp(
      `\\b${v}(?:\\.(list|href))?\\(\\s*'([a-z0-9-]+)\\.([a-z0-9-]+)'\\s*,\\s*'((?:[^'\\\\]|\\\\.)*)'\\s*(?:,\\s*\\{([^}]*)\\})?`,
      'g',
    );
    for (const m of src.matchAll(re)) {
      const [, kind, section, item, raw, opts = ''] = m;
      const k = `${doc}/${section}/${item}`;
      const prev = items.get(k) ?? { doc, section, item, order: items.size, files: new Set() };
      prev.files.add(relative(root, file));
      if (kind === 'href') prev.href = unescape(raw);
      else {
        const text = unescape(raw);
        if (prev.text !== undefined && prev.text !== text) problems.push(`${k}: two different defaults ("${prev.text}" / "${text}")`);
        prev.text = text;
        if (/hidden:\s*true/.test(opts)) prev.hidden = true;
        const lab = opts.match(/label:\s*'([^']*)'/);
        if (lab) prev.label = lab[1];
      }
      items.set(k, prev);
    }
    // calls the regex couldn't read (default not a plain string): report them so they get fixed
    const loose = new RegExp(`\\b${v}(?:\\.(?:list|href))?\\(\\s*'([a-z0-9-]+\\.[a-z0-9-]+)'\\s*,\\s*[^'\\s]`, 'g');
    for (const m of src.matchAll(loose)) problems.push(`${relative(root, file)}: ${v}('${m[1]}', …) has a default that isn't a plain string`);
  }
}

// Items wired by an explicit map instead of T() (the homepage overlay in src/lib/content.ts) count as on the site.
const mapped = new Set([...readFileSync(join(root, 'src/lib/content.ts'), 'utf8').matchAll(/'([a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+)':\s*\(/g)].map((m) => m[1]));

// ---- 2. product names -> {{tokens}}, as the CMS does on save ------------------------------------------
const TOKEN_KINDS = new Set(['brand', 'product', 'tool']);
const tokenKinds = docsCfg.tokenKinds ?? {};
const tokens = Object.entries(cms.tokens)
  .filter(([id]) => TOKEN_KINDS.has(tokenKinds[id] ?? 'product') && !(docsCfg.noAutoToken ?? []).includes(id))
  .sort((a, b) => b[1].length - a[1].length);
function tokenize(text) {
  let out = text;
  for (const [id, value] of tokens) {
    if (!value || value.length < 4) continue;
    out = out.split(/(\{\{[a-z0-9-]+\}\})/).map((s) => (s.startsWith('{{') ? s : s.split(value).join(`{{${id}}}`))).join('');
  }
  return out;
}

const registry = [...items.values()].map((it) => {
  const d = docsCfg.docs[it.doc];
  if (!d) problems.push(`doc "${it.doc}" is missing from scripts/cms-docs.json`);
  return {
    doc: it.doc,
    section: it.section,
    section_label: d?.sections?.[it.section] ?? titleCase(it.section),
    item: it.item,
    label: it.label ?? titleCase(it.item),
    text: tokenize(it.text ?? ''),
    hidden: !!it.hidden,
    is_link: it.href !== undefined,
    href: it.href ?? null,
    sort: (Object.keys(d?.sections ?? {}).indexOf(it.section) + 1 || 50) * 100 + (it.order % 100),
    files: [...it.files],
  };
});
writeFileSync(join(root, 'scripts/cms-registry.json'), JSON.stringify(registry, null, 1) + '\n');

// ---- 3. report -----------------------------------------------------------------------------------------
const have = new Set(cms.items.map((i) => `${i.doc}/${i.section}/${i.item}`));
const missing = registry.filter((r) => !have.has(`${r.doc}/${r.section}/${r.item}`));
const used = new Set([...registry.map((r) => `${r.doc}/${r.section}/${r.item}`), ...mapped]);
const unused = cms.items.filter((i) => !used.has(`${i.doc}/${i.section}/${i.item}`));
console.log(`${registry.length} copy items in the code, ${missing.length} not in the CMS yet, ${unused.length} CMS items not used on the site`);
for (const p of problems) console.log('  ! ' + p);

// ---- 4. SQL --------------------------------------------------------------------------------------------
if (process.argv.includes('--sql')) {
  const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
  const sql = [
    '-- Generated by scripts/cms-extract.mjs: adds copy that is on the site but not yet in the CMS.',
    '-- Text already in the CMS is never overwritten. Safe to run again.',
    "select set_config('cms.actor', 'claude:sync', false);",
    'alter table cms.copy_items add column if not exists on_site boolean not null default true;',
    '',
    'insert into cms.copy_docs (id, page_id, sort, title, note) values',
    '  ' + Object.entries(docsCfg.docs).map(([id, d]) => `(${q(id)},${q(d.page)},${d.sort},${q(d.title)},${q(d.note ?? null)})`).join(',\n  '),
    'on conflict (id) do update set page_id = excluded.page_id, sort = excluded.sort, title = excluded.title, note = excluded.note;',
    '',
    ...(docsCfg.moves ?? []).map((m) => `update cms.copy_items set doc = ${q(m.to.doc)}, section = ${q(m.to.section)}${m.to.section_label ? `, section_label = ${q(m.to.section_label)}` : ''} where doc = ${q(m.from.doc)} and section = ${q(m.from.section)}${m.from.items ? ` and item in (${m.from.items.map(q).join(', ')})` : ''} and not exists (select 1 from cms.copy_items t where t.doc = ${q(m.to.doc)} and t.section = ${q(m.to.section)} and t.item = cms.copy_items.item);`),
    ...(docsCfg.retireDocs ?? []).map((id) => `delete from cms.copy_docs d where d.id = ${q(id)} and not exists (select 1 from cms.copy_items i where i.doc = d.id);`),
    '',
    '-- Items whose CMS text no longer matched the site (only where nobody has edited them since)',
    ...(docsCfg.fixes ?? []).map((f) => { const [d, sec, it] = f.key.split('/'); return `update cms.copy_items set text = ${q(f.to)} where doc = ${q(d)} and section = ${q(sec)} and item = ${q(it)} and text = ${q(f.from)};  -- ${f.why}`; }),
    '',
    'insert into cms.copy_items (doc, page_id, section, section_label, item, label, text, hidden, is_link, href, sort) values',
    '  ' + registry.map((r) => `(${q(r.doc)},${q(docsCfg.docs[r.doc]?.page ?? null)},${q(r.section)},${q(r.section_label)},${q(r.item)},${q(r.label)},${q(r.text)},${r.hidden},${r.is_link},${q(r.href)},${r.sort})`).join(',\n  '),
    'on conflict (doc, section, item) do update set',
    '  page_id = excluded.page_id, sort = excluded.sort, hidden = cms.copy_items.hidden or excluded.hidden,',
    '  is_link = cms.copy_items.is_link or excluded.is_link, href = coalesce(cms.copy_items.href, excluded.href);',
    '',
    '-- Sitemap rows open their own CMS page',
    ...Object.entries(docsCfg.docs).filter(([id]) => id !== 'shared').map(([id, d]) => `update cms.pages set copy_doc = ${q(id)} where id = ${q(d.page)};`),
    '',
    '-- Which items the site actually reads',
    `update cms.copy_items set on_site = (doc || '/' || section || '/' || item) in (${[...used].map(q).join(', ')});`,
    '',
    "select count(*) filter (where on_site) as on_site, count(*) filter (where not on_site) as not_on_site from cms.copy_items;",
  ].join('\n');
  mkdirSync(join(root, 'supabase'), { recursive: true });
  writeFileSync(join(root, 'supabase/sync.sql'), sql + '\n');
  console.log('wrote supabase/sync.sql');
}
if (process.argv.includes('--strict') && problems.length) process.exit(1);
