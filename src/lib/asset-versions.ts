/**
 * Content fingerprints of the 3D files in /public (build time, Node). The homepage writes them into the page
 * (#asset-versions) and the 3D viewer adds `?v=<fingerprint>` to every model, texture, HDRI and decoder request.
 * An unchanged file keeps its URL, so the browser can keep it cached for a long time (firebase.json); a changed
 * file gets a new URL and is fetched at once — the 3D files load after the page, so a hard reload alone does
 * not refresh them.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const VERSIONED_FOLDERS = ['models', 'vendor', 'images/homepage'];

let cache: Record<string, string> | null = null;

function walk(dir: string, out: string[]): void {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
}

/** Map of public URL path ("/models/…/truck.gltf") → first 10 hex chars of its SHA-256. */
export function assetVersions(): Record<string, string> {
  if (cache) return cache;
  const root = join(process.cwd(), 'public');
  const files: string[] = [];
  VERSIONED_FOLDERS.forEach((folder) => {
    try {
      walk(join(root, folder), files);
    } catch {
      // Folder missing: nothing to version.
    }
  });
  cache = {};
  for (const file of files) {
    const url = '/' + relative(root, file).split(sep).join('/');
    cache[url] = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
  }
  return cache;
}

/** `path` with its fingerprint, for URLs written straight into the HTML (posters). */
export function versioned(path: string): string {
  const version = assetVersions()[path];
  return version ? `${path}?v=${version}` : path;
}
