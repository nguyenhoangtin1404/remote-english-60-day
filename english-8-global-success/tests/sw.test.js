const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// App IT và app lớp 8 chung tên miền github.io → chung CacheStorage.
test('service worker chỉ xoá cache cũ của app lớp 8, không đụng cache app IT', async () => {
  const handlers = {};
  const deleted = [];
  const keys = ['eri60-v5', 'eri60-audio', 'e8gs-v0', 'e8gs-v1', 'e8gs-audio'];
  const self = {
    addEventListener: (t, f) => { handlers[t] = f; },
    clients: { claim: () => Promise.resolve() },
    skipWaiting: () => Promise.resolve(),
  };
  const caches = {
    keys: () => Promise.resolve(keys.slice()),
    delete: (k) => { deleted.push(k); return Promise.resolve(true); },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8'),
    { self, caches, location: { origin: 'https://x' }, URL, Response, fetch: () => {} });
  let done;
  handlers.activate({ waitUntil: (p) => { done = p; } });
  await done;
  assert.deepStrictEqual(deleted, ['e8gs-v0']);
});
