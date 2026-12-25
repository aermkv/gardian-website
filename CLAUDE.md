
## Copy and the CMS (Gardian Website CMS, aermkv.github.io/gardian-cms)

- Site copy is edited in the CMS. In code, every visible string goes through `copy()` from `src/lib/cms.ts`:
  `const T = copy('<cms page id>'); T('section.item', 'Text as it stands', { label: '…', hidden: true })`.
  The second argument is the fallback and must be a plain single-quoted string. Lists use `T.list` with " · ".
- After adding or changing copy in code: `node scripts/cms-extract.mjs --sql` writes `supabase/sync.sql`; paste it in
  the Supabase SQL editor (it adds new items, never overwrites edited text). CMS page names: `scripts/cms-docs.json`.
- `scripts/cms-pull.mjs` runs before every preview build (GitHub Action "Preview") and fetches the live copy.
- Before changing text that is already in the CMS, pull first: the CMS version wins over the code default.

## Brand tokens and the brand check

- `public/brand-tokens.json` is the one list of brand tokens, the same values as the Figma variables in the Gardian Style
  Guide. It is published with the site, and the CMS Styles tab reads it. Change a token in Figma, there and in
  `src/styles/tokens.css` together.
- `node scripts/brand-check.mjs` compares tokens.css with it and lists off-brand colors, ®/™ and capitals to look at. It
  runs before every build, never changes copy and never stops a build (`--strict` exits with 1).
