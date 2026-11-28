import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import WebSocket from 'ws';

test('HTTP deployment metadata, caching and WebSocket compatibility', async (t) => {
  const data = await mkdtemp(path.join(tmpdir(), 'ridgeline-test-'));
  const child = spawn(process.execPath, ['server/index.js'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, PORT: '0', DATA_DIR: data, APP_VERSION: 'test-release' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
    await rm(data, { recursive: true, force: true });
  });
  const base = await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error(`Server startup timed out: ${output}`)), 30000);
    child.on('error', (error) => { clearTimeout(timeout); reject(error); });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/listening on :(\d+)/);
      if (match) { clearTimeout(timeout); resolve(`http://127.0.0.1:${match[1]}`); }
    });
    child.on('exit', (code) => { clearTimeout(timeout); reject(new Error(`Server exited ${code}: ${output}`)); });
  });
  const version = await fetch(`${base}/version`);
  assert.equal(version.headers.get('cache-control'), 'no-store');
  const info = await version.json();
  assert.equal(info.version, 'test-release');
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(info.appVersion, pkg.version);
  const landing = await fetch(base);
  assert.equal(landing.status, 200, 'build the client before running this integration test');
  assert.equal(landing.headers.get('cache-control'), 'no-store');
  assert.equal(landing.headers.get('x-content-type-options'), 'nosniff');
  assert.match(landing.headers.get('content-security-policy'), /frame-ancestors 'self'/);
  const html = await landing.text();
  const asset = html.match(/src="([^"]+\/assets\/[^"]+\.js)"/) || html.match(/src="(\/assets\/[^"]+\.js)"/);
  assert.ok(asset);
  const script = await fetch(`${base}${asset[1]}`);
  assert.match(script.headers.get('cache-control'), /immutable/);
  assert.equal((await fetch(`${base}/package.json`)).status, 404);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  const ws = new WebSocket(`${base.replace('http:', 'ws:')}/ws`);
  t.after(() => ws.terminate());
  await once(ws, 'open');
  const welcome = once(ws, 'message');
  ws.send(JSON.stringify({ t: 'join', cid: 'deployment-test', name: '<b>Driver</b>' }));
  const [message] = await welcome;
  const joined = JSON.parse(message);
  assert.equal(joined.t, 'welcome');
  assert.equal(joined.version, 'test-release');
  assert.match(joined.room, /^[A-Z2-9]{5}$/);
});
