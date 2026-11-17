# Khung bố cục chi tiết cho giao diện khách hàng (Storefront)

Tài liệu này mô tả cấu trúc chi tiết của từng màn hình phía khách hàng mua giày SHD, đảm bảo tính thẩm mỹ cao và tối ưu tỷ lệ chốt đơn.

## 1. Cấu trúc khung chung toàn trang

1. **Thanh thông báo đầu trang (Topbar)**:
   - Nền xanh chàm đậm `#1E2068`, chữ trắng hiển thị thông điệp ngắn gọn: miễn phí vận chuyển toàn quốc cho đơn từ 500.000₫, đổi size miễn phí trong 30 ngày, kèm số điện thoại hỗ trợ và tra cứu đơn hàng.
2. **Thanh đầu trang chính (Header)**:
   - Nền trắng `#FFFFFF` có hiệu ứng bám dính khi cuộn trang.
   - Bên trái: Logo thương hiệu SHD sắc nét (`assets/brand/shd-logo.png`).
   - Chính giữa: Thanh điều hướng đa cấp (Trang chủ, Giày nam, Giày nữ, Giày thể thao, Khuyến mãi, Tin tức, Liên hệ) và ô tìm kiếm thông minh có gợi ý sản phẩm kèm ảnh thu nhỏ.
   - Bên phải: Biểu tượng tài khoản, danh sách yêu thích và giỏ hàng có huy hiệu đếm số lượng màu đỏ `#ED1B23`.
3. **Chân trang (Footer)**:
   - Nền xanh chàm `#2E3092` kết hợp chữ trắng và điểm nhấn đỏ `#ED1B23`, chia 4 cột: thông tin thương hiệu SHD, chính sách bảo hành/đổi trả cỡ giày, hướng dẫn mua hàng và đăng ký nhận tin khuyến mãi.

## 2. Bố cục các trang chức năng chính

### 2.1. Trang chủ (Home page)

- **Khối ảnh quảng cáo lớn (Hero banner)**: Bố cục 2 cột hiện đại hoặc băng chuyền toàn chiều rộng, nổi bật mẫu giày chủ lực của SHD với nền đồ họa đường nét ngọn núi xanh và nút mua ngay màu đỏ `#ED1B23`.
- **Khối 4 cam kết vàng**: Giao hàng hỏa tốc, cam kết chính hãng SHD, đổi trả kích cỡ dễ dàng, bảo hành keo chỉ trọn đời.
- **Khối danh mục nổi bật**: Hiển thị dạng lưới sinh động gồm Giày chạy bộ, Giày thời trang, Giày bóng rổ, Giày leo núi.
- **Khối khuyến mãi chớp nhoáng (Flash sale)**: Khung viền nổi bật với đồng hồ đếm ngược thời gian thực và thanh hiển thị số lượng đã bán.
- **Khối sản phẩm theo tab danh mục**: Cho phép khách chuyển đổi mượt mà giữa Sản phẩm mới, Bán chạy nhất, Giày nam, Giày nữ mà không cần tải lại trang.
- **Khối cẩm nang và tin tức**: Chia sẻ cách chọn cỡ giày chuẩn, cách vệ sinh giày thể thao và xu hướng phối đồ.

### 2.2. Trang danh sách sản phẩm và bộ lọc (Catalog page)

- **Cột trái (chiếm 25% trên máy tính, dạng ngăn kéo trượt trên điện thoại)**: Bộ lọc theo danh mục, khoảng giá, bảng nút chọn kích cỡ (35 - 45) và các ô chọn màu sắc trực quan.
- **Cột phải (chiếm 75%)**: Thanh sắp xếp thứ tự hiển thị và lưới sản phẩm 3 hoặc 4 cột đều đặn.

### 2.3. Trang chi tiết sản phẩm giày (Product detail page)

- **Cột trái**: Ảnh chính độ phân giải cao kèm dải ảnh góc chụp phụ (ngang, đế giày, mũi giày, gót giày).
- **Cột phải**: Tên giày, mã sản phẩm, tình trạng còn hàng, giá bán màu đỏ `#ED1B23`, bộ chọn màu sắc, bộ chọn kích cỡ kèm nút mở bảng đo chiều dài bàn chân, bộ chọn số lượng và cặp nút hành động lớn (Thêm vào giỏ viền xanh `#2E3092` và Mua ngay nền đỏ `#ED1B23`).
