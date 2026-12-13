const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./helpers');
const before = (page, a, b) => page.evaluate(([x, y]) => !!(document.querySelector(x).compareDocumentPosition(document.querySelector(y)) & Node.DOCUMENT_POSITION_FOLLOWING), [a, b]);

test('chưa có audio: bài vẫn dùng được, transcript mở sẵn', async () => {
  const { page, browser, errors } = await openApp({ hash: '#/day/1' });
  try {
    assert.strictEqual(await page.$$eval('audio', (a) => a.filter((x) => !x.getAttribute('src')).length), 0);
    assert.ok((await page.textContent('#app')).includes('Chưa có audio'));
    assert.ok(await page.$eval('#ts', (t) => t.classList.contains('open')));
    await page.click('#phT .say'); await page.waitForTimeout(100);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('bài 2 câu dịch: tiến độ và "còn thiếu" tính theo số câu thật', async () => {
  const { page, browser } = await openApp({ hash: '#/day/4' });
  try {
    await page.fill('#tr0', 'I would love to.'); await page.fill('#tr1', 'Do you fancy a walk?');
    await page.waitForTimeout(400);
    const p = await page.evaluate(() => window.__e8.dayProgress(4));
    assert.strictEqual(p[1][0], 'Dịch'); assert.strictEqual(p[1][1], true);
    await page.click('#doneBtn');
    assert.ok(!(await page.textContent('.miss')).includes('Dịch'));
  } finally { await browser.close(); }
});

test('A Closer Look 1: xếp từ vào cột âm, chấm đúng/sai và lưu lại', async () => {
  const { page, browser } = await openApp({ hash: '#/day/2' });
  try {
    const heads = await page.$$eval('.pron th', (t) => t.map((x) => x.textContent));
    assert.ok(heads.some((h) => h.includes('/ʊ/')) && heads.some((h) => h.includes('/uː/')));
    await page.click('.pron [data-w="0"][data-col="0"]');   // cook → /ʊ/ đúng
    await page.click('.pron [data-w="3"][data-col="0"]');   // school → /ʊ/ sai
    assert.ok(await page.$eval('.pron [data-w="0"][data-col="0"]', (b) => b.classList.contains('ok')));
    assert.ok(await page.$eval('.pron [data-w="3"][data-col="0"]', (b) => b.classList.contains('bad')));
    await page.waitForTimeout(400);
    const st = await page.evaluate(() => window.__e8.state().days[2].pron);
    assert.strictEqual(st[0], 0); assert.strictEqual(st[3], 0);
  } finally { await browser.close(); }
});

test('A Closer Look 2: thẻ Ghi nhớ ngữ pháp nằm trước phần dịch', async () => {
  const { page, browser } = await openApp({ hash: '#/day/3' });
  try {
    const t = await page.textContent('.grammar');
    assert.ok(t.includes('Verbs + V-ing') && t.includes('rule 1'));
    assert.ok(await before(page, '.grammar', '#trBox'));
  } finally { await browser.close(); }
});

test('Skills 1: bước 5 là "Đọc rồi nghe", bài đọc hiện trước câu hỏi', async () => {
  const { page, browser } = await openApp({ hash: '#/day/5' });
  try {
    assert.ok((await page.textContent('#app')).includes('Đọc rồi nghe'));
    assert.ok(await before(page, '.reading', '#lsBox'));
  } finally { await browser.close(); }
});

test('Skills 2: ô viết có khung mở/kết, mục tiêu 80–100 từ tính cả email như sách', async () => {
  const { page, browser } = await openApp({ hash: '#/day/6' });
  try {
    const v = await page.inputValue('#wr');
    assert.ok(v.startsWith('Hi Sam,') && v.trimEnd().endsWith('Bye for now,'), v);
    const wc = await page.textContent('#wc');
    assert.ok(wc.includes('80–100 từ'), wc);
    assert.strictEqual(+(await page.textContent('#wc .num')), v.trim().split(/\s+/).length);
  } finally { await browser.close(); }
});

test('Skills 2: khung viết có target riêng (ví dụ thông báo Unit 7) thì hiện đúng mục tiêu đó', async () => {
  const { makeUnit } = require('./fixtures/unit');
  const u = makeUnit('7');
  const days = u.days.map((d, i) => Object.assign({ day: i + 1, unit: '7' }, d));
  days[5].write_frame = Object.assign({}, days[5].write_frame, { target: '50–70 từ (cả thông báo)' });
  const { page, browser } = await openApp({ data: { units: { '7': { name: 'Environmental protection', name_vi: 'Bảo vệ môi trường' } }, days }, hash: '#/day/6' });
  try {
    const wc = await page.textContent('#wc');
    assert.ok(wc.includes('mục tiêu 50–70 từ (cả thông báo)'), wc);
    assert.ok(!wc.includes('80–100'), wc);
  } finally { await browser.close(); }
});

test('A Closer Look 1: bài trọng âm dùng nhãn riêng thay cho "Phát âm X và Y"', async () => {
  const { makeUnit } = require('./fixtures/unit');
  const days = makeUnit('9').days.map((d, i) => Object.assign({ day: i + 1, unit: '9' }, d));
  days[1].pron = { label: 'Trọng âm từ tận cùng -al và -ous', sounds: ['nhấn âm 1', 'nhấn âm 2'], words: [['national', 0], ['tremendous', 1], ['personal', 0], ['enormous', 1], ['famous', 0], ['arrival', 1]], sentences: ['A famous storm hit the coast.'] };
  const { page, browser } = await openApp({ data: { units: { '9': { name: 'Natural disasters', name_vi: 'Thiên tai' } }, days }, hash: '#/day/2' });
  try {
    const h = await page.textContent('.sub-h');
    assert.ok(h.includes('Trọng âm từ tận cùng -al và -ous'), h);
    assert.ok(!h.includes('Phát âm nhấn'), h);
    assert.strictEqual(await page.$$eval('.pron th', (t) => t.map((x) => x.textContent).slice(1).join('|')), 'nhấn âm 1|nhấn âm 2');
  } finally { await browser.close(); }
});

test('thời gian ghi ở đầu bài theo định mức', async () => {
  const { page, browser } = await openApp({ hash: '#/day/1' });
  try {
    assert.ok((await page.textContent('.dayhead')).includes('Khoảng 25 phút'));
    await page.evaluate(() => { location.hash = '#/day/4'; }); await page.waitForTimeout(200);
    assert.ok((await page.textContent('.dayhead')).includes('Khoảng 20 phút'));
  } finally { await browser.close(); }
});

test('transcript hội thoại: mỗi lượt lời một dòng', async () => {
  const { page, browser } = await openApp({ data: 'real', hash: '#/day/1' });
  try {
    const lines = await page.$eval('#ts', (el) => { el.classList.add('open'); return el.innerText.split('\n').filter((l) => l.trim()).length; });
    assert.ok(lines >= 8, 'chỉ có ' + lines + ' dòng');
  } finally { await browser.close(); }
});
