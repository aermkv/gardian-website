
## Copy and the CMS (Gardian Website CMS, aermkv.github.io/gardian-cms)

- Site copy is edited in the CMS. In code, every visible string goes through `copy()` from `src/lib/cms.ts`:
  `const T = copy('<cms page id>'); T('section.item', 'Text as it stands', { label: '…', hidden: true })`.
  The second argument is the fallback and must be a plain single-quoted string. Lists use `T.list` with " · ".
- After adding or changing copy in code: `node scripts/cms-extract.mjs --sql` writes `supabase/sync.sql`; paste it in
  the Supabase SQL editor (it adds new items, never overwrites edited text). CMS page names: `scripts/cms-docs.json`.
- `scripts/cms-pull.mjs` runs before every preview build (GitHub Action "Preview") and fetches the live copy.
- Before changing text that is already in the CMS, pull first: the CMS version wins over the code default.
