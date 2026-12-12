const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { validate } = require('../scripts/validate');
const { build } = require('../scripts/build-data');
const { makeUnit, makeReview, w } = require('./fixtures/unit');
const has = (errs, s) => assert.ok(errs.some((e) => e.includes(s)), 'thiếu lỗi "' + s + '" trong: ' + JSON.stringify(errs));
const day = (u, sec) => u.days.find((d) => d.section === sec);

test('unit và review hợp lệ không có lỗi', () => {
  assert.deepStrictEqual(validate(makeUnit()), []);
  assert.deepStrictEqual(validate(makeReview()), []);
});
test('sai thứ tự phần', () => { const u = makeUnit(); u.days.reverse(); has(validate(u), 'thứ tự phần'); });
test('thiếu phần', () => { const u = makeUnit(); u.days.pop(); has(validate(u), 'thứ tự phần'); });
test('cần 6 cụm từ', () => { const u = makeUnit(); u.days[0].phrases.pop(); has(validate(u), 'cần 6 cụm từ'); });
test('số câu dịch theo phần', () => {
  const u = makeUnit(); day(u, 'getting_started').trans.pop(); day(u, 'getting_started').trans_ans.pop(); has(validate(u), 'cần 3 câu dịch');
  const v = makeUnit(); day(v, 'skills_2').trans.push('x'); day(v, 'skills_2').trans_ans.push('x'); has(validate(v), 'cần 2 câu dịch');
});
test('bài nghe 90–130 từ', () => { const u = makeUnit(); u.days[0].transcript = w(150); has(validate(u), 'bài nghe 90–130 từ'); });
test('bài đọc 120–170 từ và trùng transcript', () => {
  const u = makeUnit(); const s = day(u, 'skills_1'); s.reading = w(200); s.transcript = s.reading; has(validate(u), 'bài đọc 120–170 từ');
  const v = makeUnit(); day(v, 'skills_1').transcript = w(100); has(validate(v), 'transcript phải là chính bài đọc');
});
test('phát âm, ngữ pháp, khung viết bắt buộc', () => {
  const a = makeUnit(); delete day(a, 'closer_look_1').pron; has(validate(a), 'pron');
  const b = makeUnit(); day(b, 'closer_look_1').pron.sounds = ['/ʊ/']; has(validate(b), 'pron');
  const c = makeUnit(); day(c, 'closer_look_1').pron.words = [['cook', 0], ['school', 1]]; has(validate(c), 'pron');
  const d = makeUnit(); delete day(d, 'closer_look_2').grammar.rules; has(validate(d), 'grammar');
  const e = makeUnit(); delete day(e, 'skills_2').write_frame.close; has(validate(e), 'write_frame');
});
test('Looking Back 5–6 câu, Project ≥ 4 mục can_do', () => {
  const a = makeUnit(); day(a, 'looking_back').exercises.push({ q: 'x', ans: 'y' }, { q: 'x', ans: 'y' }); has(validate(a), 'exercises');
  const b = makeUnit(); day(b, 'project').can_do.pop(); has(validate(b), 'can_do');
});
test('build gán số ngày liên tục và chỉ thêm audio có thật', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e8-'));
  fs.mkdirSync(path.join(root, 'content')); fs.mkdirSync(path.join(root, 'audio'));
  fs.writeFileSync(path.join(root, 'content/units.json'), JSON.stringify([
    { id: '1', name: 'Leisure time', name_vi: 'Thời gian rảnh rỗi', file: 'u01.json' },
    { id: '2', name: 'Life in the countryside', name_vi: 'Cuộc sống nông thôn', file: 'u02.json' },
    { id: '3', name: 'Teenagers', name_vi: 'Tuổi teen', file: 'u03.json' },
  ]));
  fs.writeFileSync(path.join(root, 'content/u01.json'), JSON.stringify({ days: makeUnit('1').days }));
  fs.writeFileSync(path.join(root, 'content/u02.json'), JSON.stringify({ days: makeUnit('2').days }));
  const r = build(root);
  assert.strictEqual(r.days.length, 16);
  assert.strictEqual(r.days[8].day, 9);
  assert.strictEqual(r.days[8].unit, '2');
  assert.ok(!('audio' in r.days[0]) && !('phrase_audio' in r.days[0]));
  assert.deepStrictEqual(Object.keys(r.units), ['1', '2']);
  const js = fs.readFileSync(path.join(root, 'data.js'), 'utf8');
  assert.match(js, /window\.UNITS = /); assert.match(js, /window\.DAYS = /);
});
test('build từ chối nội dung soạn nhảy cóc (giữ số ngày ổn định cho tiến độ đã lưu)', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e8-'));
  fs.mkdirSync(path.join(root, 'content'));
  fs.writeFileSync(path.join(root, 'content/units.json'), JSON.stringify([
    { id: '1', name: 'A', name_vi: 'A', file: 'u01.json' }, { id: '2', name: 'B', name_vi: 'B', file: 'u02.json' }, { id: '3', name: 'C', name_vi: 'C', file: 'u03.json' }]));
  fs.writeFileSync(path.join(root, 'content/u01.json'), JSON.stringify({ days: makeUnit('1').days }));
  fs.writeFileSync(path.join(root, 'content/u03.json'), JSON.stringify({ days: makeUnit('3').days }));
  assert.throws(() => build(root), /theo thứ tự/);
});
