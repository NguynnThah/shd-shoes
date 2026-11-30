# Danh mục kiểm thử thực tế trên trình duyệt

Tài liệu này quy định các bước kiểm tra chất lượng hiển thị và tương tác bắt buộc trên trình duyệt trước khi hoàn thành mỗi giai đoạn phát triển.

## 1. Kiểm tra hiển thị đa kích thước màn hình (Responsive check)

Thực hiện kiểm tra giao diện ở 3 kích thước màn hình tiêu chuẩn:

1. **Màn hình máy tính để bàn (`1440px` và `1280px`)**:
   - Thanh điều hướng đầu trang hiển thị đầy đủ logo SHD, các mục danh mục, thanh tìm kiếm và giỏ hàng trên cùng một hàng ngang cân đối.
   - Lưới sản phẩm hiển thị đều 4 cột, các thẻ sản phẩm có chiều cao bằng nhau tuyệt đối.
   - Trang quản trị hiển thị đầy đủ thanh điều hướng bên trái và vùng bảng điều khiển bên phải không bị thanh cuộn ngang ngoài ý muốn.
2. **Màn hình máy tính bảng (`768px`)**:
   - Lưới sản phẩm tự động thu gọn về 2 hoặc 3 cột cân đối.
   - Các thẻ chỉ số trên trang quản trị chia thành 2 cột gọn gàng.
3. **Màn hình điện thoại di động (`390px`)**:
   - Menu chính và bộ lọc sản phẩm chuyển sang dạng ngăn kéo trượt dễ thao tác.
   - Không có bất kỳ chữ, hình ảnh hay bảng biểu nào bị tràn ra ngoài chiều ngang màn hình điện thoại.

## 2. Kịch bản kiểm thử luồng nghiệp vụ đầu cuối

- **Kịch bản 1 - Tìm kiếm và lọc giày**: Nhập tên giày vào ô tìm kiếm, chọn lọc theo cỡ giày `41` và khoảng giá -> Danh sách cập nhật đúng sản phẩm thỏa mãn điều kiện.
- **Kịch bản 2 - Chọn biến thể và giỏ hàng**: Mở chi tiết một đôi giày SHD, đổi màu sắc, chọn cỡ giày còn hàng, thêm vào giỏ, tăng/giảm số lượng trong giỏ hàng -> Tổng tiền tính toán chính xác từng đồng.
- **Kịch bản 3 - Đặt hàng và đồng bộ quản trị**: Điền thông tin giao hàng, bấm hoàn tất đặt hàng -> Mở sang giao diện quản trị SHD Admin, kiểm tra đơn hàng mới đã xuất hiện ở đầu danh sách và số lượng tồn kho của cỡ giày đó đã giảm tương ứng.
- **Kịch bản 4 - Thao tác quản trị viên**: Thêm một mẫu giày mới hoặc đổi trạng thái đơn hàng bên trang quản trị -> Mở lại trang khách hàng kiểm tra dữ liệu đã được cập nhật ngay lập tức.
