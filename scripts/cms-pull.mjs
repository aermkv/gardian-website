// Pulls the website copy from the Gardian CMS (Supabase, schema `cms`) into src/content/cms.json before a build.
// cms.site_content() returns only published copy (no notes, history or editor emails) and is open to the
// public anon key, so no secret is needed. If the CMS can't be reached, the committed cms.json is kept and the
// build carries on with it.
import { writeFileSync, readFileSync } from 'node:fs';

const URL = 'https://ptjzayeynuesvcjrtunb.supabase.co';
// Public by design (same key as the Load Diagram Tool and Trial Reports front ends); row-level security guards the data.
const ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0anpheWV5bnVlc3ZjanJ0dW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3MjU2MTksImV4cCI6MjEwMjMwMTYxOX0.XlTMDB3nDentT_ZPgeFNN7vCSg9i7lpkLtmE9W8AsBg';
const OUT = new globalThis.URL('../src/content/cms.json', import.meta.url);

try {
  const res = await fetch(`${URL}/rest/v1/rpc/site_content`, {
    method: 'POST',
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json', 'Content-Profile': 'cms' },
    body: '{}',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n');
  console.log(`cms-pull: ${data.items.length} items, ${Object.keys(data.tokens).length} tokens (${data.generated_at})`);
} catch (err) {
  const kept = JSON.parse(readFileSync(OUT, 'utf8'));
  console.warn(`cms-pull: could not reach the CMS (${err.message}); keeping the committed copy from ${kept.generated_at}`);
}
