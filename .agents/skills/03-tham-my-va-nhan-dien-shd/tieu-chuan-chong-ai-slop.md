# Tiêu chuẩn chống thiết kế máy móc rập khuôn (Chống AI slop)

Tài liệu này được biên soạn từ bộ quy tắc cốt lõi của `Leonxlnx/taste-skill`, giúp loại bỏ triệt để những lỗi giao diện sơ sài, nghiệp dư và nâng tầm thẩm mỹ website ngang tầm các trang thương mại điện tử hàng đầu như `https://ega-sneaker.mysapo.net/`.

## 1. Những lỗi giao diện sơ sài bị cấm tuyệt đối

1. **Cấm dùng hình vẽ SVG tự chế thô sơ làm ảnh sản phẩm giày**:
   - Các đường vẽ vector đơn giản không bao giờ thể hiện được chất liệu da, độ êm của đế hay phom dáng thật của đôi giày sneaker, làm trang web trông giả và kém uy tín.
   - **Giải pháp bắt buộc**: Sử dụng hình ảnh chụp giày Sneaker thực tế sắc nét (studio product photography) với góc chụp nghiêng tiêu chuẩn, đổ bóng mềm tự nhiên và bộ lọc màu sắc chân thực.
2. **Cấm dùng chữ số thô (`01`, `02`, `03`) hoặc nút chữ cục mịch thay cho biểu tượng (Icons)**:
   - Mọi vị trí như thanh tìm kiếm, giỏ hàng, cam kết dịch vụ, đánh giá sao, nút xem nhanh đều phải dùng **biểu tượng SVG nét mảnh (Lucide / Feather style)** đồng bộ kích thước và độ dày nét (`stroke-width: 1.75` hoặc `2`).
3. **Cấm dùng phông chữ mặc định hệ thống thiếu cá tính**:
   - Phải nạp phông chữ Google Fonts hỗ trợ tiếng Việt hoàn hảo (`Plus Jakarta Sans` hoặc `Montserrat` cho tiêu đề thể thao khỏe khoắn; `Be Vietnam Pro` cho nội dung và bảng số liệu).
4. **Cấm bố cục phẳng lì, thiếu nhịp điệu và thiếu tương tác vi mô (Micro-interactions)**:
   - Tránh việc chỉ xếp các ô vuông đơn điệu cạnh nhau mà không có thẻ vé mã giảm giá, không có thanh tiến trình đã bán, không có chấm chọn màu (Color swatches) hay hiệu ứng nổi thẻ sản phẩm khi di chuột.

## 2. Quy chuẩn thẩm mỹ bắt buộc khi thiết kế giao diện SHD Sneaker

1. **Phông chữ và phân cấp thị giác (Typography & Hierarchy)**:
   - Tiêu đề lớn có độ đậm `800`, khoảng cách chữ thu gọn nhẹ (`letter-spacing: -0.02em`) tạo cảm giác hiện đại, năng động.
   - Giá tiền luôn dùng màu đỏ `#ED1B23`, cỡ chữ lớn nổi bật, đi kèm nhãn phần trăm giảm giá bo tròn.
2. **Thẻ sản phẩm chuẩn EGA Sneaker**:
   - Khung ảnh tỉ lệ `1:1` có nền xám lạnh cực nhạt (`#F4F6F9`), khi di chuột vào ảnh phóng nhẹ `scale(1.06)` và hiện thanh nút thao tác nhanh bằng kính mờ (`backdrop-filter: blur(8px)`).
   - Hiển thị rõ các chấm màu sắc thực tế của đôi giày, 5 ngôi sao vàng đánh giá và các ô size (`36–44`) còn hàng.
3. **Hệ thống thẻ vé ưu đãi và thanh trạng thái**:
   - Mã giảm giá được thiết kế dạng vé đục lỗ có nút sao chép mã tức thì.
   - Giỏ hàng trượt ngang có thanh tiến trình báo mức hưởng ưu đãi miễn phí vận chuyển.
