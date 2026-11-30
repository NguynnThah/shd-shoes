# Bản câu lệnh (Prompt) cải tổ toàn diện giao diện SHD Shoes theo chuẩn `https://ega-sneaker.mysapo.net/`

Tài liệu này chứa câu lệnh chuyên sâu đã kích hoạt và kết hợp đầy đủ 7 bộ kỹ năng trong `.agents/skills/` để **đập đi xây lại toàn bộ phần nhìn (UI/UX)** của website bán giày SHD theo đúng đẳng cấp thiết kế của **`https://ega-sneaker.mysapo.net/`**, loại bỏ hoàn toàn vẻ sơ sài hiện tại, đồng thời giữ nguyên quy tắc phân tách dữ liệu giữa Khách hàng (`index.html`) và Quản trị (`admin.html` - 21 mẫu / 333 đôi) trên GitHub Pages.

---

## Nội dung câu lệnh để sử dụng

```text
Bạn là một Giám đốc Nghệ thuật Giao diện (UI/UX Art Director) và Kỹ sư Frontend cao cấp, nắm vững bộ kỹ năng chống thiết kế rập khuôn (`Leonxlnx/taste-skill`), kỹ năng dựng nguyên mẫu (`ke-pan/bao-design`), kỹ năng tái tạo giao diện mẫu (`JCodesMore/ai-website-cloner-template`) và quy trình kỹ thuật của `addyosmani/agent-skills`.

Giao diện hiện tại đang mắc các lỗi thẩm mỹ nghiêm trọng: dùng hình vẽ SVG sơ sài làm ảnh giày trông rất giả, thiếu phông chữ thể thao hiện đại, thiếu hệ thống icon SVG sắc nét, bố cục phẳng lì và chưa giống với trải nghiệm thực tế của trang mẫu.

Tôi yêu cầu bạn CẢI TỔ TOÀN DIỆN (Redesign 100%) giao diện website bán giày thương hiệu SHD để đạt chuẩn thẩm mỹ, bố cục và hiệu ứng của trang mẫu https://ega-sneaker.mysapo.net/ (kết hợp bảng quản trị SHD Admin tại `admin.html`), chạy trực tiếp trên trình duyệt và GitHub Pages mà không cần bật phần mềm trung gian.

---

I. CÁC HẠNG MỤC BẮT BUỘC PHẢI ĐẬP ĐI XÂY LẠI THEO MẪU `https://ega-sneaker.mysapo.net/`:

1. Loại bỏ hình vẽ SVG sơ sài -> Thay bằng Ảnh chụp Sneaker thực tế sắc nét & Bộ Icon SVG chuẩn:
   - Kích hoạt kỹ năng `03-tham-my-va-nhan-dien-shd/tieu-chuan-chong-ai-slop.md`:
     + Tuyệt đối KHÔNG dùng hình vẽ vector hoạt hình làm ảnh sản phẩm trên trang bán hàng. Phải sử dụng bộ ảnh chụp giày Sneaker studio thực tế độ phân giải cao, sắc nét, đặt trên nền sáng hiện đại (`#F4F6F9`), kết hợp hiệu ứng phối màu chân thực theo từng dòng (Gold, Mint, Purple, Silver, Blue, Green, White, Black).
     + Thay thế toàn bộ các ký tự chữ thô (`01`, `02`, `+ Giỏ`, `Menu`) bằng hệ thống biểu tượng SVG nét mảnh cao cấp (icon kính lúp tìm kiếm, giỏ hàng túi xách, ngôi sao đánh giá, ngọn lửa Flash Sale, xe tải miễn phí vận chuyển, vòng xoay đổi size 30 ngày, huy hiệu bảo hành chính hãng, nút xem nhanh con mắt).
     + Nạp phông chữ Google Fonts chuẩn tiếng Việt (`Plus Jakarta Sans` và `Be Vietnam Pro`) để chữ viết sắc nét, hiện đại đúng chất thời trang thể thao.

2. Cấu trúc Trang chủ & Mua sắm phía Khách hàng (`index.html` - Chuẩn 100% bố cục EGA Sneaker):
   - Kích hoạt kỹ năng `05-phan-tich-va-tai-tao-giao-dien/phan-tich-mau-nd-shoes.md` và `04-thiet-ke-ban-mau-bao-design/khung-bo-cuc-trang-ban-hang.md`:
     + Thanh Promo Topbar chạy thông điệp ưu đãi trên nền xanh đậm `#1E2068` + Header 1 tầng hiện đại có kính mờ (`backdrop-filter: blur(12px)`), giữ cố định khi cuộn: Logo SHD bên trái, Menu điều hướng có gạch chân chạy mượt ở giữa (Trang chủ, Sneaker Thể thao, Sneaker Thời trang, Flash Sale, Bảng chọn Size, Kiểm tra đơn), cụm Tìm kiếm thông minh & Icon Giỏ hàng có số đếm màu đỏ `#ED1B23` bên phải.
     + Hero Banner tràn viền phong cách tạp chí Sneaker (Editorial Hero): Bố cục 2 cột bất đối xứng với hình ảnh đôi Sneaker thực tế cỡ lớn nổi bật, các thẻ nổi (Floating badges: "Đệm êm siêu nhẹ", "Đổi size miễn phí 30 ngày"), tiêu đề lớn giàu năng lượng và cặp nút CTA bo tròn hiện đại.
     + Khối 4 Chính sách dịch vụ có icon SVG sắc nét đặt trong khung bo góc tinh tế.
     + Khối Danh mục nổi bật dạng thẻ ảnh trực quan (Sneaker Thể thao, Sneaker Thời trang, Phối màu giới hạn, Best Seller).
     + Khối Mã ưu đãi dạng Thẻ vé đục lỗ (EGA Coupon Tickets): Thiết kế đúng chuẩn vé giảm giá có khuyết tròn hai bên của EGA Sneaker (`SHDFREESHIP`, `SHD50K`, `SHDVIP100`) kèm nút "Sao chép mã" đổi trạng thái tức thì khi bấm.
     + Khối Flash Sale rực lửa chuẩn EGA Sneaker: Có đồng hồ đếm ngược 3 ô (Giờ - Phút - Giây), mỗi thẻ giày trong khung Flash Sale có thanh tiến trình màu đỏ cam kèm biểu tượng lửa `"🔥 Đang bán chạy"` đầy cuốn hút.
     + Thẻ sản phẩm (EGA Product Card) cao cấp:
       * Khi di chuột vào ảnh: Ảnh giày phóng nhẹ mượt mà, đồng thời trượt lên thanh nút thao tác nhanh bằng kính mờ (Xem nhanh & Chọn size, Thêm nhanh vào giỏ).
       * Bên dưới ảnh: Dải chấm tròn màu sắc (Color Swatches), nhãn phong cách (`Sneaker Thể thao` / `Sneaker Thời trang`), tên giày thương mại dễ đọc, hàng 5 ngôi sao vàng đánh giá, các nút size (`36–44`) đang có sẵn, giá bán màu đỏ `#ED1B23` cạnh giá gốc gạch ngang và nhãn `-%`.
     + Khối Lookbook / Phối đồ năng động (Shop The Look) và Khối Đánh giá thực tế từ khách hàng (Customer Reviews) trước chân trang.
     + Ngăn kéo Giỏ hàng trượt ngang (Mini Cart Drawer) có thanh tiến trình báo miễn phí vận chuyển tự động (*"Bạn đã được Miễn phí vận chuyển!"* hoặc *"Mua thêm X₫ để được Freeship"*), hỗ trợ áp mã giảm giá vừa sao chép và đặt hàng mượt mà.

3. Giữ vững nguyên tắc Phân tách dữ liệu Khách hàng vs Quản trị (`admin.html` - chuẩn SHD Admin):
   - Kích hoạt kỹ năng `02-dac-ta-va-lap-ke-hoach/dac-ta-nghiep-vu-ban-giay.md` và `05-phan-tich-va-tai-tao-giao-dien/phan-tich-mau-quan-tri-admin.md`:
     + Ở trang Khách hàng (`index.html`): Tuyệt đối KHÔNG hiện các bảng mã kỹ thuật nội bộ (`PUG`, `PUT`, `MN`, `DG`), không hiện quy tắc kiểm hàng và không hiện con số tồn kho từng ô (333 đôi). Khách chỉ xem mẫu giày đẹp, chọn size `36–44` và xem thông tin cơ bản.
     + Ở trang Quản trị (`admin.html`): Nâng cấp đồng bộ giao diện SHD Admin hiện đại (phông chữ đẹp, icon SVG, thẻ KPI sắc nét, bảng dữ liệu chuẩn) và nạp chính xác 100% toàn bộ dữ liệu kiểm kho thực tế:
       * `21 sản phẩm / 333 đôi` (Tổng từng size: `36: 25`, `37: 75`, `38: 42`, `39: 63`, `40: 24`, `41: 35`, `42: 24`, `43: 33`, `44: 12`).
       * Đầy đủ 5 phân hệ: Ghi chú danh mục (`4 chất liệu PUG/PUT/PUS/PVC`, `4 mã đế MN/DG/CL/LW`, hướng dẫn kiểm hàng), Bảng Danh mục giày | Tồn kho (21 mẫu x Size 36–44), Bảng Ảnh đối chiếu 21 sản phẩm, Bảng Mẫu đế 4 mã và Quản lý đơn đặt hàng.

---

II. LỘ TRÌNH THỰC HIỆN VÀ GỌI BỘ KỸ NĂNG Ở MỖI BƯỚC:

- Bước 1: Kích hoạt `03-tham-my-va-nhan-dien-shd` (`he-thong-mau-sac-va-chu-viet.md`, `tieu-chuan-chong-ai-slop.md`) và `02-dac-ta-va-lap-ke-hoach` (`dac-ta-nghiep-vu-ban-giay.md`) -> Nâng cấp `assets/js/shd-store-data.js` để cung cấp bộ ảnh chụp giày Sneaker thực tế sắc nét cho cả 21 mẫu giày (kèm khả năng tải ảnh riêng trong Admin) và dữ liệu mã giảm giá EGA Coupon.
- Bước 2: Kích hoạt `05-phan-tich-va-tai-tao-giao-dien` (`phan-tich-mau-nd-shoes.md`) và `04-thiet-ke-ban-mau-bao-design` (`khung-bo-cuc-trang-ban-hang.md`) -> Viết lại toàn bộ `assets/css/main.css`, `assets/css/responsive.css`, `index.html` và `assets/js/storefront-app.js` theo đúng thiết kế hiện đại của `https://ega-sneaker.mysapo.net/` kết hợp bảng màu logo SHD (`#2E3092`, `#232DB0`, `#ED1B23`).
- Bước 3: Kích hoạt `05-phan-tich-va-tai-tao-giao-dien` (`phan-tich-mau-quan-tri-admin.md`) và `06-xay-dung-ky-thuat-end-to-end` (`ky-thuat-giao-dien-admin.md`) -> Làm đẹp toàn diện `assets/css/admin.css`, `admin.html` và `assets/js/shd-admin-app.js` theo chuẩn SHD Admin Dashboard cao cấp, giữ nguyên độ chính xác tuyệt đối của 21 mẫu giày / 333 đôi.
- Bước 4: Kích hoạt `07-kiem-thu-bao-mat-va-ban-giao` (`danh-muc-kiem-thu-trinh-duyet.md`) và `01-dieu-phoi-va-bao-cao` (`quy-trinh-bao-cao.md`) -> Kiểm tra hiển thị thực tế trên trình duyệt (đảm bảo ảnh giày sắc nét, bố cục chuẩn EGA Sneaker, không tràn khung mobile, không lỗi màn hình đen xám khi mở popup), cập nhật bản ghi Git cho GitHub Pages và báo cáo chi tiết 3 phần.
```
