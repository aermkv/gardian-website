// Writes public/_redirects (Netlify format) from the redirects in the CMS SEO tab (src/content/cms.json, pulled by
// cms-pull.mjs). Approved redirects are active; proposed ones are written as comments so the file shows the whole
// map. Old ty-gard.com / shock-gard.com addresses become domain rules: they work once those domains point at the
// same host as gardian.com. GitHub Pages (the preview) ignores this file.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const cms = JSON.parse(readFileSync(new URL('src/content/cms.json', root), 'utf8'));
const list = cms.redirects ?? [];
const NEW = 'https://gardian.com';
const hosts = (site) => (site === 'gardian.com' ? [''] : [`https://${site}`, `https://www.${site}`]);
const fromOf = (host, path) => `${host}${path}`;
const toOf = (r) => (r.code === 410 ? '/404/' : /^https?:/.test(r.to) ? r.to : (r.site === 'gardian.com' ? r.to : NEW + r.to));

const lines = ['# Generated from the CMS SEO tab by scripts/cms-redirects.mjs. Do not edit by hand.', `# ${cms.generated_at}`, ''];
// specific addresses first, patterns (*) last: the first matching rule wins
const sorted = [...list].sort((a, b) => a.site.localeCompare(b.site) || Number(a.from.includes('*')) - Number(b.from.includes('*')));
let active = 0;
for (const r of sorted) {
  if (r.code !== 410 && !r.to) continue;
  if (r.site === 'gardian.com' && r.to === r.from) continue; // same address on the new site
  for (const h of hosts(r.site)) {
    const from = fromOf(h, r.from);
    const to = toOf(r);
    const line = `${from}  ${to}  ${r.code}!`;
    lines.push(r.approved ? line : `# proposed: ${line}`);
    if (r.approved) active++;
  }
}
writeFileSync(new URL('public/_redirects', root), lines.join('\n') + '\n');
console.log(`cms-redirects: ${list.length} redirects in the CMS, ${active} rules active (approved)`);
