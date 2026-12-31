# Tuyển đọc Nghiên cứu Kinh tế

Website chọn paper NBER theo câu hỏi và thiết kế. Kết quả được che cho đến khi người đọc đoán.

Đây là bản demo với một đợt 25 paper (w36061 đến w36085). Mức đánh giá do AI chấm tạm từ abstract.

- `index.html`, `style.css`, `app.js`: giao diện, không cần build
- `scenes.js`: cảnh nền động tự vẽ bằng canvas
- `data/papers.js`: 25 paper, câu hỏi và mức theo tiêu chí
- `data/picks.js`: nội dung sâu của năm bài được chọn
- `fonts/`: Source Serif 4 và Be Vietnam Pro (giấy phép SIL OFL)

Xem trên máy: mở `index.html`. Đưa lên web: Settings, Pages, chọn nhánh `main`, thư mục gốc.

Bản quyền paper thuộc về tác giả. Trang này không thuộc NBER.

Mỗi lần sửa CSS, JS hoặc dữ liệu: tăng số `?v=` trong `index.html` để trình duyệt không dùng bản cũ.
