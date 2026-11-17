# Hệ thống màu sắc thương hiệu SHD và quy chuẩn chữ viết

Tài liệu này quy định các thông số thiết kế chuẩn mực được trích xuất trực tiếp từ tệp ảnh logo `assets/brand/shd-logo.png` để áp dụng thống nhất trên cả trang bán hàng và trang quản trị.

## 1. Bảng màu nhận diện thương hiệu trích xuất từ logo SHD

### 1.1. Nhóm màu thương hiệu cốt lõi (Brand colors)

| Tên gọi vai trò | Mã màu HEX | Giá trị RGB | Nguồn từ logo SHD | Ứng dụng cụ thể trên giao diện |
| :--- | :--- | :--- | :--- | :--- |
| **Xanh chàm đỉnh núi (Primary)** | `#2E3092` | `46, 48, 146` | Mảng màu chính của đỉnh núi SHD | Thanh điều hướng chính, tiêu đề lớn, thanh bên trang quản trị, nút chức năng thứ cấp, chân trang. |
| **Xanh chàm đậm (Primary dark)** | `#1E2068` | `30, 32, 104` | Sắc độ tối của mảng núi | Trạng thái nhấn hoặc di chuột của các khối màu xanh chủ đạo, nền thanh trên cùng. |
| **Xanh coban đường viền (Secondary)** | `#232DB0` | `35, 45, 176` | Đường viền sắc nét bao quanh dãy núi | Đường viền ô đang chọn, liên kết văn bản, biểu tượng điểm nhấn, đường biểu đồ tăng trưởng. |
| **Đỏ thể thao SHD (Accent / CTA)** | `#ED1B23` | `237, 27, 35` | Chữ SHD đỏ rực ở tâm logo | Nút mua ngay, thêm vào giỏ hàng, nhãn phần trăm giảm giá, giá khuyến mãi, thông báo số lượng giỏ hàng. |
| **Đỏ đậm khi nhấn (Accent hover)** | `#C81018` | `200, 16, 24` | Sắc độ trầm của chữ SHD | Hiệu ứng khi người dùng di chuột hoặc bấm vào các nút hành động màu đỏ. |

### 1.2. Nhóm màu nền, bề mặt và trạng thái (Neutral & semantic colors)

- **Nền chính (Background primary)**: `#FFFFFF` (trắng tinh khiết giống nền logo, giúp ảnh sản phẩm giày có độ tương phản cao nhất).
- **Nền phân tách vùng (Background secondary)**: `#F8F9FC` (trắng ánh xanh chàm cực nhẹ, dùng làm nền cho các khu vực xen kẽ trên trang chủ và nền tổng thể của trang quản trị eBazar).
- **Nền nhấn nhẹ thương hiệu (Brand tint)**: `#EEF0FA` (nền xanh nhạt cho thẻ tính năng, dòng đang được chọn trong bảng quản trị) và `#FDE2E3` (nền đỏ phấn nhạt cho nhãn khuyến mãi).
- **Màu chữ chính (Text primary)**: `#0F172A` (đen xanh than đậm, dễ đọc hơn màu đen thuần `#000000`).
- **Màu chữ phụ (Text secondary)**: `#475569` (dùng cho mô tả phụ, nhãn thuộc tính, ngày tháng).
- **Màu đường viền (Border)**: `#E2E8F0` (viền thẻ sản phẩm, viền bảng dữ liệu mảnh và tinh tế).
- **Màu trạng thái hệ thống**: Xanh lá thành công `#10B981` (còn hàng, đơn hoàn tất), Vàng cam cảnh báo `#F59E0B` (sắp hết hàng, chờ xử lý), Đỏ cảnh báo `#ED1B23` (hết hàng, đơn đã hủy).

## 2. Quy tắc phối màu 60 - 30 - 10

- **60% không gian là màu sáng trung tính (`#FFFFFF`, `#F8F9FC`)**: Giữ cho trang web luôn thoáng, hiện đại và làm nổi bật màu sắc thật của từng đôi giày.
- **30% không gian là màu xanh thương hiệu (`#2E3092`, `#232DB0`, `#EEF0FA`)**: Tạo khung cấu trúc vững chắc ở đầu trang, chân trang, tiêu đề phân khu và thanh điều hướng quản trị.
- **10% không gian là màu đỏ hành động (`#ED1B23`, `#FDE2E3`)**: Chỉ dành riêng cho các điểm kích thích mua hàng (nút mua ngay, nhãn giảm giá, giá bán đặc biệt) để mắt người dùng luôn tập trung vào hành động chốt đơn.

## 3. Hệ thống phông chữ và kích thước (Typography)

- **Phông chữ tiêu đề (Heading)**: Sử dụng `Montserrat` hoặc `Plus Jakarta Sans` (hỗ trợ đầy đủ dấu tiếng Việt), nét chữ khỏe khoắn, hiện đại, gợi liên tưởng đến tinh thần thể thao và hình khối vững chãi của ngọn núi SHD.
- **Phông chữ nội dung và số liệu (Body & UI)**: Sử dụng `Be Vietnam Pro` hoặc `Inter` để hiển thị văn bản mô tả, bảng kích cỡ và các bảng số liệu trong trang quản trị cực kỳ rõ nét.
- **Quy tắc hiển thị số và giá tiền**: Luôn bật thuộc tính căn đều độ rộng chữ số (`font-variant-numeric: tabular-nums`) để các cột giá tiền (`1.250.000₫`) và số liệu thống kê trong trang quản trị thẳng hàng tuyệt đối.
