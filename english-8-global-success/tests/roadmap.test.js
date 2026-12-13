const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { openApp, fixtureData } = require('./helpers');
const N = fixtureData().days.length;
const go = (page, hash) => page.evaluate((h) => { location.hash = h; }, hash).then(() => page.waitForTimeout(150));

test('lộ trình nhóm theo Unit, không còn "60 ngày"', async () => {
  const { page, browser, errors } = await openApp({ hash: '#/map' });
  try {
    const heads = await page.$$eval('.week-h b', (b) => b.map((x) => x.textContent));
    assert.ok(heads[0].includes('Unit 1') && heads[0].includes('Leisure time'), heads[0]);
    assert.ok(heads[1].includes('Review 1'), heads[1]);
    assert.strictEqual(await page.$$eval('.cell', (c) => c.length), N);
    assert.ok(!(await page.textContent('#app')).includes('60'));
    assert.ok(!(await page.title()).includes('60'));
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('bài ngày 1: thanh trên "Ngày 1 / N", badge tên phần sách', async () => {
  const { page, browser } = await openApp({ hash: '#/day/1' });
  try {
    assert.strictEqual(await page.textContent('#brand'), 'Ngày 1 / ' + N);
    assert.ok((await page.textContent('.dayhead .badge')).includes('Getting Started'));
  } finally { await browser.close(); }
});

test('mở bài không theo thứ tự: Hôm nay vẫn gợi ý bài nhỏ nhất chưa xong', async () => {
  const { page, browser } = await openApp({ seed: { days: { 5: { done: true } }, intro: true, app: 'e8gs' } });
  try {
    assert.ok((await page.textContent('.today .kicker')).startsWith('Ngày 1'));
    await go(page, '#/map');
    assert.ok(await page.$eval('.cell:nth-child(5)', (c) => c.classList.contains('done')));
  } finally { await browser.close(); }
});

test('từ chối file tiến độ của app IT; file của app lớp 8 nhập lại được', async () => {
  const { page, browser } = await openApp({ seed: { days: { 1: { done: true } }, intro: true, app: 'e8gs' }, hash: '#/settings' });
  try {
    page.on('dialog', (d) => d.accept());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'e8imp-'));
    const itFile = path.join(dir, 'it.json'); fs.writeFileSync(itFile, JSON.stringify({ days: { 3: { done: true } } }));
    await page.setInputFiles('#imp', itFile); await page.waitForTimeout(200);
    assert.match(await page.textContent('#toast'), /không phải tiến độ của app Tiếng Anh 8/);
    assert.deepStrictEqual(Object.keys(await page.evaluate(() => window.__e8.state().days)), ['1']);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exp')]);
    const out = path.join(dir, 'out.json'); await dl.saveAs(out);
    const saved = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.strictEqual(saved.app, 'e8gs');
    assert.match(dl.suggestedFilename(), /^tien_do_tieng_anh_8_\d{4}-\d{2}-\d{2}\.json$/);
    saved.days['2'] = { done: true }; fs.writeFileSync(out, JSON.stringify(saved));
    await page.setInputFiles('#imp', out); await page.waitForTimeout(300);
    assert.ok(await page.evaluate(() => window.__e8.state().days['2'].done));
  } finally { await browser.close(); }
});

test('lộ trình giữ đúng thứ tự sách: Review 1 ngay sau Unit 3', async () => {
  const { page, browser } = await openApp({ data: 'real', hash: '#/map' });
  try {
    const heads = await page.$$eval('.week-h b', (b) => b.map((x) => x.textContent));
    assert.ok(heads[3].startsWith('Review 1'), JSON.stringify(heads));
    const cells = await page.$$eval('.cell', (c) => c.map((x) => parseInt(x.textContent, 10)));
    assert.deepStrictEqual(cells, cells.slice().sort((a, b) => a - b));
  } finally { await browser.close(); }
});
