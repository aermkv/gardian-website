// Copies a finished Astro build (dist/) to an output folder for GitHub Pages, moving every site path under
// the repository's subpath: "/images/x.jpg" -> "/gardian-landing-page-preview/images/x.jpg".
// The site's source is untouched; run this after `npm run build`.
//
//   node "Claude outputs/gh-pages-prefix.mjs" dist ../gardian-landing-page-preview
//
// Only paths that start with one of the site's own top-level folders are rewritten, so regexes, MIME types
// and external URLs are left alone. Adds .nojekyll (GitHub Pages otherwise hides the _astro folder).
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [src = 'dist', out, base = '/gardian-landing-page-preview'] = process.argv.slice(2);
if (!out) {
  console.error('Usage: node gh-pages-prefix.mjs <dist> <output folder> [/base-path]');
  process.exit(1);
}

// Top-level entries of the build (folders and files) are the only paths that get the prefix.
const roots = readdirSync(src).filter((n) => !n.startsWith('.') && n !== 'index.html');
const extra = ['gardian-assistant']; // linked from the site but not built yet; prefix it anyway
const names = [...new Set([...roots, ...extra])].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const PATH = new RegExp(`([\"'\`(=,\\s])/(?=(?:${names.join('|')})(?:[/\"'\`?#)\\s,]|$))`, 'g');

// Fresh output, but keep the target repo's own files (git history, custom domain, workflows, README, robots.txt).
const KEEP = new Set(['.git', 'CNAME', '.github', 'README.md', 'robots.txt']);
if (existsSync(out)) {
  for (const n of readdirSync(out)) if (!KEEP.has(n)) rmSync(join(out, n), { recursive: true, force: true });
}
cpSync(src, out, { recursive: true });
writeFileSync(join(out, '.nojekyll'), '');

let files = 0;
let hits = 0;
const walk = (dir) => {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === '.git') continue;
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(html|js|mjs|css|json|webmanifest|svg|xml)$/.test(n) && !p.includes(`${join(out, 'models')}`)) {
      const s = readFileSync(p, 'utf8');
      let count = 0;
      const t = s.replace(PATH, (_, pre) => (count++, `${pre}${base}/`));
      if (count) {
        writeFileSync(p, t);
        files++;
        hits += count;
      }
    }
  }
};
walk(out);
console.log(`Prefixed ${hits} paths in ${files} files with ${base}/ -> ${out}`);
