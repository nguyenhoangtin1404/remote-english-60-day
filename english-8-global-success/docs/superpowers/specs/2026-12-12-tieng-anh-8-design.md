# Tiếng Anh 8 – Học mỗi ngày: thiết kế

Ngày: 2026-12-12 · Trạng thái: đã chốt qua trao đổi

## 1. Mục đích

App tự học ở nhà cho học sinh lớp 8, đi song song với SGK *Tiếng Anh 8 – Global Success*
(NXB Giáo dục Việt Nam, chương trình GDPT 2018). Học sinh học tiết nào trên lớp thì mở đúng
bài đó trong app để luyện thêm 15–30 phút.

App được tách từ app *Remote IT English* (repo `remote-english-60-day`), giữ cách học của app đó:
mỗi bài 6 cụm từ → Dịch → Viết → Nói → Nghe, hộp ôn ngắt quãng, chuỗi ngày học, chạy offline,
PWA + APK Android.

## 2. Mục tiêu, không làm, phản mục tiêu

**Mục tiêu**
- Cấu trúc bám sát sách: đủ 12 Unit, 8 phần mỗi Unit, 4 Review; từ vựng, cặp âm, điểm ngữ pháp,
  Everyday English và đề bài lấy đúng theo sách.
- Mỗi ngày 15–30 phút (định mức ở mục 5).
- Tách hẳn khỏi app IT: repo, tên, icon, chỗ lưu tiến độ, bộ nhớ đệm offline, mã ứng dụng Android riêng.

**Không làm**
- Không thay sách giáo khoa, không có phần dành cho giáo viên, không có tài khoản/máy chủ.
- Không chấm tự động bài nói hay bài viết (giống app IT: tự so với gợi ý).

**Phản mục tiêu** (làm thì coi như hỏng dù chạy được)
- Chép nguyên văn hội thoại, bài đọc, bài nghe, hình ảnh hay audio của sách.
- Ví dụ tự viết đi lệch khỏi chủ đề, từ vựng hoặc ngữ pháp của phần sách tương ứng.
- Bài vượt 30 phút, hoặc lời văn kiểu người lớn/dân IT, khó với học sinh 13–14 tuổi.
- Tiến độ app lớp 8 và app IT đè lên nhau.

## 3. Ràng buộc

- **Bản quyền:** khung bài (tên Unit, danh sách từ, cặp âm, điểm ngữ pháp, dạng đề) theo sách;
  mọi câu ví dụ, câu dịch, hội thoại, bài đọc, bài nghe đều viết mới. Không dùng logo, ảnh, audio
  của sách. Ghi rõ trong app: "Tài liệu tự học không chính thức, bám theo chương trình SGK Tiếng Anh 8".
- **Cùng tên miền gốc:** web app IT và app lớp 8 cùng nằm trên `nguyenhoangtin1404.github.io`,
  nên dùng chung localStorage và Cache Storage. App lớp 8 dùng tiền tố riêng `e8gs_`
  (`e8gs_progress_v1`, `e8gs_theme`, cache `e8gs-vN`, `e8gs-audio`).
- **Android:** appId `com.timondlab.tienganh8`, tên "Tiếng Anh 8".
- **Kỹ thuật giữ như app IT:** JS thuần, không build bắt buộc, chạy được qua `file://`, dữ liệu
  bài trong `data.js` (`window.UNITS`, `window.DAYS`).
- **Audio:** giọng đọc tạo bằng ElevenLabs, mp3 mono 64 kb/s như app IT; bản nghe chậm 0.75×.

## 4. Cấu trúc khoá học: mỗi phần sách là một ngày (cách A)

12 Unit × 8 phần + 4 Review × 2 phần = **104 ngày** (≈ 105 tiết/năm của lớp 8).

| Thứ tự | Phần sách | Loại ngày trong app | Bước trọng tâm |
|---|---|---|---|
| 1 | Getting Started | `lesson` | Nghe (hội thoại mở đầu) + từ vựng chủ đề |
| 2 | A Closer Look 1 | `lesson` + phát âm | Cụm từ (từ vựng 2) + cặp âm |
| 3 | A Closer Look 2 | `lesson` | Dịch (điểm ngữ pháp) |
| 4 | Communication | `lesson` | Nói: Everyday English (đóng vai) |
| 5 | Skills 1 | `lesson` + bài đọc | Đọc (~150 từ) rồi nghe lại + Nói |
| 6 | Skills 2 | `lesson` + khung viết | Nghe + Viết theo đề sách |
| 7 | Looking Back | `lookingback` | Ôn thẻ cả Unit + bài tập kiểu sách |
| 8 | Project | `project` | Hướng dẫn dự án + tự chấm "Now I can…" |

Sau Unit 3, 6, 9, 12: `review` gồm 2 ngày **Language** (từ vựng, phát âm, ngữ pháp)
và **Skills** (đọc, nói, nghe, viết).

Lộ trình: 16 nhóm (12 Unit + 4 Review), học sinh mở tự do bất kỳ bài nào (để khớp tiết trên lớp);
màn Hôm nay vẫn gợi ý bài kế tiếp chưa làm.

### Danh sách Unit (theo Book Map)

| Unit | Chủ đề | Ngữ âm | Ngữ pháp | Everyday English (Communication) |
|---|---|---|---|---|
| 1 | Leisure time | /ʊ/ – /uː/ | Verbs of liking/disliking + V-ing / to V | Inviting and accepting invitations |
| 2 | Life in the countryside | /ə/ – /ɪ/ | Comparative forms of adverbs | Giving and responding to compliments |
| 3 | Teenagers | /ʊə/ – /ɔɪ/ | Simple & compound sentences | Making requests |
| 4 | Ethnic groups of Viet Nam | /k/ – /g/ | Yes/No & Wh-questions; countable/uncountable nouns | Giving opinions |
| 5 | Our customs and traditions | /n/ – /ŋ/ | Zero article | Giving advice |
| 6 | Lifestyles | /br/ – /pr/ | Future simple; first conditional | Expressing certainty |
| 7 | Environmental protection | /bl/ – /kl/ | Complex sentences – adverb clauses of time | Asking for clarification |
| 8 | Shopping | /sp/ – /st/ | Adverbs of frequency; present simple for future | Making complaints |
| 9 | Natural disasters | trọng âm từ đuôi -al, -ous | Past continuous | Giving and responding to bad news |
| 10 | Communication in the future | trọng âm từ đuôi -ese, -ee | Prepositions of place & time; possessive pronouns | Interrupting politely |
| 11 | Science and technology | trọng âm câu | Reported speech (statements) | Giving and responding to good news |
| 12 | Life on other planets | ngữ điệu khi liệt kê | Reported speech (questions) | Expressing uncertainty |

Chủ đề 4 kỹ năng (Skills 1 = Đọc + Nói, Skills 2 = Nghe + Viết), theo Book Map:

| Unit | Đọc | Nói | Nghe | Viết |
|---|---|---|---|---|
| 1 | hoạt động rảnh rỗi cùng gia đình | hoạt động rảnh rỗi cùng gia đình | hoạt động rảnh rỗi cùng bạn bè | email về hoạt động rảnh rỗi cùng bạn bè |
| 2 | các mặt của một làng quê Việt Nam | làng / thị trấn nơi ai đó sống | ý kiến của một người về cuộc sống nông thôn | đoạn văn: ai đó thích / không thích gì ở nông thôn |
| 3 | hoạt động câu lạc bộ ở trường | hỏi – đáp về câu lạc bộ ở trường | căng thẳng tuổi teen | đoạn văn: nguyên nhân căng thẳng và cách giải quyết |
| 4 | nhà sàn | kiểu nhà bạn đang sống | cuộc sống trẻ em dân tộc thiểu số | đoạn văn: việc bạn làm để giúp gia đình |
| 5 | một lễ hội địa phương | một sự kiện gia đình | một lễ hội | email khuyên tham gia một lễ hội truyền thống |
| 6 | một lối sống thú vị và cách giữ lối sống truyền thống | giữ gìn lối sống truyền thống | tác động của công nghệ hiện đại lên lối sống | đoạn văn: ưu hoặc nhược điểm của học online |
| 7 | Vườn quốc gia Côn Đảo | Vườn quốc gia Vũ Quang | ô nhiễm nguồn nước | viết thông báo (notice) |
| 8 | lý do người ta đến trung tâm mua sắm | một nơi mua sắm | mua sắm online | đoạn văn: ưu hoặc nhược điểm của một kiểu mua sắm |
| 9 | các loại thiên tai | một trận thiên tai | việc cần làm trước, trong, sau thiên tai | hướng dẫn việc cần làm trước, trong, sau thiên tai |
| 10 | một cách giao tiếp trong tương lai | ưu / nhược điểm của một cách giao tiếp | thông báo về một triển lãm giao tiếp | đoạn văn tả một cách giao tiếp hiện đại |
| 11 | quảng cáo về công nghệ mới | một công nghệ / phát minh | một robot giáo viên | đoạn văn nêu ý kiến: robot có thay giáo viên không |
| 12 | khả năng có sự sống trên hành tinh khác | điều kiện để hành tinh có thể nuôi sống con người | một hành tinh tưởng tượng và sinh vật trên đó | đoạn văn tả sinh vật tưởng tượng ở hành tinh khác |

Độ dài bài viết Skills 2 và Review Skills: **80–100 từ** như sách (tính cả câu mở và câu kết).
Unit 7 (notice): sách không quy định số từ → khung viết đặt mục tiêu riêng 55–75 từ (cả thông báo). Unit 11 (đoạn văn ý kiến): sách yêu cầu 80–100 từ như các Unit khác.
Project: giữ đủ các mục "Now I can…" như sách (Unit 1 có 8 mục).
Review Language phải có đủ 3 mảng: phát âm, từ vựng, ngữ pháp. Review Skills có đủ 4 kỹ năng; dạng bài viết theo đúng sách
(ví dụ Review 2 là viết câu hoàn chỉnh từ gợi ý, không phải đoạn văn).

## 5. Định mức thời gian (15–30 phút/ngày)

| Loại ngày | Cụm từ | Dịch | Viết | Nghe/Đọc | Nói | Bài | Ôn thẻ | Tổng |
|---|---|---|---|---|---|---|---|---|
| Getting Started, A Closer Look 1, 2 | 6 mục · 4′ | 3 câu · 4′ | 3–4 câu · 5′ | 45–60 giây · 4′ | 30–45 giây · 4′ | 21′ | ≤5′ | ~26′ |
| Communication | 4′ | 2 câu · 3′ | hội thoại ngắn · 4′ | 3′ | đóng vai · 4′ | 18′ | ≤5′ | ~23′ |
| Skills 1 | 4′ | 2 câu · 3′ | 2 câu · 3′ | đọc ~150 từ + nghe · 8′ | 4′ | 22′ | ≤5′ | ~27′ |
| Skills 2 | 4′ | 2 câu · 3′ | 80–100 từ, có sẵn câu mở/kết · 10′ | 4′ | 30 giây · 3′ | 24′ | ≤5′ | ~29′ |
| Looking Back | thẻ cả Unit + 5–6 câu bài tập | | | | | 15′ | thay ôn thẻ | ~15′ |
| Project | hướng dẫn + "Now I can…" | | | | | 10′ | ≤5′ | ~15′ |
| Review Language / Skills | | | | | | ~25′ | | ~25′ |

Quy tắc giữ định mức:
- Hộp ôn tối đa **20 thẻ/ngày**; thẻ dư dồn sang hôm sau.
- Đề viết Skills 2 có khung mở/kết sẵn (khoảng 15 từ), học sinh viết phần thân để cả bài đạt 80–100 từ.
- Bài đọc Skills 1 khoảng 150 từ; đọc trước rồi nghe chính bài đó.
- Bài nghe 45–60 giây (≈ 90–130 từ), câu ngắn, từ vựng lớp 8.

## 6. Dữ liệu bài học (`data.js`)

```js
window.UNITS = { "1": "Leisure time", …, "R1": "Review 1", … };   // thứ tự = thứ tự lộ trình
window.DAYS = [ { day, unit, section, type, title, title_en, … }, … ];
```

Trường chung: `day` (1–104), `unit` ("1"… "12", "R1"… "R4"), `section`
(`getting_started`, `closer_look_1`, `closer_look_2`, `communication`, `skills_1`, `skills_2`,
`looking_back`, `project`, `review_language`, `review_skills`), `type`
(`lesson`, `lookingback`, `project`, `review`), `title` (tiếng Việt), `title_en`.

`lesson` (giữ nguyên các trường của app IT, thêm tuỳ chọn):
- `phrases` [6 × [en, vi]], `trans`, `trans_ans`, `write`, `speak`, `transcript`, `questions`,
  `listen_ans`, `audio`, `audio_slow`, `audio_phrases`, `audio_shadow`, `phrase_audio`.
- `pron` (A Closer Look 1): `{ sounds: ["/ʊ/","/uː/"], words: [[word, 0|1], …], sentences: [...] }`
  → hoạt động xếp từ vào cột âm trong bước Cụm từ.
- `grammar` (A Closer Look 2): `{ title, rules: [...], examples: [...] }` → thẻ "Ghi nhớ" trên bước Dịch.
- `reading` (Skills 1): đoạn đọc ~150 từ; `transcript` = chính đoạn đó, bước Nghe hiện "Đọc trước".
- `write_frame` (Skills 2): `{ open: "...", close: "...", target?: "..." }` → khung viết; `target` thay nhãn mục tiêu mặc định "80–100 từ (cả bài, như sách)".
- `pron.label` (tuỳ chọn): tiêu đề riêng cho bài phát âm không phải cặp âm (Unit 9: trọng âm -al / -ous; Unit 10: trọng âm -ese / -ee, cột "nhấn âm cuối / không nhấn âm cuối"; Unit 11: trọng âm câu, cột "thường nhấn / thường không nhấn"; Unit 12: ngữ điệu liệt kê, cột "lên giọng / xuống giọng").
- Transcript: nhãn "X:" đầu dòng chỉ dùng cho người nói (tên có trong danh sách giọng của `scripts/tts-jobs.js` hoặc vai Host / Reporter / Club leader / MC); tiêu đề viết thành dòng riêng kết thúc bằng dấu chấm, vì TTS không đọc nhãn.

`lookingback`: `exercises: [{ q, options?, ans }]` (5–6 câu điền/chọn, kiểu Looking Back) + ôn thẻ của 6 bài trong Unit.

`project`: `intro`, `steps: [...]`, `can_do: [...]` ("Now I can…", tự chấm 1–3 sao, lưu theo Unit).

`review`: `review_language` dùng `exercises`; `review_skills` dùng `reading`, `transcript`,
`questions`, `listen_ans`, `write`, `speak`.

## 7. Thay đổi so với app IT

- Thương hiệu: tên, mô tả, icon, manifest, tiêu đề; bỏ nội dung IT (Pro-tip, Capstone, 8 năng lực IT).
- Khoá lưu/cache/appId riêng (mục 3).
- Lộ trình nhóm theo Unit/Review thay cho Tuần; nhãn "Unit 1 · Leisure time"; bỏ ghi cứng "60 ngày", "tuần 9".
- Loại ngày mới: `lookingback`, `project`, `review`; các trường tuỳ chọn `pron`, `grammar`, `reading`, `write_frame`.
- Hộp ôn: giới hạn 20 thẻ/ngày.
- Tự đánh giá đầu/cuối khoá: thay 8 năng lực IT bằng 4 kỹ năng + 3 mảng ngôn ngữ của sách.
- Ghi chú "Tài liệu tự học không chính thức" ở màn chào và Cài đặt.

## 8. Thứ tự làm

1. Khung app tách riêng + Unit 1 đầy đủ (8 ngày, audio) → người dùng duyệt.
2. Unit 2–12 và 4 Review, mỗi lần 3 Unit + 1 Review (một chủ điểm).
3. README/trang giới thiệu, APK, GitHub Pages (khi đã có repo riêng công khai).

## 9. Các cách đã cân nhắc

**Cách ghép phần sách vào bài**
- **A. Mỗi phần sách một ngày (đã chọn):** khớp từng tiết trên lớp, giữ khung 5 bước; phải cân lại bước cho Communication/Looking Back.
- B. Mỗi Unit một tuần 7 ngày (gộp phần): gọn hơn (84 ngày) nhưng lệch tiết trên lớp, không đạt "bám sát sách".
- C. Mỗi Unit một bài 8 bước: giống sách về hình thức nhưng phá khung 5 bước, bài ~2 giờ.

**Cách tách app**
- **1. Repo mới, sao chép code (đã chọn):** độc lập hoàn toàn; đổi lại phải sửa lỗi chung ở hai nơi.
- 2. Cùng repo, dùng chung lõi: sửa một nơi nhưng phải tái cấu trúc app IT đang chạy, phần dùng chung thực tế ít.
- 3. Cùng repo, thư mục riêng: không đụng app IT nhưng rối về tên, trang giới thiệu và APK thứ hai.

Trong lúc chưa tạo được repo mới (GitHub chặn quyền tạo repo từ phiên làm việc), app được dựng
tạm trong thư mục `english-8-global-success/` trên nhánh làm việc của repo IT, rồi chuyển sang repo riêng.

## 10. Để người làm tự quyết

- Câu chữ ví dụ, hội thoại, bài đọc, bài nghe (trong khuôn mục 3–5).
- Chọn giọng ElevenLabs (1 giọng nữ + 1 giọng nam, tiếng Anh chuẩn, rõ, tốc độ vừa).
- Màu chủ đạo/icon mới (khác app IT để học sinh không nhầm).
- Chi tiết giao diện cho hoạt động phát âm, bài tập Looking Back và "Now I can…".
