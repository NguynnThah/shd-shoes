# Tiêu chuẩn bảo mật, tối ưu hiệu năng và bàn giao hệ thống

Tài liệu này quy định các chốt chặn an toàn kỹ thuật và tối ưu tốc độ cho website bán giày SHD.

## 1. Các nguyên tắc bảo mật thương mại điện tử bắt buộc

1. **Không tin tưởng dữ liệu giá tiền gửi lên từ trình duyệt**:
   - Khi khách hàng bấm đặt hàng, máy chủ bắt buộc phải tra cứu lại giá bán thực tế và tính lại hiệu lực mã giảm giá từ cơ sở dữ liệu, tuyệt đối không lấy trực tiếp tổng tiền từ phía trình duyệt gửi lên để tránh gian lận sửa giá.
2. **Kiểm tra dữ liệu đầu vào và chống chèn mã độc**:
   - Làm sạch và kiểm tra định dạng số điện thoại, địa chỉ thư điện tử, số lượng đặt mua (phải là số nguyên dương và không vượt quá tồn kho thực tế).
3. **Bảo vệ phân hệ quản trị (SHD Admin)**:
   - Toàn bộ các đường dẫn trang quản trị và các thao tác thêm/sửa/xóa sản phẩm, duyệt đơn hàng đều phải kiểm tra quyền đăng nhập của quản trị viên.

## 2. Tối ưu tốc độ tải trang và trải nghiệm mượt mà

1. **Tối ưu hình ảnh giày**:
   - Đặt kích thước khung chứa ảnh cố định (`aspect-ratio: 1 / 1`) để trang web không bị giật cục bố cục khi ảnh đang tải.
   - Ưu tiên tải trước ảnh quảng cáo đầu trang và áp dụng tải chậm (`loading="lazy"`) cho các danh sách ảnh giày ở phía dưới trang.
2. **Tối ưu phản hồi giao diện**:
   - Phản hồi tức thì dưới `100ms` khi người dùng bấm chọn kích cỡ giày, chuyển tab danh mục hoặc đóng/mở giỏ hàng.

## 3. Quy chuẩn đóng gói và bàn giao

- Mã nguồn sạch sẽ, không còn các dòng ghi chú nháp hoặc thông báo lỗi đỏ trong bảng điều khiển trình duyệt.
- Có sẵn dữ liệu mẫu chuẩn của thương hiệu giày SHD và tài khoản quản trị mặc định để người dùng có thể trải nghiệm ngay lập tức cả trang bán hàng lẫn trang quản trị sau khi khởi chạy.
- Kèm theo báo cáo tổng kết chi tiết theo đúng quy định tại kỹ năng `01-dieu-phoi-va-bao-cao`.
