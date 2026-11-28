import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchUpdates } from '../src/client/core/updates.js';

async function setup(t, responses, build = 'old-build') {
  const document = new EventTarget();
  document.hidden = false;
  const window = new EventTarget();
  const calls = [], versions = [], errors = [];
  let updates = 0;
  const originals = new Map();
  for (const [name, value] of Object.entries({
    document, window,
    fetch: async (url, options) => {
      calls.push({ url, options });
      const response = responses.shift();
      if (response instanceof Error) throw response;
      return { ok: true, json: async () => response };
    },
  })) {
    originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  const stop = watchUpdates({
    build,
    onVersion: (v) => versions.push(v),
    onUpdate: () => updates++,
    onError: (e) => errors.push(e),
  });
  t.after(() => {
    stop();
    for (const [name, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  await settle();
  return { document, window, calls, versions, errors, get updates() { return updates; }, settle };
}

test('cached landing build updates on first check without caching metadata', async (t) => {
  const s = await setup(t, [{ version: 'new-build' }]);
  assert.equal(s.updates, 1);
  assert.equal(s.calls[0].url, '/version');
  assert.equal(s.calls[0].options.cache, 'no-store');
  s.window.dispatchEvent(new Event('online'));
  await s.settle();
  assert.equal(s.calls.length, 1, 'one reload per changed build');
});

test('unchanged builds remain loaded; returning to a visible tab checks again', async (t) => {
  const s = await setup(t, [{ version: 'old-build' }, { version: 'new-build' }]);
  assert.equal(s.updates, 0);
  s.document.hidden = true;
  s.document.dispatchEvent(new Event('visibilitychange'));
  await s.settle();
  assert.equal(s.calls.length, 1);
  s.document.hidden = false;
  s.document.dispatchEvent(new Event('visibilitychange'));
  await s.settle();
  assert.equal(s.updates, 1);
});

test('network failures are reported and retried on reconnect', async (t) => {
  const s = await setup(t, [new Error('network unavailable'), { version: 'old-build' }]);
  assert.match(s.errors[0].message, /network unavailable/);
  assert.equal(s.updates, 0);
  s.window.dispatchEvent(new Event('online'));
  await s.settle();
  assert.equal(s.versions.length, 1);
  assert.equal(s.updates, 0);
});

test('invalid metadata is reported without triggering a reload', async (t) => {
  const s = await setup(t, [{ version: 42 }]);
  assert.match(s.errors[0].message, /Invalid version/);
  assert.equal(s.updates, 0);
});
