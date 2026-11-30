# Kiến trúc cơ sở dữ liệu và giao diện lập trình (API)

Tài liệu này quy định mô hình dữ liệu chuẩn mực và hệ thống giao tiếp phía máy chủ để vận hành trọn vẹn website bán giày SHD.

## 1. Cấu trúc các bảng dữ liệu cốt lõi

1. **Danh mục sản phẩm (`categories`)**:
   - Gồm mã định danh, tên danh mục (Giày chạy bộ, Giày bóng rổ, Giày thời trang, Giày leo núi), đường dẫn thân thiện, ảnh đại diện và trạng thái hiển thị.
2. **Sản phẩm giày (`products`)**:
   - Gồm mã định danh, tên giày, mã dòng hàng, đường dẫn thân thiện, mã danh mục, giá gốc, giá khuyến mãi, phần trăm giảm giá, mô tả ngắn, bài viết chi tiết, chất liệu, danh sách ảnh sản phẩm, nhãn nổi bật (Mới, Bán chạy, Giảm sốc) và điểm đánh giá trung bình.
3. **Biến thể kích cỡ và màu sắc (`product_variants`)**:
   - Liên kết với bảng sản phẩm, gồm mã biến thể riêng (SKU, ví dụ `SHD-PRO-RED-42`), tên màu sắc, mã màu HEX, kích cỡ giày (`35` đến `45`), số lượng tồn kho hiện tại và số lượng đã bán.
4. **Đơn hàng và chi tiết đơn hàng (`orders`, `order_items`)**:
   - Lưu thông tin khách đặt (họ tên, số điện thoại, thư điện tử, địa chỉ nhận hàng, ghi chú), tổng tiền hàng, phí vận chuyển, số tiền giảm giá, tổng thanh toán cuối cùng, phương thức thanh toán, trạng thái thanh toán và trạng thái vận chuyển.
   - Bảng chi tiết đơn hàng lưu rõ từng đôi giày, màu sắc, cỡ giày, số lượng và đơn giá tại thời điểm mua.
5. **Mã giảm giá (`coupons`) và Khách hàng (`customers` / `users`)**:
   - Quản lý mã khuyến mãi (mã chữ, mức giảm, đơn tối thiểu, hạn sử dụng, số lượt dùng) và thông tin tài khoản khách hàng cùng quản trị viên.

## 2. Danh sách các nhóm điểm cuối giao tiếp dữ liệu (API endpoints)

- **Nhóm sản phẩm và danh mục**:
  - Lấy danh sách sản phẩm có phân trang, kết hợp lọc theo danh mục, khoảng giá, màu sắc, cỡ giày và từ khóa tìm kiếm.
  - Lấy thông tin chi tiết một mẫu giày kèm toàn bộ danh sách kích cỡ và số lượng tồn kho.
  - Thêm mới, cập nhật thông tin, điều chỉnh tồn kho hoặc xóa sản phẩm dành cho quản trị viên.
- **Nhóm giỏ hàng và đặt hàng**:
  - Kiểm tra tồn kho thực tế của các cỡ giày trong giỏ hàng trước khi thanh toán.
  - Kiểm tra tính hợp lệ và tính số tiền được giảm của mã khuyến mãi.
  - Tạo đơn hàng mới, tự động trừ số lượng tồn kho của cỡ giày tương ứng và sinh mã tra cứu đơn hàng.
- **Nhóm quản trị và thống kê**:
  - Tổng hợp số liệu doanh thu, số đơn hàng theo trạng thái, danh sách sản phẩm bán chạy và cảnh báo các cỡ giày sắp hết kho để hiển thị lên bảng điều khiển SHD Admin.
