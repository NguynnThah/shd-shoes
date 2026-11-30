# Kế hoạch triển khai xây dựng web từ đầu đến cuối

Tài liệu này chia nhỏ toàn bộ quá trình xây dựng website bán giày SHD thành 6 giai đoạn tuần tự để đảm bảo tiến độ vững chắc, dễ kiểm soát và dễ báo cáo.

## Giai đoạn 1: Khởi tạo nền tảng và hệ thống thiết kế thương hiệu SHD

- Khởi tạo cấu trúc thư mục dự án rõ ràng cho cả phân hệ khách hàng, phân hệ quản trị và tầng xử lý dữ liệu.
- Thiết lập hệ thống biến màu sắc, phông chữ, khoảng cách và thành phần giao diện dùng chung dựa trên logo SHD (`#2E3092`, `#232DB0`, `#ED1B23`).
- Chuẩn bị bộ dữ liệu mẫu phong phú về các dòng giày thể thao và giày thời trang SHD (kèm hình ảnh, kích cỡ 35-45, màu sắc, giá bán) để giao diện luôn sống động ngay từ đầu.

## Giai đoạn 2: Thiết kế cơ sở dữ liệu và giao diện lập trình phía máy chủ

- Xây dựng cấu trúc dữ liệu cho danh mục, sản phẩm, biến thể kích cỡ/màu sắc, giỏ hàng, đơn hàng, mã giảm giá và tài khoản người dùng.
- Xây dựng các điểm kết nối dữ liệu để lấy danh sách sản phẩm, lọc sản phẩm, xử lý đặt hàng và thực hiện các thao tác quản trị (thêm, sửa, xóa, thống kê).

## Giai đoạn 3: Xây dựng giao diện khách hàng (Storefront theo mẫu ND Shoes)

- **Chặng 3.1**: Xây dựng khung trang chung gồm thanh đầu trang đa cấp, thanh tìm kiếm thông minh, giỏ hàng trượt ngang và chân trang mang nhận diện SHD.
- **Chặng 3.2**: Xây dựng trang chủ với băng chuyền ảnh lớn, khối cam kết dịch vụ, khu vực khuyến mãi chớp nhoáng, các tab sản phẩm theo dòng giày và khu vực tin tức thời trang.
- **Chặng 3.3**: Xây dựng trang danh mục có bộ lọc kích cỡ/màu sắc/giá bán và cửa sổ xem nhanh sản phẩm.
- **Chặng 3.4**: Xây dựng trang chi tiết sản phẩm giày (chọn màu, chọn cỡ, bảng quy đổi size chân, mô tả, đánh giá) cùng luồng giỏ hàng, thanh toán và tra cứu đơn hàng.

## Giai đoạn 4: Xây dựng giao diện quản trị (Admin theo mẫu quản trị SHD)

- **Chặng 4.1**: Xây dựng khung quản trị gồm thanh điều hướng bên trái có thể thu gọn, thanh công cụ phía trên và trang bảng điều khiển thống kê doanh thu, đơn hàng, biểu đồ trực quan.
- **Chặng 4.2**: Xây dựng các trang quản lý sản phẩm (dạng lưới và dạng bảng), trang thêm/sửa sản phẩm giày kèm quản lý biến thể kích cỡ và tồn kho.
- **Chặng 4.3**: Xây dựng các trang quản lý danh sách đơn hàng, chi tiết đơn hàng, mẫu hóa đơn in ấn, quản lý khách hàng và quản lý mã giảm giá.

## Giai đoạn 5: Kết nối đồng bộ dữ liệu đầu cuối

- Đảm bảo mọi thay đổi từ trang quản trị (như thêm mẫu giày mới, đổi giá khuyến mãi, cập nhật tồn kho hoặc duyệt đơn hàng) đều phản ánh chính xác lên trang khách hàng.
- Đảm bảo đơn hàng khách đặt từ trang bán hàng xuất hiện ngay lập tức trong danh sách đơn hàng và số liệu thống kê của trang quản trị.

## Giai đoạn 6: Kiểm thử trình duyệt, tối ưu hiệu năng và bàn giao

- Mở trình duyệt kiểm tra thực tế từng màn hình ở cả chế độ máy tính và điện thoại.
- Rà soát bảo mật dữ liệu đầu vào, tối ưu tốc độ tải trang và hoàn thiện tài liệu hướng dẫn sử dụng.
