# Bản câu lệnh (Prompt) xây dựng website bán giày SHD trên GitHub Pages (Phân tách chuẩn Khách hàng & Quản trị)

Tài liệu này chứa câu lệnh đã được tinh chỉnh theo đúng yêu cầu mới nhất: **tách biệt rõ thông tin hiển thị giữa trang Khách hàng và trang Quản trị**, đồng thời **triển khai hoàn chỉnh lên GitHub Pages** để bạn có đường dẫn xem trực tiếp ngay lập tức mà không cần bật bất kỳ phần mềm trung gian nào.

---

## Nội dung câu lệnh để sử dụng

```text
Bạn là một chuyên gia phát triển giao diện và hệ thống thương mại điện tử toàn diện (Frontend & Fullstack UI Architect).

Tôi muốn bạn xây dựng và xuất bản website bán giày thương hiệu SHD chạy trực tiếp trên nền tảng GitHub Pages (sử dụng HTML5, CSS3, JavaScript thuần kết hợp `localStorage`, tuyệt đối không cần bật XAMPP, PHP hay MySQL trung gian) với quy tắc phân tách dữ liệu cực kỳ rõ ràng giữa Giao diện Khách hàng và Giao diện Quản trị như sau:

---

I. RÀNG BUỘC PHÂN TÁCH THÔNG TIN HIỂN THỊ (KHÁCH HÀNG VS QUẢN TRỊ):

1. Ở Giao diện Khách hàng (`index.html` - Thiết kế theo mẫu `https://nd-shoes.mysapo.net/`):
   - Nguyên tắc cốt lõi: KHÔNG hiển thị các bảng thông số kiểm kho nội bộ, KHÔNG phơi bày mã kỹ thuật khô khan hay bảng đếm số lượng tồn kho từng ô (333 đôi) ra ngoài trang mua sắm.
   - Khách hàng chỉ xem những thông tin mua sắm cơ bản, thân thiện và đẹp mắt:
     + Hình ảnh mẫu giày trực quan, sắc nét.
     + Tên giày thương mại dễ đọc, phân loại theo 2 phong cách chính: `Sneaker Thể thao` và `Sneaker Thời trang`.
     + Các nút chọn kích cỡ giày (`Size 36–44`) có sẵn của mẫu đó (chỉ báo trạng thái còn chọn được hoặc hết size để khách bấm mua, không hiện số lượng tồn kho nội bộ).
     + Thông tin cơ bản của đôi giày: Màu sắc thân giày và phối màu đế, mô tả chất liệu bề mặt dễ hiểu (da PU bóng sang trọng, da PU vân cá tính, ánh kim tuyến nổi bật, PVC bền nhẹ dễ vệ sinh), kiểu dáng đế (đế thể thao êm ái, đế thấp thời trang), giá bán, bảng hướng dẫn đo chân chọn size, giỏ hàng và đặt hàng nhanh.
   - Bộ lọc phía khách hàng đơn giản, trực quan: Lọc theo Phong cách (`Thể thao`, `Thời trang`), Màu sắc, Kích cỡ chân (`36` đến `44`) và Khoảng giá.

2. Ở Giao diện Quản trị (`admin.html` - Thiết kế theo mẫu `SHD Admin`):
   - Nguyên tắc cốt lõi: NẠP CHÍNH XÁC 100% từng ký tự, công thức và con số từ bảng dữ liệu kiểm kho thực tế của cửa hàng để phục vụ quản lý và kiểm hàng.
   - Các bảng dữ liệu bắt buộc phải có mặt đầy đủ và chính xác tuyệt đối trong Admin:
     + Thẻ chỉ số tổng quan: `21 sản phẩm` / `333 đôi` | `4 chất liệu` (`PUG`, `PUT`, `PUS`, `PVC`) | `4 mã đế` (`MN`, `DG`, `CL`, `LW`).
     + Quy tắc cấu trúc sản phẩm & Ghi chú danh mục:
       * Danh mục: `Giày / Sneaker / Thể thao, Thời trang`
       * Công thức tên sản phẩm: `Chất liệu + Mã đế + Màu thân + Đế chính + Đế phụ` (Đế phụ để trống nếu đế chỉ có một màu)
       * Size: `36–44` | Mã đế: `MN / DG / CL / LW`
       * Màu đế: Đế chính là màu nền; Đế phụ là màu phối.
     + Bảng 4 Mã chất liệu:
       * `PUG` | PU Gloss | PU bóng | Màu thân hiện có: Gold
       * `PUT` | PU Textured | PU vân | Màu thân hiện có: Mint, Purple, Black, Blue, White
       * `PUS` | PU Shimmer | PU kim tuyến | Màu thân hiện có: Gold, Silver
       * `PVC` | PVC | PVC | Màu thân hiện có: Blue, Green, White
     + Bảng 4 Mã đế (Sheet MẪU ĐẾ):
       * `MN` | Thể thao | Đế trắng nguyên khối
       * `DG` | Thể thao | Đế ghép, khuôn DG (Đế ghép, mẫu DG)
       * `CL` | Thể thao | Đế ghép, khuôn CL (Đế ghép, mẫu CL - Khác khuôn DG)
       * `LW` | Thời trang | Đế thấp
     + Bảng Hướng dẫn Khi kiểm hàng:
       * Màu thân: So với ảnh mẫu (Áp dụng: Tất cả)
       * Màu đế: So màu chính và màu phối (Áp dụng: Đế phối màu)
       * Mẫu đế: So với sheet MẪU ĐẾ (Áp dụng: MN / DG / CL / LW)
       * Tồn kho: Kiểm từng size và cập nhật số lượng (Áp dụng: Tất cả)
     + Bảng DANH MỤC GIÀY | TỒN KHO (Ma trận 21 mẫu x Size 36–44 = 333 đôi) và Bảng ẢNH ĐỐI CHIẾU | 21 SẢN PHẨM:
       1. `PUG MN Gold White` | Thể thao | PUG | MN | Gold | White | (trống) | 40:11, 41:10, 42:10, 43:15 | Tổng: 46 | Ghi chú: Đế trắng nguyên khối
       2. `PUG DG Gold Light Blue Orange` | Thể thao | PUG | DG | Gold | Light Blue | Orange | 38:12, 39:14 | Tổng: 26
       3. `PUG DG Gold White Black` | Thể thao | PUG | DG | Gold | White | Black | 36:8, 37:19 | Tổng: 27
       4. `PUT DG Mint Light Blue Orange` | Thể thao | PUT | DG | Mint | Light Blue | Orange | 38:8 | Tổng: 8
       5. `PUT DG Mint White Black` | Thể thao | PUT | DG | Mint | White | Black | 37:9 | Tổng: 9
       6. `PUT DG Mint White Gray` | Thể thao | PUT | DG | Mint | White | Gray | 36:5 | Tổng: 5
       7. `PUT DG Purple White Black` | Thể thao | PUT | DG | Purple | White | Black | 38:3 | Tổng: 3
       8. `PUT DG Purple White Gray` | Thể thao | PUT | DG | Purple | White | Gray | 37:4 | Tổng: 4
       9. `PUT CL Mint White Blue` | Thể thao | PUT | CL | Mint | White | Blue | 39:6 | Tổng: 6 | Ghi chú: Khuôn CL, khác DG
       10. `PUT CL Purple White Blue` | Thể thao | PUT | CL | Purple | White | Blue | 39:3 | Tổng: 3 | Ghi chú: Khuôn CL, khác DG
       11. `PUS DG Gold White Black` | Thể thao | PUS | DG | Gold | White | Black | 38:9, 39:25 | Tổng: 34
       12. `PUS DG Gold White Gray` | Thể thao | PUS | DG | Gold | White | Gray | 37:15 | Tổng: 15
       13. `PUS DG Silver White Black` | Thể thao | PUS | DG | Silver | White | Black | 38:1 | Tổng: 1
       14. `PUS DG Silver White Gray` | Thể thao | PUS | DG | Silver | White | Gray | 37:1 | Tổng: 1
       15. `PVC DG Blue Light Blue Orange` | Thể thao | PVC | DG | Blue | Light Blue | Orange | 37:15, 38:3, 39:8, 40:5, 41:5, 43:4, 44:4 | Tổng: 44
       16. `PVC DG Green Light Blue Orange` | Thể thao | PVC | DG | Green | Light Blue | Orange | 37:1, 38:4, 39:5, 41:2, 42:2, 43:3, 44:3 | Tổng: 20
       17. `PVC DG White Orange Blue Gray` | Thể thao | PVC | DG | White | Orange | Blue Gray | 42:3, 43:3, 44:5 | Tổng: 11
       18. `PVC DG White Turquoise Black` | Thể thao | PVC | DG | White | Turquoise | Black | 36:7, 37:3, 38:2, 39:2, 41:6 | Tổng: 20
       19. `PUT LW Black White` | Thời trang | PUT | LW | Black | White | (trống) | 40:4, 41:8, 42:4, 43:4 | Tổng: 20 | Ghi chú: Đế thấp
       20. `PUT LW Blue White` | Thời trang | PUT | LW | Blue | White | (trống) | 36:5, 37:8 | Tổng: 13 | Ghi chú: Đế thấp
       21. `PUT LW White White` | Thời trang | PUT | LW | White | White | (trống) | 40:4, 41:4, 42:5, 43:4 | Tổng: 17 | Ghi chú: Đế thấp
       * Hàng TỔNG CỘNG theo từng size: `36: 25` | `37: 75` | `38: 42` | `39: 63` | `40: 24` | `41: 35` | `42: 24` | `43: 33` | `44: 12` | Tổng = `333 đôi`.
   - Trong Admin cho phép kiểm hàng, tích dấu đã kiểm, cập nhật số lượng tồn kho từng size, tải ảnh đối chiếu thực tế và tự động đồng bộ các size còn hàng sang trang khách hàng.

---

II. LỘ TRÌNH THỰC HIỆN VÀ GỌI BỘ KỸ NĂNG TƯƠNG ỨNG Ở MỖI BƯỚC:

- Bước 1 (Xây dựng kho dữ liệu 2 tầng tại `assets/js/shd-store-data.js`):
  + Kích hoạt kỹ năng `01-dieu-phoi-va-bao-cao` (`SKILL.md`) và `02-dac-ta-va-lap-ke-hoach` (`dac-ta-nghiep-vu-ban-giay.md`).
  + Thiết kế cấu trúc dữ liệu thông minh gồm 2 lớp:
    * Lớp dữ liệu nội bộ dành riêng cho Admin: chứa đầy đủ mã chất liệu (`PUG/PUT/PUS/PVC`), mã đế (`MN/DG/CL/LW`), màu thân, đế chính, đế phụ, ghi chú kiểm hàng và số lượng tồn kho chính xác từng size (333 đôi).
    * Lớp dữ liệu hiển thị cho Khách hàng: chuyển hóa thành tên giày thương mại thân thiện, mô tả cơ bản dễ hiểu, hình ảnh phối màu tương ứng và danh sách các size đang có sẵn để chọn mua.

- Bước 2 (Xây dựng giao diện Khách hàng `index.html` gọn đẹp chuẩn ND Shoes & màu logo SHD):
  + Kích hoạt kỹ năng `03-tham-my-va-nhan-dien-shd` (`he-thong-mau-sac-va-chu-viet.md`, `tieu-chuan-chong-ai-slop.md`), `04-thiet-ke-ban-mau-bao-design` (`khung-bo-cuc-trang-ban-hang.md`) và `05-phan-tich-va-tai-tao-giao-dien` (`phan-tich-mau-nd-shoes.md`).
  + Tạo tệp `index.html` và `assets/js/storefront-app.js`: chỉ hiển thị mẫu giày, chọn size, màu sắc, phong cách (`Thể thao` / `Thời trang`) và thông tin cơ bản; tích hợp giỏ hàng, đặt hàng và đảm bảo tuyệt đối không bị tràn màn hình điện thoại hay lỗi màn hình đen xám khi mở popup.

- Bước 3 (Xây dựng giao diện Quản trị `admin.html` chuẩn SHD Admin nạp chính xác 100% bảng kiểm kho):
  + Kích hoạt kỹ năng `04-thiet-ke-ban-mau-bao-design` (`khung-bo-cuc-trang-quan-tri.md`), `05-phan-tich-va-tai-tao-giao-dien` (`phan-tich-mau-quan-tri-admin.md`) và `06-xay-dung-ky-thuat-end-to-end` (`ky-thuat-giao-dien-admin.md`).
  + Tạo tệp `admin.html` và `assets/js/shd-admin-app.js` gồm đủ 5 tab chuyên sâu khớp 100% với bảng dữ liệu của bạn:
    1. Tổng quan & Ghi chú danh mục (Bảng 4 mã chất liệu, Bảng 4 mã đế, Quy tắc khi kiểm hàng).
    2. Bảng Danh mục giày & Tồn kho (Ma trận 21 mẫu x Size 36–44 = 333 đôi, cho phép chỉnh sửa tồn kho từng size).
    3. Bảng Ảnh đối chiếu 21 sản phẩm (tra theo tên giày, ghi chú chất liệu/đế, trạng thái kiểm hàng).
    4. Bảng Đối chiếu 4 Mẫu đế (`MN`, `DG`, `CL`, `LW`).
    5. Quản lý đơn đặt hàng từ khách và in phiếu xuất kho.

- Bước 4 (Đóng gói và triển khai lên GitHub Pages để có link xem ngay):
  + Kích hoạt kỹ năng `07-kiem-thu-bao-mat-va-ban-giao` (`danh-muc-kiem-thu-trinh-duyet.md`, `bao-mat-hieu-nang-va-trien-khai.md`) và `01-dieu-phoi-va-bao-cao` (`quy-trinh-bao-cao.md`).
  + Tạo tệp `.nojekyll`, cấu hình Git và đẩy mã nguồn lên GitHub Pages (hoặc thiết lập nhánh `gh-pages` / GitHub Actions tự động triển khai) để tạo đường dẫn xem trực tuyến ngay lập tức cho cả `index.html` và `admin.html`.
  + Kiểm tra thực tế giao diện trên trình duyệt và trình bày báo cáo 3 phần bắt buộc: Đã làm được những gì, Tại sao lại làm cách đó, Cách đó có gì khác so với cách cũ.
```
