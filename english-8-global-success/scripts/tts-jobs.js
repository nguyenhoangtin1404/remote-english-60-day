// Danh sách file audio cần tạo bằng giọng đọc (TTS) từ content/.
// Chạy: npm run tts:jobs  → ghi audio/tts-jobs.json; scripts/tts-windows.ps1 đọc file này để tạo mp3 trên Windows.
const fs = require('fs'), path = require('path');
const { audioBase } = require('./build-data');

// Giới tính giọng theo tên nhân vật hay gặp trong sách; tên lạ thì chọn giọng khác người vừa nói.
const MALE = ['nam', 'huy', 'leo', 'arjun', 'duc', 'tom', 'mark', 'minh', 'phong', 'eric', 'alex', 'sam', 'nick', 'khang', 'quan', 'tuan', 'long', 'kien', 'hung', 'peter', 'kenji', 'diego', 'max', 'khoa', 'duy', 'ben', 'bao', 'dad', 'father', 'grandpa', 'mr'];
const FEMALE = ['emma', 'anna', 'mia', 'hoa', 'linh', 'trang', 'mai', 'lan', 'ann', 'sakura', 'vy', 'mi', 'nga', 'ha', 'thu', 'lucy', 'amy', 'hana', 'lien', 'sophie', 'yuki', 'min-ji', 'thao', 'nga', 'hanh', 'mum', 'mother', 'grandma', 'mrs', 'ms'];
function genderOf(name) {
  const n = String(name || '').toLowerCase().split(/[\s,]/)[0];
  return MALE.includes(n) ? 'm' : FEMALE.includes(n) ? 'f' : null;
}

// Cụm từ trong thẻ có ký hiệu ngữ pháp ("+ V-ing", "/ to V", "…") → câu đọc được.
function speakable(en) {
  return String(en)
    .replace(/\([^)]*\)/g, '')
    .replace(/\+\s*V(-ing)?(\s*\/\s*to V)?/g, '')
    .replace(/…|\.\.\./g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([?.!,])/g, '$1')
    .replace(/^[,;\s]+|[,;\s]+$/g, '')
    .trim();
}

// Transcript → các đoạn [{voice:'m'|'f', text}], không đọc tên người nói; nhãn kiểu "Mia, 14, Australia:" thì đọc như lời giới thiệu.
function parseScript(text) {
  const lines = String(text).split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const m = /^([A-Z][^:]{0,40}):\s+(.+)$/.exec(line);
    return m ? { name: m[1].split(',')[0].trim(), intro: m[1].includes(',') ? m[1].trim() + '.' : null, body: m[2] } : { name: null, body: line };
  });
  // Lượt 1: tên quen → theo bảng; tên lạ (vd "Reporter") → giọng đang ít người dùng hơn để nghe phân biệt.
  const voices = {};
  lines.forEach((l) => { if (l.name && !(l.name in voices)) voices[l.name] = genderOf(l.name); });
  Object.keys(voices).forEach((n) => {
    if (voices[n]) return;
    const used = Object.values(voices), f = used.filter((v) => v === 'f').length, m = used.filter((v) => v === 'm').length;
    voices[n] = f <= m ? 'f' : 'm';
  });
  // Lượt 2: dựng các đoạn; đoạn không có tên nói tiếp giọng trước đó (độc thoại thì đoán qua "I'm …").
  const out = [];
  let last = null;
  lines.forEach((l) => {
    let voice;
    if (l.name) voice = voices[l.name];
    else { const who = /(?:I'm|I am|My name is)\s+([A-Z][a-z]+)/.exec(l.body); voice = last || genderOf(who && who[1]) || 'f'; }
    if (l.intro) out.push({ voice, text: l.intro });
    out.push({ voice, text: l.body });
    last = voice;
  });
  return out;
}

const PAUSE = { line: 600, phrase: 1200, shadow: 2500 };
const SLOW_RATE = -3;   // System.Speech: -10 … 10

function dayJobs(unit, d) {
  const base = audioBase(unit, d.section), js = [];
  if (d.transcript) {
    const parts = parseScript(d.transcript).map((p) => Object.assign(p, { pause: PAUSE.line }));
    js.push({ out: `audio/listening/${base}.mp3`, rate: 0, parts });
    js.push({ out: `audio/listening_slow/${base}.mp3`, rate: SLOW_RATE, parts });
  }
  if (Array.isArray(d.phrases) && d.phrases.length) {
    const say = d.phrases.map((p) => speakable(p[0]));
    js.push({ out: `audio/phrases/${base}.mp3`, rate: 0, parts: say.map((t) => ({ voice: 'f', text: t, pause: PAUSE.phrase })) });
    js.push({ out: `audio/phrases_shadowing/${base}.mp3`, rate: 0,
      parts: [].concat(...say.map((t) => [{ voice: 'f', text: t, pause: PAUSE.shadow }, { voice: 'f', text: t, pause: PAUSE.shadow }])) });
    say.forEach((t, i) => js.push({ out: `audio/phrase/${base}-p${i + 1}.mp3`, rate: 0, parts: [{ voice: 'f', text: t, pause: 0 }] }));
  }
  return js;
}

function jobs(root) {
  const list = JSON.parse(fs.readFileSync(path.join(root, 'content/units.json'), 'utf8'));
  const out = [];
  for (const u of list) {
    const f = path.join(root, 'content', u.file);
    if (!fs.existsSync(f)) break;   // build-data đã bắt soạn theo thứ tự
    JSON.parse(fs.readFileSync(f, 'utf8')).days.forEach((d) => out.push(...dayJobs(u.id, d)));
  }
  return out;
}

module.exports = { speakable, parseScript, jobs, genderOf };

if (require.main === module) {
  const root = path.join(__dirname, '..'), js = jobs(root);
  fs.mkdirSync(path.join(root, 'audio'), { recursive: true });
  fs.writeFileSync(path.join(root, 'audio/tts-jobs.json'), JSON.stringify(js, null, 1) + '\n');
  console.log('audio/tts-jobs.json: ' + js.length + ' file audio');
}
