# Ôn thi lái xe

App luyện thi cho hạng A1 và B, gồm 600 câu lý thuyết và 120 tình
huống mô phỏng.

```sh
pnpm install
pnpm dev        # http://localhost:6600
pnpm test
```

Mỗi lượt học bắt đầu từ đầu và không lưu kết quả. Trình duyệt chỉ nhớ hạng bằng
đang chọn.

## Deploy

```sh
vercel deploy --prod
```

Chỉ deploy bằng CLI từ máy đã có đủ video. Push lên GitHub không tự deploy
(`git.deploymentEnabled` trong `vercel.json`), vì bản build từ git không có video.

## Data

| File | Nguồn |
| --- | --- |
| `src/data/questions.json`, `public/questions/` | Tách từ PDF 600 câu hỏi của Cục CSGT (2025) bằng `scripts/extract-questions.py` |
| `src/data/critical-questions.json` | 60 câu điểm liệt của ô tô, Phụ lục 3 công văn 2262/CSGT-P5 |
| `src/data/motorbike-questions.json` | Câu hỏi và câu điểm liệt của A1, A (Phụ lục 1) và B1 (Phụ lục 2, chưa dùng) |
| `src/data/notes.json` | Mẹo nhớ tự soạn, dựa trên câu hỏi, đáp án và hình của chính bộ đề. Mỗi nhóm gồm các câu dễ lẫn với nhau |
| `src/data/experiences.json` | Kinh nghiệm đi học lái xe, hiện ở tab Chia sẻ. `licence` là hạng của bài; hạng chưa có bài thì tab bị khoá |
| `src/data/simulations.json` | Tên và chương của 120 tình huống lấy từ thithulaixe.vn, mốc chấm điểm từ taplai.com |

## Video mô phỏng

```sh
python3 scripts/download-simulations.py
```

Script tải 120 video (khoảng 600 MB) vào `public/simulations/<số tình huống>.webm`
và ghi mốc chấm điểm vào `src/data/simulations.json`. Chạy lại thì bỏ qua file đã
có.

- Video lấy từ thithulaixe.vn. Git bỏ qua các file này vì quá nặng.
- Chưa tải video thì tab Mô phỏng bị khoá. Tải xong thì chạy lại `pnpm dev`.
- `window` là khoảng chấm điểm, tính bằng giây của chính video đó, lấy từ
  taplai.com. Khoảng này chia đều thành 5 phần, ứng với 5, 4, 3, 2, 1 điểm.
- Không dùng mốc của thithulaixe.vn: từ khoảng tình huống 11 trở đi, mốc ở đó
  không khớp với lúc nguy hiểm xảy ra trong video.

Khi mở một chương hoặc lượt ngẫu nhiên, app tải trước lần lượt mọi video của lượt đó.

## Các hạng bằng

App hiện chỉ có A1 và B, khai báo trong `src/lib/licence.ts`. Bảng dưới giữ số
liệu của mọi hạng theo công văn 2262/CSGT-P5 để thêm sau này. Mỗi đề có thêm 1 câu điểm liệt, đã tính trong cột "Đề".

| Hạng | Học | Điểm liệt | Đề | Ch.1 | Ch.2 | Ch.3 | Ch.4 | Ch.5 | Ch.6 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1, A | 250 | 20 | 25 | 8 | 1 | 1 | 0 | 8 | 6 |
| B1 | 300 | 30 | 25 | 8 | 1 | 1 (chung ch.4) | | 8 | 6 |
| B | 600 | 60 | 30 | 8 | 1 | 1 | 1 | 9 | 9 |
| C1 | 600 | 60 | 35 | 10 | 1 | 2 | 1 | 10 | 10 |
| C | 600 | 60 | 40 | 10 | 1 | 2 | 1 | 14 | 11 |
| D1, D2, D và E (BE, C1E, CE, D1E, D2E, DE) | 600 | 60 | 45 | 10 | 1 | 2 | 1 | 16 | 14 |

Tuổi tối thiểu theo khoản 1 Điều 59 Luật Trật tự, an toàn giao thông
đường bộ 2024: 18 tuổi cho A1, A, B1, B, C1; 21 cho C, BE; 24 cho D1, D2, C1E,
CE; 27 cho D, D1E, D2E, DE.

Lượt ngẫu nhiên bốc theo bảng này và xếp theo số thứ tự câu, nên lý thuyết ra
trước, rồi tới biển báo, rồi sa hình. A1, A và B1 không có phần mô phỏng.

## Thi thử

Đề bốc giống phần luyện tập, nhưng chỉ hiện đúng sai và điểm sau khi bấm "Nộp
bài". Xem lại xong thì bấm "Kết thúc" để về trang danh sách.

App không báo đậu hay rớt. Mức đạt để tham khảo:

- Lý thuyết: A1 đạt từ 21/25 câu, B đạt từ 27/30 câu, không được sai câu điểm liệt.
- Mô phỏng: 10 tình huống, đạt từ 35/50 điểm.

Đồng hồ đếm ngược: lý thuyết A1 19 phút, B 20 phút, mô phỏng 10 phút. Hết giờ thì
app tự nộp bài.

Cần tra thêm thời gian và điểm đạt khi thêm hạng khác.
