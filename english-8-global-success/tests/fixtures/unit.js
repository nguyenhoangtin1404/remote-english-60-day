// Unit hợp lệ tối thiểu theo spec §4–§6; test sẽ làm hỏng từng chỗ để kiểm tra validate().
const w = (n) => Array.from({ length: n }, (_, i) => 'word' + i).join(' ');
const six = () => Array.from({ length: 6 }, (_, i) => ['phrase ' + i, 'cụm ' + i]);
function lesson(section, nTrans, extra) {
  return Object.assign({
    section, type: 'lesson', title: 'Bài ' + section, title_en: section,
    phrases: six(), trans: Array(nTrans).fill('Câu tiếng Việt.'), trans_ans: Array(nTrans).fill('An English sentence.'),
    write: 'Viết 3 câu.', speak: 'Nói 30 giây.', transcript: w(100),
    questions: ['Q1?', 'Q2?', 'Q3?'], listen_ans: ['A1', 'A2', 'A3'],
  }, extra || {});
}
function makeUnit(id = '1') {
  const reading = w(150);
  return {
    id,
    days: [
      lesson('getting_started', 3),
      lesson('closer_look_1', 3, { pron: { sounds: ['/ʊ/', '/uː/'], words: [['cook', 0], ['book', 0], ['push', 0], ['school', 1], ['move', 1], ['June', 1]], sentences: ['She likes books.'] } }),
      lesson('closer_look_2', 3, { grammar: { title: 'Verbs + V-ing', rules: ['rule 1'], examples: ['I love reading.'] } }),
      lesson('communication', 2),
      lesson('skills_1', 2, { reading, transcript: reading }),
      lesson('skills_2', 2, { write_frame: { open: 'Hi Sam,', close: 'Bye for now,' } }),
      { section: 'looking_back', type: 'lookingback', title: 'Ôn tập', exercises: Array.from({ length: 5 }, (_, i) => ({ q: 'q' + i, ans: 'a' })) },
      { section: 'project', type: 'project', title: 'Dự án', intro: 'Giới thiệu', steps: ['b1', 'b2'], can_do: ['c1', 'c2', 'c3', 'c4'] },
    ],
  };
}
function makeReview(id = 'R1') {
  return {
    id,
    days: [
      { section: 'review_language', type: 'review', title: 'Language', exercises: Array.from({ length: 8 }, (_, i) => ({ q: 'q' + i, ans: 'a' })) },
      { section: 'review_skills', type: 'review', title: 'Skills', reading: w(150), transcript: w(100), questions: ['Q1?', 'Q2?', 'Q3?'], listen_ans: ['A1', 'A2', 'A3'], write: 'Viết', speak: 'Nói' },
    ],
  };
}
module.exports = { makeUnit, makeReview, w };
