// Sinh data.js từ content/: kiểm tra từng Unit, đánh số ngày liên tục, gắn audio nếu file đã có.
// Chạy: npm run data
const fs = require('fs'), path = require('path');
const { validate } = require('./validate');

// Tên gốc của file audio cho 1 ngày, dùng chung với scripts/tts-jobs.js.
function audioBase(unit, section) { return 'u' + String(unit).toLowerCase() + '-' + section; }
function audioFor(root, d) {
  const base = audioBase(d.unit, d.section), out = {};
  const has = (rel) => fs.existsSync(path.join(root, rel)) ? rel : null;
  const a = has(`audio/listening/${base}.mp3`); if (a) out.audio = a;
  const s = has(`audio/listening_slow/${base}.mp3`); if (s) out.audio_slow = s;
  const p = has(`audio/phrases/${base}.mp3`); if (p) out.audio_phrases = p;
  const sh = has(`audio/phrases_shadowing/${base}.mp3`); if (sh) out.audio_shadow = sh;
  if (d.phrases) { const each = d.phrases.map((_, i) => has(`audio/phrase/${base}-p${i + 1}.mp3`)); if (each.every(Boolean)) out.phrase_audio = each; }
  return out;
}

function build(root) {
  const list = JSON.parse(fs.readFileSync(path.join(root, 'content/units.json'), 'utf8'));
  const units = {}, days = [], errors = [];
  let gap = null;
  list.forEach((u) => {
    const f = path.join(root, 'content', u.file);
    if (!fs.existsSync(f)) { gap = gap || u.id; return; }
    if (gap) throw new Error(`Phải soạn theo thứ tự lộ trình: ${u.id} đã có nhưng ${gap} chưa có (số ngày đã lưu sẽ bị lệch).`);
    const src = JSON.parse(fs.readFileSync(f, 'utf8'));
    errors.push(...validate({ id: u.id, days: src.days }));
    units[u.id] = { name: u.name, name_vi: u.name_vi };
    src.days.forEach((d) => { const x = Object.assign({ day: days.length + 1, unit: u.id }, d); days.push(Object.assign(x, audioFor(root, x))); });
  });
  if (errors.length) throw new Error('Nội dung chưa hợp lệ:\n- ' + errors.join('\n- '));
  fs.writeFileSync(path.join(root, 'data.js'), '/* TỰ SINH từ content/ bằng scripts/build-data.js — đừng sửa tay. */\n' +
    'window.UNITS = ' + JSON.stringify(units) + ';\nwindow.DAYS = ' + JSON.stringify(days, null, 1) + ';\n');
  return { units, days };
}
module.exports = { build, audioBase };

if (require.main === module) {
  try { const r = build(path.join(__dirname, '..')); console.log('data.js: ' + Object.keys(r.units).length + ' unit/review, ' + r.days.length + ' ngày'); }
  catch (e) { console.error(e.message); process.exit(1); }
}
