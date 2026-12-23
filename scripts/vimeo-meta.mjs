/**
 * Refreshes src/content/vimeo.json (thumbnail, length, date) from Vimeo's public oEmbed for the films on
 * /resources/videos/. Runs before every `npm run build`, so a film replaced on Vimeo (same id) brings its new
 * thumbnail along. Never stops a build: a film that can't be read keeps what the file already has.
 */
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../src/content/vimeo.json', import.meta.url);
const meta = JSON.parse(await readFile(FILE, 'utf8'));
let read = 0;
await Promise.all(
  Object.keys(meta).map(async (id) => {
    try {
      const url = `https://vimeo.com/api/oembed.json?width=1280&dnt=1&url=${encodeURIComponent(`https://vimeo.com/${id}`)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) return;
      const v = await res.json();
      const thumb = /^(https:\/\/i\.vimeocdn\.com\/video\/[\w-]+-d)(?:_|\?|$)/.exec(v.thumbnail_url ?? '')?.[1];
      if (!thumb || !v.duration) return;
      meta[id] = { date: String(v.upload_date ?? meta[id].date).slice(0, 10), seconds: v.duration, thumb };
      read += 1;
    } catch {
      // offline or refused: keep the stored values
    }
  }),
);
if (read) await writeFile(FILE, `${JSON.stringify(meta, null, 2)}\n`);
console.log(`Vimeo: ${read} of ${Object.keys(meta).length} films refreshed.`);
