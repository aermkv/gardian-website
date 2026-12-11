// One-time rewrite: prefix every selector in a global override stylesheet with :root, so it beats an
// equally specific scoped component rule whatever order the production build puts the CSS files in.
import postcss from 'postcss'; import fs from 'fs';
for (const f of process.argv.slice(2)) {
  const root = postcss.parse(fs.readFileSync(f, 'utf8'));
  let n = 0;
  root.walkRules((r) => {
    if (r.parent?.type === 'atrule' && /keyframes/i.test(r.parent.name)) return;
    r.selectors = r.selectors.map((s) => (/^\s*(:root|html)\b/.test(s) ? s : (n++, ':root ' + s.trim())));
  });
  fs.writeFileSync(f, root.toString()); console.log(f, n, 'selectors prefixed');
}
