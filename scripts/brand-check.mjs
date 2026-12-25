// Brand check: runs before every build (package.json "prebuild") and by hand with `node scripts/brand-check.mjs`.
//
//   tokens   src/styles/tokens.css against public/brand-tokens.json (the same values as the Figma variables)
//   colors   hex colors in the site's code that are neither a brand token nor in tokens.css; the old deck purple
//   marks    Ty-Gard®, Ty-Patch®, Shock-Gard®… with the right mark in the right place, in the copy as it reads on the page
//   capitals product names written right, and headings in sentence case
//
// It reports and never changes copy or stops a build. `--strict` exits with 1 when it finds something.
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const found = { tokens: [], colors: [], marks: [], capitals: [] };

/* ---------- tokens ---------- */
const brand = json('public/brand-tokens.json');
const tokensCss = read('src/styles/tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
const vars = { light: {}, dark: {} };
for (const [, selector, body] of tokensCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const dark = /data-sections='dark'/.test(selector);
  for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    if (dark) vars.dark[name] = value.trim();
    else vars.light[name] ??= value.trim();
  }
}
const valueOf = (name, theme) => {
  const v = (theme === 'dark' && vars.dark[name]) || vars.light[name];
  const ref = v?.match(/^var\((--[\w-]+)\)$/);
  return ref ? valueOf(ref[1], theme) : v?.toLowerCase();
};
for (const t of brand.colors.filter((c) => c.css))
  for (const theme of ['light', 'dark'])
    if (valueOf(t.css, theme) !== t[theme]) found.tokens.push(`${t.css} is ${valueOf(t.css, theme)} in the ${theme} version; ${t.name} is ${t[theme]}`);
for (const t of brand.layout.filter((l) => l.css))
  if (valueOf(t.css, 'light') !== `${t.value}px`) found.tokens.push(`${t.css} is ${valueOf(t.css, 'light')}; ${t.name} is ${t.value}px`);

/* ---------- colors ---------- */
const long = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h.slice(0, 7)).toLowerCase();
const allowed = new Set([...brand.primitives.map((p) => p.hex), ...(tokensCss.match(/#[0-9a-f]{3,8}\b/gi) ?? [])].map(long));
allowed.add('#000000'); // shadows and masks
allowed.delete('#402f75');
const files = readdirSync(join(root, 'src'), { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && /\.(astro|css)$/.test(f.name))
  .map((f) => relative(root, join(f.parentPath, f.name)))
  .filter((f) => f !== 'src/styles/tokens.css');
const off = new Map();
for (const f of files) {
  const code = read(f).replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '').replace(/^\s*\/\/.*$/gm, '');
  // a color: a value in CSS, or a quoted hex in markup and scripts (not #fragment links or ids)
  for (const [, hex] of code.matchAll(/(?:[:\s,(]|['"])(#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3}))(?=[\s;,)'"])/gi)) {
    if (!/\d/.test(hex) && hex.length === 4 && !/^#(fff|eee|ccc|aaa|bbb|ddd)$/i.test(hex)) continue;
    const c = long(hex);
    if (!allowed.has(c)) off.set(c, [...(off.get(c) ?? []), f.replace(/^src\//, '')]);
  }
}
for (const [c, where] of [...off].sort((a, b) => b[1].length - a[1].length))
  found.colors.push(`${c}${c === '#402f75' ? ' (the old deck purple, now #392564)' : ''} ×${where.length}: ${[...new Set(where)].slice(0, 3).join(', ')}`);

/* ---------- copy: the CMS text, or the code's text where the CMS has none ---------- */
const cms = json('src/content/cms.json');
const key = (i) => `${i.doc}/${i.section}/${i.item}`;
const items = new Map(json('scripts/cms-registry.json').map((r) => [key(r), { text: r.text, label: r.label ?? '' }]));
for (const i of cms.items) items.set(key(i), { text: i.text, label: items.get(key(i))?.label ?? '' });
const resolve = (t) => (t ?? '').replace(/\{\{([a-z0-9-]+)\}\}/g, (m, id) => cms.tokens[id] ?? m);
const copy = [...[...items].map(([k, i]) => ({ k, label: i.label, text: resolve(i.text) })), ...Object.entries(cms.tokens).map(([id, text]) => ({ k: `token ${id}`, label: '', text }))];

const REGISTERED = ['Ty-Gard', 'Ty-Patch', 'Shock-Gard', 'Void Gard'];
const quote = (s, at) => `“${(at > 24 ? '…' : '') + s.slice(Math.max(0, at - 24), at + 46).trim()}${s.length > at + 46 ? '…' : ''}”`;
for (const { k, text } of copy) {
  const add = (list, at, why) => found[list].push(`${k}: ${why}, ${quote(text, at)}`);
  for (const m of text.matchAll(/\b(Ty-Gard|Ty-Patch|Shock-Gard|Void Gard)\b(®|™)?( 2000®?)?( (?:LP|DS|RF)\b(™)?)?( XL\b)?(™)?/g)) {
    const [, name, mark, y2k, variant, vMark, xl] = m;
    // company names in the history are not product names
    if (/^ (?:International|Europe|LLC|Inc|Holdings)/.test(text.slice(m.index + m[0].length))) continue;
    if (y2k) { if (!y2k.endsWith('®') && mark !== '®') add('marks', m.index, `${name} 2000 needs ®`); continue; }
    if (variant) {
      if (mark) add('marks', m.index, `write ${name}${variant.slice(0, 3)}™, with one mark, after ${variant.trim().slice(0, 2)}`);
      else if (!vMark) add('marks', m.index, `${name}${variant} needs ™ right after ${variant.trim().slice(0, 2)}`);
    } else if (xl) { if (mark !== '™') add('marks', m.index, `write ${name}™ XL`); }
    else if (!mark) add('marks', m.index, `${name} needs ®`);
    else if (mark !== '®') add('marks', m.index, `${name} takes ®, not ™`);
  }
  for (const m of text.matchAll(/\b(Mobile Dispenser III|Mobile Tote Cart|Ty-Tape)\b(?!™| DS™)/g)) add('marks', m.index, `${m[1]} needs ™`);
  for (const name of REGISTERED)
    for (const m of text.matchAll(new RegExp(`\\b${name.replace(/[- ]/, '[- ]?')}\\b`, 'gi')))
      if (m[0] !== name && !(m[0] === 'TY-Gard' && / 2000/.test(text.slice(m.index + 7, m.index + 13)))) add('capitals', m.index, `write ${name}`);
}

/* headings in sentence case: words after the first start in lower case, apart from names */
const NAMES = new Set('Gardian Ty-Gard Ty-Patch Ty-Tool Ty-Tape Shock-Gard Void Gard Mobile Dispenser III Tote Cart Load Planner Pro Tech Hub AI Assistant Easy Peel EU European US U.S. USA Texas Pennsylvania Plano Bensalem Lancaster Army Navy AAR International Holdings Kellanova General Dynamics Europe LP DS RF Avi-Gard ISO PFAS PPWR'.split(' '));
for (const { k, label, text } of copy) {
  if (!/heading/i.test(label) || /meta\//.test(k)) continue;
  const bad = text.split(/(?<=[.:?!|])\s+/).flatMap((s) => s.split(/\s+/).slice(1)).map((w) => w.replace(/[®™,.:;?!()“”"]|[’']s?$/g, '')).filter((w) => /^[A-Z][a-z]/.test(w) && !NAMES.has(w));
  if (bad.length) found.capitals.push(`${k}: heading not in sentence case (${bad.join(', ')}), “${text}”`);
}

/* ---------- report ---------- */
const titles = { tokens: 'Tokens that differ from the style guide', colors: 'Colors outside the brand palette', marks: '® and ™', capitals: 'Capitals' };
const total = Object.values(found).reduce((n, l) => n + l.length, 0);
const lines = [`Brand check: ${total ? `${total} to look at` : 'nothing to fix'}`];
for (const [k, list] of Object.entries(found)) if (list.length) lines.push('', `${titles[k]} (${list.length})`, ...list.map((l) => `- ${l}`));
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${lines[0]}\n${lines.slice(1).map((l) => (l && !l.startsWith('-') ? `\n### ${l}\n` : l)).join('\n')}\n`);
if (process.argv.includes('--strict') && total) process.exit(1);
