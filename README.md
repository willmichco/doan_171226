# KNEAD THE PASTA: website đồ án

Website nhà hàng pasta **KNEAD THE PASTA** của nhóm **THE MINDFULS**.
Giao diện, prototype và hiệu ứng được hoàn thiện từ file Figma *KNEAD THE PASTA | PROTOTYPE WEBSITE* của nhóm.

- Desktop thiết kế theo khung **1440**. Mobile thiết kế theo khung **390 × 844** (iPhone 14, đúng yêu cầu của trường) cho Trang chủ và Đặt bàn.
  Các trang còn lại cũng tự co giãn khi xem trên điện thoại.
- Site tĩnh gồm HTML, CSS và JavaScript thuần: không cần cài đặt, không có bước build, không có backend.
- **UI Style Guide** nằm ngay trên site: [`styleguide.html`](styleguide.html), có link ở cuối mọi trang.

---

## 1. Xem thử trên máy

Cách nhanh nhất là mở trực tiếp `index.html` bằng trình duyệt (Chrome, Edge, Safari hoặc Firefox bản mới).

Nên chạy qua một server nhỏ để mọi hiệu ứng hoạt động giống khi đưa lên mạng:

```bash
cd doan_171226
python3 -m http.server 8000
```

Sau đó mở <http://localhost:8000>.

Nếu dùng VS Code: cài extension **Live Server**, chuột phải `index.html`, chọn *Open with Live Server*.

## 2. Đưa lên mạng miễn phí (GitHub Pages)

1. Vào repo trên GitHub, chọn **Settings → Pages**.
2. Ở *Build and deployment*, chọn **Deploy from a branch**, branch **main**, thư mục **/ (root)**, rồi bấm **Save**.
3. Đợi khoảng 1–2 phút. Link sẽ có dạng `https://<tên-tài-khoản>.github.io/doan_171226/`.

Có thể dùng Netlify hoặc Vercel thay thế: kéo thả cả thư mục vào là chạy.

## 3. Cấu trúc thư mục

```
index.html                 Trang chủ (có bản mobile 390)
menu.html                  Menu: chọn món theo tâm trạng, à la carte, tự làm pasta
experience.html            Trải nghiệm: hành trình, chọn bàn trên sơ đồ, dịch vụ, đánh giá
story.html                 Câu chuyện, về chúng tôi, workshop, đội ngũ, liên hệ
moments.html               Tường ảnh cộng đồng
moments-share.html         Gửi khoảnh khắc (tải ảnh lên)
moments-thanks.html        Cảm ơn sau khi gửi
reservation.html           Đặt bàn bước 1: ngày, số khách, giờ (có bản mobile 390)
reservation-details.html   Đặt bàn bước 2 và 3: chỗ ngồi, dịch vụ, thông tin liên hệ
reservation-success.html   Đặt bàn bước 4: vé xác nhận
styleguide.html            UI Style Guide
assets/css/main.css        Toàn bộ style: design tokens ở đầu file, chia mục rõ ràng
assets/js/main.js          Header, menu mobile, chuyển trang, hiện dần khi cuộn, parallax
assets/js/*.js             Script riêng của từng trang
assets/img/k/              Ảnh lấy từ file Figma của nhóm
assets/img/                Ảnh Unsplash bổ sung (xem CREDITS.md)
assets/brand/              Logo, hình minh hoạ, favicon
```

## 4. User flow / prototype

| Luồng | Các bước |
|---|---|
| **Đặt bàn (luồng chính)** | Trang chủ → form đặt nhanh → *còn chỗ?* → chọn chỗ ngồi và dịch vụ → thông tin liên hệ → vé xác nhận (tải được file lịch `.ics`) |
| Hết chỗ | *còn chỗ?* → **không** → hiện 3 khung giờ gần nhất còn trống → chọn một giờ và tiếp tục |
| Menu | Chọn tâm trạng → làm nổi món phù hợp; xem chi tiết món (popup); tự làm pasta → lưu công thức → đặt bàn kèm công thức |
| Experience | Rê chuột vào số bàn để xem ảnh khu vực → bấm chọn → sang trang đặt bàn với bàn đã chọn sẵn |
| Moments | Lọc ảnh, xem ảnh lớn → *Share your moment* → kéo thả ảnh → trang cảm ơn → ảnh hiện trên tường |
| Story | Form liên hệ có kiểm tra lỗi → thông báo đã gửi |

**Ghi chú cho buổi demo**

- Khung **18:30** và **19:30** luôn báo *hết chỗ*, để thầy cô thấy được nhánh "đề xuất giờ khác".
- Dữ liệu đặt bàn, công thức pasta và ảnh tải lên chỉ lưu tạm trong trình duyệt (`sessionStorage`). Đóng tab là mất.
  Không có dữ liệu nào được gửi đi đâu.
- Mở thẳng trang bước 2 hoặc vé xác nhận mà chưa đặt bàn thì site dùng dữ liệu mẫu (có thông báo).

## 5. Hiệu ứng

Danh sách đầy đủ, easing và thời lượng nằm trong Style Guide, mục *Hiệu ứng*. Tóm tắt:

- **Chuyển trang**: rèm màu olive kéo lên kèm logo, trang mới mở rèm ra.
- **Hover**: nút có lớp màu "dâng lên như bột nở"; card nghiêng thì thẳng lại và nhấc lên; ảnh phóng nhẹ; link có gạch chân chạy.
- **Menu mobile**: burger biến thành dấu ×, menu mở theo hình tròn từ nút, các link lần lượt trượt lên. Đóng bằng × hoặc Esc.
- **Khi cuộn**: nội dung hiện dần, khung pill ở hero tự vẽ, chữ viết tay "tự viết", số liệu tự đếm, ảnh parallax.
- **Trang chủ**: đèn đung đưa, quầng sáng chập chờn.
- Người dùng bật *Reduce motion* trong hệ điều hành sẽ được tắt các chuyển động lớn.

## 6. Khác biệt so với file Figma (nhóm xem và xác nhận giúp)

**Font.** Ramona không có bản web miễn phí nên được thay bằng font có cảm giác gần nhất:
**Rubik** thay Ramona Bold, **Barlow** thay Ramona Light. Chữ viết tay dùng **Mrs Saint Delafield**.
Hiệu ứng "nét in thô" của tiêu đề làm bằng SVG filter.
Nếu nhóm có file font Ramona hợp lệ, chỉ cần đổi biến `--f-display` và `--f-thin` ở đầu `main.css`.

**Sửa nội dung:**
- Giờ viết theo kiểu 24h (`13:30` thay cho `13:30 PM`).
- Giờ mở cửa ghi *Monday – Sunday* (bản cũ ghi *Monday – Friday*, trong khi trang xác nhận có nhắc phụ thu cuối tuần).
- Sửa ngữ pháp: *who feels lost*, *meets the experience*.
- Đoạn văn bị lặp ở trang chủ được viết lại.

**Bổ sung để prototype dùng được thật:**
- Gợi ý món theo tâm trạng ở trang Menu.
- Danh sách 15 món à la carte có giá (đơn vị nghìn đồng).
- Lựa chọn **Pasta Workshop** khi đặt bàn.
- Mục *Visit us* và form liên hệ ở trang Story.
- Tường Moments 16 ảnh có chú thích.

**Ảnh.** Ảnh của nhóm giữ nguyên. Những ô Figma còn trống được bổ sung ảnh Unsplash, xem `CREDITS.md`.

## 7. Đưa bản web vào lại Figma (nếu cần)

Plugin **html.to.design** (miễn phí, có giới hạn số lần import) chuyển trang web đang chạy thành layer Figma:

1. Đưa site lên GitHub Pages (mục 2).
2. Trong Figma, mở *Plugins → html.to.design*, dán link từng trang.
3. Chọn khung **1440** cho desktop và **390** cho mobile (thiết bị xem prototype: iPhone 14, 390 × 844).

## 8. Chỉnh sửa nhanh

- **Màu, font, cỡ chữ, khoảng cách, tốc độ hiệu ứng**: sửa ở mục *1. Tokens* đầu `assets/css/main.css`.
- **Giờ hết chỗ khi demo**: biến `FULL` trong `assets/js/reservation.js`.
- **Nội dung chữ**: sửa trực tiếp trong các file `.html`.
