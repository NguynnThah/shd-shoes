# Phân tích mẫu giao diện quản trị eBazar và chuyển đổi sang SHD

Tài liệu này bóc tách chi tiết cấu trúc của mẫu giao diện quản trị thương mại điện tử `eBazar` (`https://preview.themeforest.net/item/ebazar-ecommerce-react-admin-template/full_screen_preview/38084808`) và hướng dẫn cách xây dựng hệ thống quản trị cho cửa hàng giày SHD.

## 1. Các phân hệ và đặc trưng cốt lõi của mẫu eBazar cần kế thừa

1. **Bố cục điều khiển chuyên nghiệp cho thương mại điện tử**:
   - Thanh điều hướng bên trái (Sidebar) bo góc hiện đại, gom nhóm khoa học theo đúng quy trình vận hành cửa hàng: Tổng quan, Sản phẩm, Danh mục, Đơn hàng, Khách hàng, Khuyến mãi, Kho vận và Tài chính.
   - Hỗ trợ thu gọn thanh điều hướng để mở rộng không gian làm việc cho các bảng dữ liệu nhiều cột.
2. **Hệ thống thẻ thống kê và biểu đồ trực quan (Dashboard widgets)**:
   - Các thẻ tóm tắt số liệu có biểu tượng minh họa nằm trong khung tròn/bo góc nhẹ, hiển thị con số lớn kèm chỉ báo phần trăm tăng/giảm.
   - Khu vực biểu đồ thống kê doanh số bán hàng, trạng thái đơn hàng và nguồn khách hàng được sắp xếp theo lưới cân đối.
3. **Bộ màn hình quản lý chuyên sâu**:
   - **Sản phẩm**: Có cả giao diện lưới thẻ (Product grid) hiển thị ảnh giày trực quan và giao diện bảng (Product list) để quản lý nhanh mã hàng, giá bán, tồn kho.
   - **Đơn hàng**: Có danh sách đơn hàng kèm nhãn màu trạng thái, trang chi tiết đơn hàng chia khối rõ ràng (thông tin khách, địa chỉ giao, bảng sản phẩm đặt mua, tổng kết tiền) và mẫu hóa đơn (Invoice) sẵn sàng in ấn.
   - **Tồn kho và mã giảm giá**: Quản lý lịch sử nhập xuất kho theo từng biến thể và cấu hình các chiến dịch mã giảm giá.

## 2. Bảng chuyển đổi từ mẫu eBazar sang hệ thống quản trị SHD Admin

| Hạng mục quản trị | Đặc điểm trên mẫu eBazar gốc | Cách chuyển đổi cho SHD Admin |
| :--- | :--- | :--- |
| **Màu sắc thanh điều hướng bên** | Màu tím chàm/xanh mặc định của eBazar | Sử dụng chính xác màu **Xanh chàm đỉnh núi `#2E3092`** của logo SHD, mục đang chọn nhấn bằng màu **Đỏ `#ED1B23`**. |
| **Dữ liệu mẫu đa ngành hàng** | Quần áo, đồng hồ, phụ kiện, đồ điện tử lẫn lộn | Chuyên biệt hóa 100% cho **ngành hàng giày dép SHD** (quản lý kích cỡ 35-45, màu sắc giày, chất liệu đế/thân giày). |
| **Đơn vị tiền tệ và ngôn ngữ** | Tiếng Anh, đơn vị đô la (`$`) | Việt hóa hoàn toàn sang tiếng Việt tự nhiên, đơn vị tiền tệ Việt Nam Đồng (`₫`), định dạng ngày tháng `dd/mm/yyyy`. |
| **Liên kết với trang bán hàng** | Chỉ là giao diện mẫu độc lập | Kết nối trực tiếp với cùng một nguồn dữ liệu của trang bán hàng SHD để quản trị viên thêm/sửa giày là trang khách cập nhật ngay. |
