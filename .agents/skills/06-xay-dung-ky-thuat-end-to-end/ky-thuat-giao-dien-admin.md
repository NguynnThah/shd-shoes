# Kỹ thuật xây dựng giao diện quản trị (Admin)

Tài liệu này hướng dẫn các tiêu chuẩn kỹ thuật khi lập trình hệ thống quản trị cửa hàng giày SHD dựa trên nguyên mẫu quản trị SHD.

## 1. Kiến trúc các thành phần quản trị dùng chung

1. **Khung điều hướng thông minh (Responsive sidebar & topbar)**:
   - Thanh điều hướng bên trái hỗ trợ thu gọn thành dải biểu tượng nhỏ gọn trên màn hình máy tính và ẩn/hiện dạng ngăn kéo trên màn hình nhỏ.
   - Tự động đánh dấu nổi bật bằng màu đỏ `#ED1B23` tại mục menu tương ứng với trang quản trị đang mở.
2. **Bảng dữ liệu đa năng (Data tables)**:
   - Tất cả các bảng danh sách (sản phẩm, đơn hàng, khách hàng, tồn kho) đều phải hỗ trợ: tìm kiếm nhanh theo từ khóa, lọc theo trạng thái, sắp xếp theo cột và phân trang rõ ràng.

## 2. Kỹ thuật xử lý các nghiệp vụ quản trị trọng tâm

1. **Biểu đồ thống kê trực quan trên Dashboard**:
   - Sử dụng màu xanh chàm `#2E3092`, xanh coban `#232DB0` và đỏ thể thao `#ED1B23` làm bảng màu chính cho các biểu đồ doanh thu, số lượng đơn hàng và cơ cấu danh mục giày.
   - Số liệu trên thẻ thống kê và biểu đồ được tính toán trực tiếp từ dữ liệu đơn hàng và sản phẩm thực tế.
2. **Trình quản lý biến thể kích cỡ giày trực quan**:
   - Trong trang thêm/sửa sản phẩm, cung cấp bảng nhập nhanh số lượng tồn kho cho dải kích cỡ từ `35` đến `45` theo từng màu sắc, giúp người quản trị thao tác nhanh gấp nhiều lần so với việc tạo từng dòng thủ công.
3. **Luồng xử lý đơn hàng và xuất hóa đơn**:
   - Cho phép quản trị viên chuyển trạng thái đơn hàng (Chờ xác nhận -> Đã xác nhận -> Đang giao -> Hoàn thành) kèm cập nhật thời gian thực.
   - Trang hóa đơn được thiết kế chuẩn định dạng in ấn (ẩn thanh điều hướng khi bấm lệnh in) với đầy đủ logo SHD, bảng kê chi tiết đôi giày và tổng tiền rõ ràng.
