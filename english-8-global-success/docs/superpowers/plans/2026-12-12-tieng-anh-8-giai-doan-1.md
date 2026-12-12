# Tiếng Anh 8 – Giai đoạn 1: khung app tách riêng + Unit 1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng app "Tiếng Anh 8 – Học mỗi ngày" tách khỏi app IT, có đủ 4 loại ngày theo sách, và nội dung đầy đủ Unit 1 (8 ngày) để người dùng duyệt.

**Architecture:** Sao chép app IT (JS thuần, `data.js` + `app.js`, chạy qua `file://`) vào thư mục `english-8-global-success/` (tạm, sẽ chuyển sang repo riêng). Nội dung soạn ở `content/*.json`, script `scripts/build-data.js` kiểm tra theo định mức thời gian rồi sinh `data.js`. App đọc `window.UNITS` + `window.DAYS`, nhóm lộ trình theo Unit/Review.

**Tech Stack:** HTML/CSS/JS thuần (ES5 như app IT), Node ≥18 cho script và test (`node --test`), Playwright có sẵn trong máy cho test giao diện.

**Spec:** `english-8-global-success/docs/superpowers/specs/2026-12-12-tieng-anh-8-design.md`

## Global Constraints

- Tiền tố lưu trữ: `e8gs_progress_v1`, `e8gs_theme`, cache `e8gs-v1`, `e8gs-audio`. Không đọc/ghi khoá `eri60_*`.
- appId Android `com.timondlab.tienganh8`, tên app "Tiếng Anh 8", tiêu đề "Tiếng Anh 8 – Học mỗi ngày".
- Ghi chú bắt buộc ở onboarding và Cài đặt: "Tài liệu tự học không chính thức, bám theo chương trình SGK Tiếng Anh 8".
- Không chép nguyên văn hội thoại/bài đọc/bài nghe/hình/audio của sách; ví dụ tự viết, dùng đúng từ vựng – cặp âm – ngữ pháp – dạng đề của phần sách.
- Định mức: bài 15–30 phút; hộp ôn tối đa 20 thẻ/ngày; bài nghe 90–130 từ; bài đọc Skills 1 120–170 từ; khung viết Skills 2 (60–80 từ phần thân).
- Thứ tự phần trong Unit: `getting_started, closer_look_1, closer_look_2, communication, skills_1, skills_2, looking_back, project`; Review: `review_language, review_skills`.
- Audio: **để sau** (người dùng yêu cầu). Mọi bài phải dùng được khi chưa có file audio.

## Review Focus

1. **Chưa có audio** (toàn bộ Unit 1 hiện tại): bài vẫn làm đủ 5 bước, không lỗi console; khung Nghe hiện "Chưa có audio – đọc đoạn văn" và mở sẵn transcript; nút nghe cụm từ dùng giọng trình duyệt.
2. **Tiến độ app IT cùng tên miền** (`eri60_progress_v1` có sẵn trong localStorage): app lớp 8 khởi động trống, không sửa khoá đó.
3. **Nhập nhầm file tiến độ của app IT**: bị từ chối với thông báo rõ; file của app lớp 8 (có `app: "e8gs"`) nhập được.
4. **Mở bài không theo thứ tự** (học theo tiết trên lớp, ví dụ hoàn thành ngày 5 trước): "Bài tiếp theo" ở Hôm nay vẫn là ngày nhỏ nhất chưa xong; lộ trình đánh dấu đúng.
5. **Bài chỉ có 2 câu dịch** (Communication, Skills 1, Skills 2): thanh tiến độ và danh sách "còn thiếu" tính theo `d.trans.length`, không cố định 3.

---

### Task 1: Tách app — sao chép, đổi thương hiệu, khoá lưu riêng

**Files:**
- Create (sao chép từ repo IT): `english-8-global-success/{index.html,style.css,app.js,sw.js,manifest.webmanifest,icon.svg,icon-192.png,icon-512.png,fonts/,scripts/build-www.js,scripts/build-assets.js,package.json,capacitor.config.json,.gitignore}`
- Create: `english-8-global-success/tests/helpers.js`, `english-8-global-success/tests/smoke.test.js`

**Interfaces:**
- Produces: `tests/helpers.js` → `openApp({ seed?: object, preset?: Record<string,string>, hash?: string }) => Promise<{ page, browser, errors: string[] }>` (mở `index.html` qua `file://`, đặt localStorage trước khi tải, gom lỗi console/pageerror).
- Produces: `window.__e8 = { state(), srsDue(), streak(), norm, uses }` (đổi tên từ `window.__eri`).

- [ ] **Step 1: Viết test hỏng** `tests/smoke.test.js`:
  - `app khởi động không lỗi` → `errors` rỗng, `document.title` chứa "Tiếng Anh 8".
  - `không đụng tiến độ app IT` → preset `eri60_progress_v1 = '{"days":{"3":{"done":true}}}'`; sau khi mở và đổi theme: `localStorage.eri60_progress_v1` y nguyên, `__e8.state().days` rỗng, có khoá `e8gs_theme`.
- [ ] **Step 2:** `node --test tests/` → FAIL (chưa có file).
- [ ] **Step 3:** Sao chép file; đổi `KEY`, `THEME_KEY`, `AUDIO_CACHE`, `VER/AUDIO` trong `sw.js`, `appId/appName` trong `capacitor.config.json`, `name/short_name/description/theme_color` trong manifest, `<title>`/meta trong `index.html`, tên package `tieng-anh-8`; thay "Remote IT English"/"English for Remote IT" bằng "Tiếng Anh 8"; đổi màu chủ đạo sang teal (`--primary` trong `style.css`, cả chế độ tối) và icon chữ "8".
- [ ] **Step 4:** `node --test tests/` → PASS.
- [ ] **Step 5:** Commit `Tiếng Anh 8: tách app, đổi thương hiệu và khoá lưu riêng`.

### Task 2: Nội dung dạng nguồn + kiểm tra định mức

**Files:**
- Create: `scripts/build-data.js`, `scripts/validate.js`, `content/units.json`, `tests/content.test.js`, `tests/fixtures/` (unit hợp lệ và các biến thể lỗi)

**Interfaces:**
- `content/units.json`: `[{ "id": "1", "name": "Leisure time", "name_vi": "Thời gian rảnh rỗi", "file": "u01.json" }, …, { "id": "R1", "name": "Review 1", "name_vi": "Ôn tập 1", "file": "r1.json" }]` — thứ tự = thứ tự lộ trình; mục chưa có file bị bỏ qua khi build.
- `content/uNN.json`: `{ "days": [ {section, type, title, title_en, …} × 8 ] }` (Review: × 2), trường theo spec §6.
- `validate(unit: {id, days}) => string[]` (mảng lỗi, rỗng = hợp lệ) trong `scripts/validate.js`.
- `build(root) => { units, days }` trong `scripts/build-data.js`; gán `day` liên tục 1…N, `unit` = id; thêm `audio*`/`phrase_audio` **chỉ khi file tồn tại** trong `audio/`; ghi `data.js` (`window.UNITS`, `window.DAYS`); thoát mã 1 nếu có lỗi.

- [ ] **Step 1: Viết test hỏng** `tests/content.test.js`:
  - fixture hợp lệ → `validate()` trả `[]`.
  - Unit thiếu phần / sai thứ tự `section` → lỗi chứa `"thứ tự phần"`.
  - lesson có 5 cụm từ → lỗi `"cần 6 cụm từ"`.
  - `getting_started` có 2 câu dịch → lỗi `"cần 3 câu dịch"`; `skills_2` có 3 → lỗi `"cần 2 câu dịch"`.
  - transcript 150 từ → lỗi `"bài nghe 90–130 từ"`; `skills_1.reading` 200 từ → lỗi `"bài đọc 120–170 từ"`; `skills_1.transcript !== reading` → lỗi.
  - `closer_look_1` thiếu `pron` hoặc `pron.sounds.length !== 2` hoặc <3 từ mỗi âm → lỗi; `closer_look_2` thiếu `grammar.rules` → lỗi; `skills_2` thiếu `write_frame.open/close` → lỗi.
  - `looking_back.exercises` ngoài 5–6 câu → lỗi; `project.can_do` < 4 → lỗi.
  - `build()` trên fixture 2 unit → `days[8].day === 9`, `days[8].unit === "<id unit 2>"`, không có trường `audio` khi thư mục audio trống.
- [ ] **Step 2:** `node --test tests/content.test.js` → FAIL.
- [ ] **Step 3:** Viết `validate` và `build` (đếm từ bằng `/\S+/g`; số câu dịch: 3 cho `getting_started|closer_look_1|closer_look_2`, 2 cho `communication|skills_1|skills_2`). Thêm script `"data": "node scripts/build-data.js"`, `"test": "node --test tests/"` vào `package.json`.
- [ ] **Step 4:** test → PASS.
- [ ] **Step 5:** Commit.

### Task 3: Lộ trình theo Unit, nhãn, xuất/nhập tiến độ

**Files:** Modify `app.js`; Test `tests/smoke.test.js`

**Interfaces:**
- Consumes: `window.UNITS` (object id → `{name, name_vi}`, thứ tự key = thứ tự lộ trình), `DAYS[i].unit`, `DAYS[i].section`.
- Produces: `unitLabel(id) => string` ("Unit 1 · Leisure time" / "Review 1"); `sectionLabel(section) => string` (Getting Started, A Closer Look 1, …, Review – Language, Review – Skills); `typeLabel` cho `lesson|lookingback|project|review`.

- [ ] **Step 1: Test hỏng:**
  - Lộ trình có tiêu đề nhóm `"Unit 1"` và `"Leisure time"`; số ô = `DAYS.length`; tiêu đề trang không chứa "60".
  - Thanh trên của bài ngày 1 = `"Ngày 1 / " + DAYS.length`; badge chứa `"Getting Started"`.
  - (RF4) seed ngày 5 `done` → Hôm nay gợi ý ngày 1; ô 5 trên lộ trình có lớp `done`.
  - (RF3) nhập file `{days:{"3":{done:true}}}` không có `app` → toast chứa "không phải tiến độ của app Tiếng Anh 8", state không đổi; file xuất ra có `app === "e8gs"` và nhập lại được.
- [ ] **Step 2:** chạy → FAIL.
- [ ] **Step 3:** Thay mọi chỗ dùng `WEEKS`/`d.week`/"60"/`w === 9` trong `renderChrome`, `renderMap`, `renderToday`, `head`, `renderReview`, `importProgress`, `exportProgress`, `renderAssess`; sidebar và lưới nhóm theo `d.unit`; tên file xuất `tien_do_tieng_anh_8_YYYY-MM-DD.json`; `blank()` thêm `app: 'e8gs'`; import yêu cầu `s.app === 'e8gs'` và khoá ngày ≤ `DAYS.length`; chú thích lộ trình: Bài học / Ôn Unit / Dự án / Review.
- [ ] **Step 4:** PASS. **Step 5:** Commit.

### Task 4: Bài học theo phần sách (phát âm, ngữ pháp, bài đọc, khung viết, chưa có audio)

**Files:** Modify `app.js`, `style.css`; Test `tests/smoke.test.js`

**Interfaces:**
- Consumes: trường tuỳ chọn `pron`, `grammar`, `reading`, `write_frame` (spec §6); trạng thái mới `st.pron` (mảng 0/1 theo từng từ), `st.write` giữ như cũ.
- Produces: `dayProgress(d)` cho lesson dùng `filled(st.trans, d.trans.length)`; với `closer_look_1` bước "Cụm từ" xong khi đã nghe **và** xếp đúng ≥ một nửa số từ phát âm.

- [ ] **Step 1: Test hỏng:**
  - (RF1) ngày không có `audio` → không có phần tử `audio` rỗng `src`, có chữ "Chưa có audio", transcript mở sẵn (`#ts.open`), không lỗi console.
  - (RF5) ngày có 2 câu dịch: điền 2 câu → `dayProgress` bước Dịch xong; sheet "còn thiếu" không nhắc "câu 3".
  - `closer_look_1`: có bảng 2 cột âm; chọn cột cho từ → nút được tô `ok`/`bad`; lưu vào `st.pron`.
  - `closer_look_2`: thẻ "Ghi nhớ" hiển thị `grammar.title` và các `rules`, nằm trước ô dịch.
  - `skills_1`: khung bước 5 có tiêu đề "Đọc rồi nghe", hiện `reading` trước câu hỏi.
  - `skills_2`: ô viết có sẵn `write_frame.open` ở đầu và `close` ở cuối khi `st.write` trống; bộ đếm hiện mục tiêu "60–80 từ".
  - thời gian ở đầu bài: "Khoảng 25 phút" (getting_started/closer_look), "20 phút" (communication), "25 phút" (skills_1/2).
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Sửa `renderLesson`, `dayProgress`, `missing`; khi thiếu `audio_phrases` ẩn khối "Bài đọc cả nhóm"; khi thiếu `audio` thay trình phát bằng ghi chú. Gợi ý viết: "dùng ít nhất 3 từ/cụm từ hôm nay".
- [ ] **Step 4:** PASS. **Step 5:** Commit.

### Task 5: Ngày Looking Back, Project, Review

**Files:** Modify `app.js`, `style.css`; Test `tests/smoke.test.js`

**Interfaces:**
- Consumes: `exercises: [{q, options?: string[], ans: string}]`, `intro`, `steps: string[]`, `can_do: string[]`, `reading`, `transcript`, `questions`, `listen_ans`, `write`, `speak`.
- Produces: `renderLookingBack(d)`, `renderProject(d)`, `renderReviewDay(d)` (thay `renderReview`/`renderRest` cũ; xoá Pro-tip/Capstone); `exerciseBlock(d, key) => html` + `bindExercises(d, key)` dùng chung (câu có `options` → nút chọn; không có → ô nhập, chấm bằng `norm()` so với `ans`); trạng thái `st.ex` (mảng câu trả lời), `st.can` (mảng sao 1–3).
- `dayProgress`: lookingback = [Bài tập: đã làm hết, Ôn thẻ: đã mở và chấm ≥ 1 thẻ]; project = [Dự án: đã đánh dấu làm xong, Now I can: chấm hết]; review_language = [Bài tập]; review_skills = [Đọc/Nghe, Viết, Nói].

- [ ] **Step 1: Test hỏng:** mỗi loại render không lỗi; Looking Back hiện đúng số câu của `exercises` và flashcard gồm toàn bộ cụm từ của 6 bài trong cùng `unit`; trả lời đúng → câu tô `ok`; Project: chấm đủ sao `can_do` → bước "Now I can" xong; Review Skills có đủ 3 bước.
- [ ] **Step 2:** FAIL. **Step 3:** Viết. **Step 4:** PASS. **Step 5:** Commit.

### Task 6: Giới hạn ôn 20 thẻ, tự đánh giá, lời văn cho học sinh

**Files:** Modify `app.js`; Test `tests/smoke.test.js`

**Interfaces:** `SRS_DAILY_MAX = 20`; `srsDue()` trả tối đa 20 khoá, ưu tiên hộp thấp rồi ngày nhỏ; `SKILLS` mới = `['Nghe hiểu', 'Nói', 'Đọc hiểu', 'Viết', 'Từ vựng', 'Ngữ pháp', 'Phát âm']`.

- [ ] **Step 1: Test hỏng:** seed 30 thẻ đến hạn → `__e8.srsDue().length === 20`, badge tab Ôn tập hiện 20; trang tự đánh giá có 7 dòng; onboarding và workflow nói "15–30 phút", có câu ghi chú "Tài liệu tự học không chính thức"; Cài đặt có ghi chú đó.
- [ ] **Step 2:** FAIL. **Step 3:** Viết; sửa lời văn onboarding/Hôm nay/Cài đặt cho học sinh (xưng "bạn", câu ngắn). **Step 4:** PASS. **Step 5:** Commit.

### Task 7: Nội dung Unit 1 – Leisure time (8 ngày)

**Files:** Create `content/u01.json`; regenerate `data.js`

Nguồn khung (SGK tr. 8–17): từ vựng hoạt động rảnh rỗi (doing DIY, doing puzzles, surfing the net, cooking, playing sport, messaging friends…); cụm thích/ghét (be fond of, be keen on, be interested in, be crazy about, be into); /ʊ/ – /uː/; verbs of liking/disliking + V-ing / to V (love, like, hate, prefer: cả hai; enjoy, fancy, detest, dislike: chỉ V-ing); Everyday English mời và nhận lời mời (Would you like to…? / I'd love to. / Do you fancy…? / That's great.); hoạt động của teen các nước; đọc về hoạt động cùng gia đình; nghe về hoạt động cùng bạn bè; email 80–100 từ cho bạn qua thư (khung "Hi …, It's nice to hear from you again. Let me tell you about…" / "Bye for now,"); Project: khảo sát thời gian rảnh; Now I can… (8 mục).

- [ ] **Step 1:** Soạn `u01.json` (câu ví dụ, hội thoại, bài đọc, bài nghe đều tự viết, nhân vật mới).
- [ ] **Step 2:** `npm run data` → không lỗi; `npm test` → PASS.
- [ ] **Step 3:** Commit.

### Task 8: Kiểm tra trên trình duyệt và bàn giao

- [ ] **Step 1:** Chụp màn hình (điện thoại 390×844, 1×) Hôm nay, Lộ trình, ngày 1, 2, 3, 6, 7, 8, ở cả chế độ sáng/tối; xem bằng mắt, sửa lỗi bố cục.
- [ ] **Step 2:** `npm test` → PASS; commit, push nhánh làm việc.

## Để giai đoạn sau (kế hoạch riêng)

- Audio (ElevenLabs) cho Unit 1 và các Unit sau — khi người dùng cung cấp khoá.
- Unit 2–12 + Review 1–4, mỗi lần một chủ điểm (3 Unit + 1 Review).
- Chuyển sang repo `english-8-global-success`, bật GitHub Pages, tạo dự án Android (`npx cap add android`), README.
