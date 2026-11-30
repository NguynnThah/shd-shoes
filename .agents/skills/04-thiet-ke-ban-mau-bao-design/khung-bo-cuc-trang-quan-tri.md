# Khung bố cục chi tiết cho giao diện quản trị (Admin)

Tài liệu này mô tả cấu trúc chi tiết các màn hình quản trị cửa hàng giày SHD dựa trên phong cách thiết kế của mẫu quản trị SHD, được điều chỉnh đồng bộ với màu thương hiệu SHD.

## 1. Cấu trúc khung quản trị chung (Admin layout shell)

1. **Thanh điều hướng dọc bên trái (Sidebar)**:
   - Nền xanh chàm thương hiệu `#2E3092` (hoặc chế độ nền sáng viền xanh tùy chọn), trên cùng là logo SHD và tên hệ thống **SHD Admin**.
   - Các nhóm mục được phân cấp rõ ràng: Bảng điều khiển, Sản phẩm (Danh sách lưới, Danh sách bảng, Thêm sản phẩm, Biến thể kích cỡ), Danh mục, Đơn hàng (Danh sách đơn, Chi tiết đơn, Hóa đơn), Kho hàng, Khách hàng, Khuyến mãi, Báo cáo doanh thu và Cài đặt.
   - Mục đang được chọn có vạch nhấn màu đỏ `#ED1B23` nổi bật.
2. **Thanh công cụ phía trên (Top header)**:
   - Nền trắng `#FFFFFF`, gồm nút thu gọn thanh bên, ô tìm kiếm nhanh mã đơn hàng/sản phẩm, biểu tượng thông báo đơn hàng mới, nút chuyển nhanh ra trang bán hàng và thông tin quản trị viên.
3. **Vùng nội dung chính (Main workspace)**:
   - Nền xám xanh nhạt `#F8F9FC`, bên trong chứa các thẻ nội dung nền trắng `#FFFFFF` bo góc `12px` gọn gàng.

## 2. Bố cục các phân hệ quản trị cốt lõi

### 2.1. Màn hình tổng quan kinh doanh (Dashboard)

- **Hàng 1 - 4 thẻ chỉ số chính**: Tổng doanh thu tháng, tổng số đơn hàng, số lượng đôi giày đã bán, số lượng khách hàng mới (kèm tỷ lệ tăng trưởng xanh/đỏ so với kỳ trước).
- **Hàng 2 - Biểu đồ phân tích**: Bên trái là biểu đồ cột/đường thể hiện doanh thu và lượng đơn hàng theo thời gian; bên phải là biểu đồ tròn thể hiện tỷ trọng doanh thu theo từng dòng giày SHD.
- **Hàng 3 - Bảng theo dõi nhanh**: Danh sách các đơn hàng vừa đặt cần xử lý ngay và danh sách các mẫu giày bán chạy nhất kèm lượng tồn kho còn lại.

### 2.2. Màn hình quản lý sản phẩm và kho kích cỡ

- Hỗ trợ chuyển đổi linh hoạt giữa **chế độ xem lưới thẻ (Product grid)** và **chế độ xem bảng chi tiết (Product list)** giống hệt SHD Admin.
- Biểu mẫu thêm/sửa sản phẩm chia thành 2 cột trực quan: cột trái nhập thông tin mô tả, bộ ảnh và bảng kích cỡ; cột phải thiết lập giá bán, danh mục, trạng thái hiển thị và số lượng tồn kho cho từng cỡ giày (35 - 45).

### 2.3. Màn hình quản lý đơn hàng và hóa đơn

- Bảng danh sách đơn hàng có bộ lọc nhanh theo trạng thái (Tất cả, Chờ xác nhận, Đang giao, Hoàn thành, Đã hủy).
- Trang chi tiết đơn hàng hiển thị rõ: thông tin người mua, địa chỉ nhận hàng, danh sách từng đôi giày (kèm ảnh, màu sắc, cỡ giày đã chọn), lịch sử cập nhật trạng thái và nút xuất hóa đơn chuẩn mẫu quản trị SHD mang logo SHD.
