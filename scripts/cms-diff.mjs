// Three-way check between the code, the CMS and the last sync, run before a push (node scripts/cms-diff.mjs).
//
//   base    src/content/cms.json as last committed: the CMS copy the code was last synced with
//   code    the default text of every copy()/T() call (scripts/cms-registry.json, from cms-extract.mjs)
//   cms     the live CMS (cms.site_content(), the same call the build makes)
//
// For each item:
//   only the CMS changed   -> an editor's edit: the CMS wins at build time, nothing to do (listed for information)
//   only the code changed  -> a change made in code: it must go into the CMS too, or the CMS text would hide it.
//                             Written to supabase/code-changes.sql as guarded updates (`where text = <base>`),
//                             so an edit made in the CMS meanwhile is never overwritten
//   both changed, differently -> a conflict: listed, nothing written; pick one (in the CMS, or in the code)
//
// Exit code 2 when there are conflicts, so a publish script can stop and ask.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const CMS_URL = 'https://ptjzayeynuesvcjrtunb.supabase.co';
const ANON = readFileSync(join(root, 'scripts/cms-pull.mjs'), 'utf8').match(/'(eyJ[^']+)'/)[1];

const key = (i) => `${i.doc}/${i.section}/${i.item}`;
const base = new Map(JSON.parse(execSync('git show HEAD:src/content/cms.json', { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 })).items.map((i) => [key(i), i.text]));
const code = new Map(JSON.parse(readFileSync(join(root, 'scripts/cms-registry.json'), 'utf8')).map((r) => [key(r), r.text]));
// --live <file>: compare against a saved copy of the CMS instead of fetching it (where the CMS can't be reached)
const liveArg = process.argv.indexOf('--live');
let live;
if (liveArg > 0) live = JSON.parse(readFileSync(process.argv[liveArg + 1], 'utf8'));
else {
  const res = await fetch(`${CMS_URL}/rest/v1/rpc/site_content`, {
    method: 'POST',
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json', 'Content-Profile': 'cms' },
    body: '{}',
  });
  if (!res.ok) throw new Error(`CMS: HTTP ${res.status}`);
  live = await res.json();
}
// compare text as it reads on the page: {{tokens}} resolved, so "{{tagline}}" and its value count as the same
const resolve = (t) => (t ?? '').replace(/\{\{([a-z0-9-]+)\}\}/g, (m, id) => live.tokens[id] ?? m);
const rawBase = new Map(base), rawCode = new Map(code);
for (const m of [base, code]) for (const [k, v] of m) m.set(k, resolve(v));
const cms = new Map(live.items.map((i) => [key(i), resolve(i.text)]));

const editorEdits = [], codeChanges = [], conflicts = [], newItems = [];
for (const [k, c] of code) {
  const b = base.get(k), l = cms.get(k);
  if (l === undefined) { newItems.push(k); continue; }
  if (b === undefined) { if (l !== c) conflicts.push({ k, code: c, cms: l, base: '(new since the last sync)' }); continue; }
  const codeMoved = c !== b, cmsMoved = l !== b;
  if (codeMoved && cmsMoved && c !== l) conflicts.push({ k, code: c, cms: l, base: b });
  else if (codeMoved && !cmsMoved) codeChanges.push({ k, from: b, to: c, sqlFrom: rawBase.get(k), sqlTo: rawCode.get(k) });
  else if (cmsMoved && !codeMoved) editorEdits.push({ k, from: b, to: l });
}
// tokens changed in the CMS since the last sync
const baseTokens = JSON.parse(execSync('git show HEAD:src/content/cms.json', { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 })).tokens;
const tokenEdits = Object.entries(live.tokens).filter(([id, v]) => baseTokens[id] !== v).map(([id, v]) => ({ id, from: baseTokens[id], to: v }));

const show = (s) => JSON.stringify(s);
console.log(`CMS as of ${live.generated_at}; last sync ${JSON.parse(execSync('git show HEAD:src/content/cms.json', { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 })).generated_at}`);
console.log(`\nEdited in the CMS since the last sync (kept, they win): ${editorEdits.length + tokenEdits.length}`);
for (const e of editorEdits) console.log(`  ${e.k}\n     was ${show(e.from)}\n     now ${show(e.to)}`);
for (const t of tokenEdits) console.log(`  token {{${t.id}}}: ${show(t.from)} -> ${show(t.to)}`);
console.log(`\nChanged in code, to copy into the CMS: ${codeChanges.length}`);
for (const e of codeChanges) console.log(`  ${e.k}\n     was ${show(e.from)}\n     now ${show(e.to)}`);
console.log(`\nNew in code, not in the CMS yet: ${newItems.length}${newItems.length ? '  (added by supabase/sync.sql)' : ''}`);
for (const k of newItems) console.log(`  ${k}`);
console.log(`\nConflicts (changed on both sides): ${conflicts.length}`);
for (const e of conflicts) console.log(`  ${e.k}\n     last sync ${show(e.base)}\n     code      ${show(e.code)}\n     CMS       ${show(e.cms)}`);

const q = (v) => `'${String(v).replace(/'/g, "''")}'`;
mkdirSync(join(root, 'supabase'), { recursive: true });
writeFileSync(
  join(root, 'supabase/code-changes.sql'),
  [
    '-- Generated by scripts/cms-diff.mjs: copy changed in code since the last sync.',
    '-- Each update only applies if the CMS text is still what it was at the last sync, so no edit made in the CMS is lost.',
    "select set_config('cms.actor', 'claude:sync', false);",
    ...codeChanges.map((e) => { const [d, s, i] = e.k.split('/'); return `update cms.copy_items set text = ${q(e.sqlTo)} where doc = ${q(d)} and section = ${q(s)} and item = ${q(i)} and text = ${q(e.sqlFrom)};`; }),
    '',
  ].join('\n'),
);
// for the History tab in the CMS (scripts/cms-log-publish.mjs)
if (process.env.CMS_DIFF_JSON) {
  writeFileSync(process.env.CMS_DIFF_JSON, JSON.stringify({ editorEdits: editorEdits.length + tokenEdits.length, codeChanges: codeChanges.length, newItems: newItems.length, conflicts: conflicts.length, conflictKeys: conflicts.map((c) => c.k) }));
}
if (conflicts.length) process.exit(2);
