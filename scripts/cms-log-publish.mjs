// Reports this build to the CMS History tab (cms.log_publish, migration 007 in aermkv/gardian-cms). Runs as the
// workflow's last step, also when an earlier step failed. Never fails the build: a logging problem is only printed.
//
// Env (set by the workflow): STATUS (success/failure), CHANGED (true when the publish step pushed something),
// CMS_DIFF_JSON (the code-vs-CMS check), PUBLISH_LOG_SECRET (optional), TARGET (preview/production), SITE_URL.
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

const root = new URL('..', import.meta.url);
const CMS_URL = 'https://ptjzayeynuesvcjrtunb.supabase.co';
const ANON = readFileSync(new URL('scripts/cms-pull.mjs', root), 'utf8').match(/'(eyJ[^']+)'/)[1];
const env = process.env;
const event = env.GITHUB_EVENT_PATH && existsSync(env.GITHUB_EVENT_PATH) ? JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')) : {};
const git = (cmd) => { try { return execSync(cmd, { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } };

let checks = null;
try { if (env.CMS_DIFF_JSON && existsSync(env.CMS_DIFF_JSON)) checks = JSON.parse(readFileSync(env.CMS_DIFF_JSON, 'utf8')); } catch {}
let snapshot = null;
try {
  const g = JSON.parse(readFileSync(new URL('src/content/cms.json', root), 'utf8')).generated_at;
  if (!Number.isNaN(Date.parse(g))) snapshot = g;
} catch {}

const trigger = env.GITHUB_EVENT_NAME === 'repository_dispatch' ? 'cms' : env.GITHUB_EVENT_NAME === 'push' ? 'push' : 'manual';
const status = env.STATUS !== 'success' ? (checks?.conflicts ? 'conflict' : 'failed') : env.CHANGED === 'true' ? 'published' : 'no-change';
const commits = (event.commits ?? []).map((c) => ({ sha: c.id?.slice(0, 7), message: c.message?.split('\n')[0], author: c.author?.name, url: c.url }));
const payload = {
  run_id: env.GITHUB_RUN_ID,
  target: env.TARGET || 'preview',
  trigger,
  actor: trigger === 'cms' ? null : env.GITHUB_ACTOR,
  branch: env.BUILD_BRANCH || env.GITHUB_REF_NAME,
  commit_sha: git('git rev-parse --short HEAD'),
  commit_message: git('git log -1 --format=%s'),
  commits,
  status,
  checks,
  cms_snapshot: snapshot,
  run_url: `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}`,
  site_url: env.SITE_URL || null,
};
try {
  const res = await fetch(`${CMS_URL}/rest/v1/rpc/log_publish`, {
    method: 'POST',
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json', 'Content-Profile': 'cms' },
    body: JSON.stringify({ payload, secret: env.PUBLISH_LOG_SECRET || null }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  console.log(`cms-log-publish: logged ${trigger} build as ${status}`);
} catch (err) {
  console.warn(`cms-log-publish: could not log this build (${err.message})`);
}
