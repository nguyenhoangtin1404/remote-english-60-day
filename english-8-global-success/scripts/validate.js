// Kiểm tra một Unit/Review theo spec: đúng các phần của sách và nằm trong định mức 15–30 phút.
const UNIT_SECTIONS = ['getting_started', 'closer_look_1', 'closer_look_2', 'communication', 'skills_1', 'skills_2', 'looking_back', 'project'];
const REVIEW_SECTIONS = ['review_language', 'review_skills'];
const TRANS3 = ['getting_started', 'closer_look_1', 'closer_look_2'];
const words = (s) => (String(s || '').match(/\S+/g) || []).length;
const arr = (a, n) => Array.isArray(a) && a.length === n && a.every((x) => String(x || '').trim());

function validate(unit) {
  const e = [], isReview = /^R/.test(unit.id), want = isReview ? REVIEW_SECTIONS : UNIT_SECTIONS;
  const days = unit.days || [];
  if (days.map((d) => d.section).join() !== want.join()) e.push(`Unit ${unit.id}: sai thứ tự phần (cần ${want.join(', ')})`);
  days.forEach((d) => {
    const at = `Unit ${unit.id} · ${d.section}: `, err = (m) => e.push(at + m);
    if (!String(d.title || '').trim()) err('thiếu title');
    if (d.type === 'lesson') {
      if (!(Array.isArray(d.phrases) && d.phrases.length === 6 && d.phrases.every((p) => p && p[0] && p[1]))) err('cần 6 cụm từ [en, vi]');
      const n = TRANS3.includes(d.section) ? 3 : 2;
      if (!arr(d.trans, n) || !arr(d.trans_ans, n)) err(`cần ${n} câu dịch (trans và trans_ans)`);
      if (!arr(d.questions, 3) || !arr(d.listen_ans, 3)) err('cần 3 câu hỏi nghe và 3 đáp án');
      if (!d.write || !d.speak) err('thiếu đề viết hoặc đề nói');
      if (d.section === 'skills_1') {
        const r = words(d.reading); if (r < 120 || r > 170) err(`bài đọc 120–170 từ (hiện ${r})`);
        if (d.transcript !== d.reading) err('transcript phải là chính bài đọc');
      } else { const t = words(d.transcript); if (t < 90 || t > 130) err(`bài nghe 90–130 từ (hiện ${t})`); }
      if (d.section === 'closer_look_1') {
        const p = d.pron, ok = p && Array.isArray(p.sounds) && p.sounds.length === 2 && Array.isArray(p.words) &&
          [0, 1].every((k) => p.words.filter((x) => x[1] === k).length >= 3);
        if (!ok) err('pron cần 2 âm và ít nhất 3 từ cho mỗi âm');
      }
      if (d.section === 'closer_look_2' && !(d.grammar && d.grammar.title && Array.isArray(d.grammar.rules) && d.grammar.rules.length && Array.isArray(d.grammar.examples))) err('grammar cần title, rules, examples');
      if (d.section === 'skills_2' && !(d.write_frame && d.write_frame.open && d.write_frame.close)) err('write_frame cần open và close');
    } else if (d.type === 'lookingback') {
      if (!Array.isArray(d.exercises) || d.exercises.length < 5 || d.exercises.length > 6) err('exercises cần 5–6 câu');
    } else if (d.type === 'project') {
      if (!d.intro || !Array.isArray(d.steps) || d.steps.length < 2) err('project cần intro và ≥ 2 bước');
      if (!Array.isArray(d.can_do) || d.can_do.length < 4) err('can_do cần ≥ 4 mục');
    } else if (d.type === 'review') {
      if (d.section === 'review_language' && !(Array.isArray(d.exercises) && d.exercises.length >= 6 && d.exercises.length <= 10)) err('exercises cần 6–10 câu');
      if (d.section === 'review_skills') {
        const r = words(d.reading), t = words(d.transcript);
        if (r < 120 || r > 170) err(`bài đọc 120–170 từ (hiện ${r})`);
        if (t < 90 || t > 130) err(`bài nghe 90–130 từ (hiện ${t})`);
        if (!arr(d.questions, 3) || !arr(d.listen_ans, 3) || !d.write || !d.speak) err('cần 3 câu hỏi, đáp án, đề viết và đề nói');
      }
    } else err('type không hợp lệ: ' + d.type);
    (d.exercises || []).forEach((x, i) => { if (!x.q || !x.ans || (x.options && !x.options.includes(x.ans))) err(`exercises[${i}] cần q, ans (ans nằm trong options)`); });
  });
  return e;
}
module.exports = { validate, words, UNIT_SECTIONS, REVIEW_SECTIONS };
