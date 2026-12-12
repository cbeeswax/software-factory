// The dashboard server, run as a real process on a free port over a throwaway FACTORY_ROOT (#106 AC11, AC12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_CONFIG,
  growthRules,
  growthStats,
  jobTimeline,
} from '../factory/lib/core.mjs';
import { TL1 } from './timeline-fixtures.mjs';

const SERVER = fileURLToPath(new URL('../factory/dashboard/server.mjs', import.meta.url));

// Starts the server with port argument 0 and resolves with the port its startup line names.
function startServer(t, root) {
  const child = spawn(process.execPath, [SERVER, '0'], { env: { ...process.env, FACTORY_ROOT: root }, stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill());
  return new Promise((resolve, reject) => {
    let out = '';
    let err = '';
    const timer = setTimeout(() => reject(new Error(`no startup line within 10 seconds: ${out}${err}`)), 10_000);
    child.stderr.on('data', (d) => { err += d; });
    child.stdout.on('data', (d) => {
      out += d;
      const m = out.match(/^Factory dashboard: http:\/\/127\.0\.0\.1:([0-9]+)$/m);
      if (m) { clearTimeout(timer); resolve(Number(m[1])); }
    });
    child.on('exit', (code) => { clearTimeout(timer); reject(new Error(`server exited with ${code}: ${err}`)); });
  });
}

test('the dashboard serves one job\'s timeline at /api/timeline and leaves /api/state as it was (#106 AC11, AC12)', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'factory-dashboard-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'factory', 'jobs', TL1.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'job.json'), JSON.stringify(TL1));
  writeFileSync(join(dir, 'issue.md'), '# Issue\n');
  writeFileSync(join(dir, 'spec.md'), '# Spec\n');

  const port = await startServer(t, root);
  const get = async (path) => {
    const res = await fetch(`http://127.0.0.1:${port}${path}`);
    return { status: res.status, type: res.headers.get('content-type'), body: await res.text() };
  };

  const ok = await get('/api/timeline?job=7-demo');
  assert.deepEqual([ok.status, ok.type], [200, 'application/json']);
  assert.deepEqual(JSON.parse(ok.body), JSON.parse(JSON.stringify(jobTimeline(TL1, ['issue.md', 'spec.md'], DEFAULT_CONFIG.pricing))));
  for (const path of ['/api/timeline', '/api/timeline?job=', '/api/timeline?job=nope', '/api/timeline?job=..%2F7-demo']) {
    assert.deepEqual(await get(path), { status: 404, type: 'text/plain', body: 'Not found' }, path);
  }
  const state = await get('/api/state');
  assert.equal(state.status, 200);
  const { jobs } = JSON.parse(state.body);
  assert.equal(jobs.length, 1);
  assert.ok(jobs.every((j) => !Object.hasOwn(j, 'timeline')), 'no job in /api/state gains a timeline');
  const { growth } = JSON.parse(state.body).stats;
  assert.deepEqual(growth, growthStats([TL1], growthRules(undefined)), 'stats.growth comes from the config\'s growth rules (#110 AC21)');
  assert.deepEqual(growth, { merged: 1, measured: 0, estimated: 0, added: 0, removed: 0, net: 0, netPerJob: null, over: [], repo: { first: null, last: null },
    byMonth: [{ month: '2026-12', merged: 1, measured: 0, net: 0, netPerJob: null, repoLines: null, repoDelta: null, outsideNet: null }], undated: 0, dropped: 0 });
});
