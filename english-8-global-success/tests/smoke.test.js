const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./helpers');

test('app khởi động không lỗi', async () => {
  const { page, browser, errors } = await openApp();
  try {
    assert.deepStrictEqual(errors, []);
    assert.match(await page.title(), /Tiếng Anh 8/);
  } finally { await browser.close(); }
});

test('không đụng tiến độ app IT', async () => {
  const it = '{"days":{"3":{"done":true}}}';
  const { page, browser } = await openApp({ preset: { eri60_progress_v1: it } });
  try {
    await page.goto(page.url().split('#')[0] + '#/settings');
    await page.click('#themeSeg button[data-v="dark"]');
    const r = await page.evaluate(() => ({
      it: localStorage.getItem('eri60_progress_v1'),
      days: Object.keys(window.__e8.state().days).length,
      theme: localStorage.getItem('e8gs_theme'),
    }));
    assert.strictEqual(r.it, it);
    assert.strictEqual(r.days, 0);
    assert.strictEqual(r.theme, 'dark');
  } finally { await browser.close(); }
});
