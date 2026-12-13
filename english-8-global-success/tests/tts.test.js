const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { speakable, parseScript, jobs } = require('../scripts/tts-jobs');
const { build } = require('../scripts/build-data');
const { makeUnit, makeReview } = require('./fixtures/unit');

test('cụm từ đọc được: bỏ ký hiệu ngữ pháp, ngoặc, dấu …', () => {
  assert.strictEqual(speakable('be fond of + V-ing'), 'be fond of');
  assert.strictEqual(speakable('love / like + V-ing / to V'), 'love, like');
  assert.strictEqual(speakable('do DIY (do-it-yourself)'), 'do DIY');
  assert.strictEqual(speakable('Would you like to + V…?'), 'Would you like to?');
  assert.strictEqual(speakable('go for a walk around…'), 'go for a walk around');
  assert.strictEqual(speakable("It's nice to hear from you again."), "It's nice to hear from you again.");
  assert.strictEqual(speakable('…; however, …'), 'however');
  assert.strictEqual(speakable('…, so …'), 'so');
});

test('hội thoại: tách người nói, không đọc tên, đổi giọng nam/nữ', () => {
  const p = parseScript('Nam: Hi Emma!\nEmma: Hi Nam.\nNam: Bye.');
  assert.deepStrictEqual(p.map((x) => [x.voice, x.text]), [['m', 'Hi Emma!'], ['f', 'Hi Nam.'], ['m', 'Bye.']]);
  const r = parseScript('Reporter: Hi Leo.\nLeo: Hi.');
  assert.notStrictEqual(r[0].voice, r[1].voice);
  assert.strictEqual(r[1].voice, 'm');
});

test('lời tự giới thiệu kiểu "Mia, 14, Australia:" đọc cả phần giới thiệu', () => {
  const p = parseScript('Mia, 14, Australia: I surf.\nArjun, 13, India: I fly kites.');
  assert.deepStrictEqual(p.map((x) => [x.voice, x.text]),
    [['f', 'Mia, 14, Australia.'], ['f', 'I surf.'], ['m', 'Arjun, 13, India.'], ['m', 'I fly kites.']]);
});

test('độc thoại không có tên: đoán giọng theo "I\'m …" / "My name is …"', () => {
  assert.strictEqual(parseScript("Hi, I'm Linh. I like books.")[0].voice, 'f');
  assert.strictEqual(parseScript('My name is Duc, and I live in Hue.')[0].voice, 'm');
  assert.strictEqual(parseScript('Some text.')[0].voice, 'f');
});

test('tên file audio khớp với build-data: tạo đủ file thì mọi bài học đều có audio', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'e8tts-'));
  fs.mkdirSync(path.join(root, 'content'));
  fs.writeFileSync(path.join(root, 'content/units.json'), JSON.stringify([
    { id: '1', name: 'A', name_vi: 'A', file: 'u01.json' }, { id: 'R1', name: 'R', name_vi: 'R', file: 'r1.json' }]));
  fs.writeFileSync(path.join(root, 'content/u01.json'), JSON.stringify({ days: makeUnit('1').days }));
  fs.writeFileSync(path.join(root, 'content/r1.json'), JSON.stringify({ days: makeReview('R1').days }));
  const js = jobs(root);
  assert.ok(js.length > 0);
  js.forEach((j) => { assert.ok(j.parts.length > 0 && j.parts.every((p) => p.text && /^[mf]$/.test(p.voice)), j.out); });
  js.forEach((j) => { fs.mkdirSync(path.dirname(path.join(root, j.out)), { recursive: true }); fs.writeFileSync(path.join(root, j.out), ''); });
  const { days } = build(root);
  days.filter((d) => d.type === 'lesson').forEach((d) => {
    ['audio', 'audio_slow', 'audio_phrases', 'audio_shadow'].forEach((k) => assert.ok(d[k], d.section + ' thiếu ' + k));
    assert.strictEqual(d.phrase_audio.length, 6);
  });
  const rs = days.find((d) => d.section === 'review_skills');
  assert.ok(rs.audio && rs.audio_slow, 'review_skills thiếu audio');
  assert.ok(js.filter((j) => j.out.includes('listening_slow')).every((j) => j.rate < 0));
});

test('audio/tts-jobs.json đã cập nhật theo nội dung (chạy: npm run tts:jobs)', () => {
  const root = path.join(__dirname, '..');
  const saved = JSON.parse(fs.readFileSync(path.join(root, 'audio/tts-jobs.json'), 'utf8'));
  assert.deepStrictEqual(saved, jobs(root));
});

test('nội dung thật: nhãn "X:" đầu dòng transcript là người nói (tên quen hoặc vai), không phải tiêu đề bị TTS bỏ qua', () => {
  const { genderOf } = require('../scripts/tts-jobs');
  const ROLES = ['Host', 'Reporter', 'Club leader', 'MC'];
  const dir = path.join(__dirname, '..', 'content'), bad = [];
  fs.readdirSync(dir).filter((f) => f !== 'units.json').forEach((f) => {
    JSON.parse(fs.readFileSync(path.join(dir, f))).days.forEach((d) => String(d.transcript || '').split('\n').forEach((l) => {
      const m = /^([A-Z][^:]{0,40}):\s+/.exec(l.trim());
      if (m && !ROLES.includes(m[1]) && !genderOf(m[1])) bad.push(f + ' ' + d.section + ': ' + m[1]);
    }));
  });
  assert.deepStrictEqual(bad, []);
});
