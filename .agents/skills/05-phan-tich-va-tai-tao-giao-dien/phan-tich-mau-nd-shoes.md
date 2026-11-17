# Phân tích mẫu giao diện EGA Sneaker (`ega-sneaker.mysapo.net`) và chuyển đổi sang thương hiệu SHD

Tài liệu này bóc tách chi tiết cấu trúc thị giác, tính năng tối ưu chuyển đổi và trải nghiệm người dùng của mẫu giao diện cao cấp **`https://ega-sneaker.mysapo.net/`** (phát triển bởi EGANY trên Sapo) kết hợp với `nd-shoes.mysapo.net` để tái tạo giao diện cửa hàng giày SHD chuẩn mực.

## 1. Các thành phần thị giác "ăn tiền" bắt buộc phải có từ `ega-sneaker.mysapo.net`

1. **Thanh thông báo khuyến mãi đầu trang & Header 1 tầng hiện đại**:
   - Thanh thông báo (Top Promo Bar) mảnh, tinh tế hiển thị ưu đãi miễn phí vận chuyển và đổi size 30 ngày.
   - Header nền trắng trong trẻo (`backdrop-filter: blur(12px)`), bố cục 1 hàng ngang chuẩn EGA Sneaker:
     - **Trái**: Logo thương hiệu SHD (`assets/brand/shd-logo.png`).
     - **Giữa**: Menu điều hướng chữ đậm vừa phải, khoảng cách thoáng, có vạch chân chạy mượt khi di chuột.
     - **Phải**: Cụm thanh tìm kiếm bo tròn kèm từ khóa gợi ý nhanh và các nút biểu tượng SVG sắc nét (Tra cứu đơn, Bảng chọn size, Giỏ hàng có số đếm).
2. **Hero Banner tràn viền đậm chất thời trang thể thao (Streetwear & Sport Editorial)**:
   - Tuyệt đối không dùng khung màu đơn điệu kèm hình vẽ SVG sơ sài.
   - Phải sử dụng bố cục tạp chí thời trang hiện đại với **ảnh chụp giày Sneaker thật độ phân giải cao**, chữ tiêu đề lớn sắc sảo (sử dụng phông chữ `Plus Jakarta Sans` / `Be Vietnam Pro`), các thẻ thông số nổi (Floating badges: *Đệm êm siêu nhẹ*, *Đổi size 30 ngày*) và cụm nút hành động nổi bật.
3. **Khối Mã giảm giá dạng vé đục lỗ (EGA Coupon Tickets)**:
   - Thiết kế chuẩn thẻ vé ưu đãi của EGA Sneaker với đường khuyết tròn hai bên hông, viền nét đứt, hiển thị mã giảm giá và nút **"Sao chép mã"** chuyển trạng thái tức thì khi bấm.
4. **Khối Flash Sale rực lửa kèm thanh tiến trình khan hiếm**:
   - Có đồng hồ đếm ngược 3 ô (Giờ - Phút - Giây) nổi bật.
   - Dưới mỗi sản phẩm trong khung Flash Sale phải có **thanh tiến trình màu đỏ cam (`#ED1B23`) hiển thị trạng thái `"Đang bán chạy / Sắp cháy size"`** tạo hiệu ứng thúc đẩy mua hàng đúng chất EGA Sneaker.
5. **Thẻ sản phẩm (EGA Sneaker Product Card) chuẩn mực**:
   - **Ảnh sản phẩm**: Sử dụng **ảnh chụp giày Sneaker thực tế sắc nét** trên nền sáng đồng nhất (`#F4F6F9`), bo góc `14px`, tự động phóng mượt khi di chuột.
   - **Nút thao tác nổi trên ảnh**: Khi di chuột vào thẻ giày, thanh nút biểu tượng SVG (**Xem nhanh & Chọn size**, **Thêm nhanh vào giỏ**) trượt nhẹ từ dưới lên.
   - **Thông tin dưới ảnh**: Dải chấm tròn màu sắc (Color Swatches) có viền tinh tế, nhãn dòng giày (`Sneaker Thể thao` / `Sneaker Thời trang`), tên giày rõ nét, hàng 5 ngôi sao đánh giá màu vàng `#F59E0B`, giá khuyến mãi màu đỏ `#ED1B23` đặt cạnh giá gốc gạch ngang và nhãn `-22%`.
6. **Khối Phối đồ / Bộ sưu tập nổi bật (Lookbook & Collection Banners)**:
   - Bố cục lưới bất đối xứng (Bento Grid) giới thiệu phong cách phối đồ cùng giày Sneaker Thể thao và Sneaker Thời trang.
7. **Ngăn kéo giỏ hàng thông minh có thanh tiến trình Freeship**:
   - Ngay đầu giỏ hàng trượt ngang có thanh tiến trình tính toán tự động: *"Bạn đã được Miễn phí vận chuyển!"* hoặc *"Mua thêm X₫ để được Miễn phí vận chuyển"* giống hệt EGA Sneaker.

## 2. Bảng chuyển đổi từ mẫu EGA Sneaker sang thương hiệu SHD

| Thành phần giao diện | Đặc trưng trên `ega-sneaker.mysapo.net` | Áp dụng cho thương hiệu giày SHD |
| :--- | :--- | :--- |
| **Bảng màu nhận diện** | Đen - Trắng - Đỏ cam thể thao | Kết hợp **Xanh chàm đỉnh núi `#2E3092`**, **Xanh coban `#232DB0`** và **Đỏ thể thao SHD `#ED1B23`** trên nền trắng `#FFFFFF` / `#F8F9FC`. |
| **Hình ảnh sản phẩm** | Ảnh chụp giày Sneaker thật nhiều màu sắc | Dùng bộ ảnh chụp giày Sneaker thực tế chất lượng cao khớp với các tông màu (Gold, Mint, Purple, Silver, Blue, Green, White, Black) thay thế hoàn toàn hình vẽ SVG cũ. |
| **Biểu tượng giao diện** | Bộ icon SVG nét mảnh hiện đại | Dùng 100% icon SVG chuẩn (kính lúp, túi mua hàng, ngôi sao, xe giao hàng, khiên bảo hành), không dùng chữ số thô `"01"`, `"02"`. |
| **Phân tách dữ liệu** | Trang bán lẻ cho khách mua | Giữ trang khách hàng (`index.html`) sang trọng, chỉ hiện mẫu giày, chọn size `36–44` và thông tin cơ bản; toàn bộ bảng kiểm kho 21 mẫu / 333 đôi nằm riêng trong trang quản trị (`admin.html`). |
