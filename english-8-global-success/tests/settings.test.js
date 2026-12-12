const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./helpers');
const NOTE = 'Tài liệu tự học không chính thức';

test('hộp ôn tối đa 20 thẻ mỗi ngày', async () => {
  const srs = {};
  for (let day = 1; day <= 5; day++) for (let i = 0; i < 6; i++) srs[day + '-' + i] = { box: 1, due: 0 };
  const { page, browser } = await openApp({ seed: { app: 'e8gs', intro: true, days: { 1: { done: true } }, srs } });
  try {
    assert.strictEqual(await page.evaluate(() => window.__e8.srsDue().length), 20);
    assert.strictEqual((await page.textContent('#tabDue')).trim(), '20');
    await page.evaluate(() => { location.hash = '#/srs'; }); await page.waitForTimeout(150);
    await page.click('#fcFlip'); await page.click('#fcYes');
    assert.strictEqual(await page.evaluate(() => window.__e8.srsDue().length), 19, 'đã ôn 1 thẻ thì hôm nay còn 19');
  } finally { await browser.close(); }
});

test('tự đánh giá có 7 kỹ năng của sách', async () => {
  const { page, browser } = await openApp({ hash: '#/assess' });
  try {
    const rows = await page.$$eval('table.skills td.sk', (t) => t.map((x) => x.textContent));
    assert.deepStrictEqual(rows, ['Nghe hiểu', 'Nói', 'Đọc hiểu', 'Viết', 'Từ vựng', 'Ngữ pháp', 'Phát âm']);
  } finally { await browser.close(); }
});

test('onboarding và Cài đặt: 15–30 phút và ghi chú tài liệu không chính thức', async () => {
  const { page, browser } = await openApp({ hash: '#/settings' });
  try {
    assert.ok((await page.textContent('#app')).includes(NOTE));
    assert.ok((await page.textContent('#app')).includes('15–30 phút'));
    await page.click('#obAgain');
    const ob = await page.textContent('.ob');
    assert.ok(ob.includes('15–30 phút'), ob);
    assert.ok(ob.includes(NOTE));
  } finally { await browser.close(); }
});
