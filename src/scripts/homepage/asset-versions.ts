/**
 * Client side of src/lib/asset-versions.ts: a three.js LoadingManager whose URL modifier adds the content
 * fingerprint (?v=…) to every request of a file listed in #asset-versions. Relative glTF paths ("../MAPS/x.jpg")
 * are normalised first, so textures and buffers get their own fingerprints.
 */
import * as THREE from 'three';

let versions: Record<string, string> | null = null;

function readVersions(): Record<string, string> {
  if (versions) return versions;
  try {
    versions = JSON.parse(document.getElementById('asset-versions')?.textContent ?? '{}') as Record<string, string>;
  } catch {
    versions = {};
  }
  return versions;
}

export function versionedUrl(url: string): string {
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;
  const parsed = new URL(url, window.location.href);
  if (parsed.origin !== window.location.origin) return url;
  const version = readVersions()[decodeURI(parsed.pathname)];
  if (!version) return url;
  parsed.searchParams.set('v', version);
  return parsed.href;
}

export function createVersionedManager(): THREE.LoadingManager {
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(versionedUrl);
  return manager;
}
