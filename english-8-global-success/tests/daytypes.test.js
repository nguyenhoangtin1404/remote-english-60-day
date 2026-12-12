const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./helpers');
const prog = (page, n) => page.evaluate((x) => window.__e8.dayProgress(x), n);

test('mọi ngày trong dữ liệu mẫu đều mở được không lỗi', async () => {
  const { page, browser, errors } = await openApp();
  try {
    for (let n = 1; n <= 10; n++) {
      await page.evaluate((x) => { location.hash = '#/day/' + x; }, n); await page.waitForTimeout(120);
      assert.ok(await page.$('.dayhead'), 'ngày ' + n);
    }
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('Looking Back: bài tập chấm đúng/sai, flashcard gồm 36 cụm từ của Unit', async () => {
  const { page, browser } = await openApp({ hash: '#/day/7' });
  try {
    assert.strictEqual(await page.$$eval('.ex-q', (q) => q.length), 5);
    assert.ok((await page.textContent('#fcPos')).endsWith('/36'));
    assert.deepStrictEqual((await prog(page, 7)).map((s) => s[0]), ['Bài tập', 'Ôn thẻ']);
    await page.fill('#ex0', 'a'); await page.fill('#ex1', 'wrong');
    await page.click('#exChk');
    assert.ok(await page.$eval('#exq0', (q) => q.classList.contains('ok')));
    assert.ok(await page.$eval('#exq1', (q) => q.classList.contains('bad')));
    assert.strictEqual((await prog(page, 7))[0][1], false);
    for (let i = 1; i < 5; i++) await page.fill('#ex' + i, 'a');
    await page.click('#exChk'); await page.waitForTimeout(400);
    assert.strictEqual((await prog(page, 7))[0][1], true);
  } finally { await browser.close(); }
});

test('Project: chấm đủ sao "Now I can" thì bước xong', async () => {
  const { page, browser } = await openApp({ hash: '#/day/8' });
  try {
    assert.strictEqual(await page.$$eval('.can-row', (r) => r.length), 4);
    for (let i = 0; i < 4; i++) await page.click(`.can-row [data-c="${i}"][data-v="3"]`);
    await page.waitForTimeout(400);
    const p = await prog(page, 8);
    assert.deepStrictEqual(p.map((s) => s[0]), ['Dự án', 'Now I can']);
    assert.strictEqual(p[1][1], true);
  } finally { await browser.close(); }
});

test('Review: Language có bài tập, Skills có 3 bước', async () => {
  const { page, browser } = await openApp({ hash: '#/day/9' });
  try {
    assert.strictEqual(await page.$$eval('.ex-q', (q) => q.length), 8);
    assert.deepStrictEqual((await prog(page, 10)).map((s) => s[0]), ['Đọc/Nghe', 'Viết', 'Nói']);
  } finally { await browser.close(); }
});

test('nội dung thật (data.js): mọi ngày mở được không lỗi', async () => {
  const { page, browser, errors } = await openApp({ data: 'real' });
  try {
    const n = await page.evaluate(() => window.DAYS.length);
    assert.ok(n >= 8);
    for (let i = 1; i <= n; i++) {
      await page.evaluate((x) => { location.hash = '#/day/' + x; }, i); await page.waitForTimeout(120);
      assert.ok(await page.$('.dayhead'), 'ngày ' + i);
    }
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
