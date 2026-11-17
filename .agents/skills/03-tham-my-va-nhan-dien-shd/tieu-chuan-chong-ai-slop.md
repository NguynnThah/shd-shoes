# Tiêu chuẩn chống thiết kế máy móc rập khuôn (Chống AI slop)

Tài liệu này được biên soạn từ bộ quy tắc cốt lõi của `Leonxlnx/taste-skill`, giúp loại bỏ những dấu hiệu giao diện sơ sài, thiếu chiều sâu thường gặp khi tạo web tự động.

## 1. Những lỗi giao diện rập khuôn cần loại bỏ tuyệt đối

1. **Không dùng bảng màu tím xanh mặc định của AI**: Tuyệt đối không dùng các dải màu chuyển sắc tím - hồng hoặc xanh tím chung chung. Chỉ sử dụng hệ màu xanh chàm `#2E3092` và đỏ thể thao `#ED1B23` của thương hiệu SHD.
2. **Không lạm dụng biểu tượng cảm xúc (Emoji) trong giao diện**: Thay vì chèn các biểu tượng cảm xúc rời rạc vào tiêu đề hay nút bấm, phải sử dụng hệ thống biểu tượng nét mảnh đồng bộ (như Lucide icons hoặc SVG sắc nét).
3. **Không làm thẻ sản phẩm thô kệch**: Tránh kiểu thẻ sản phẩm có viền dày tối màu, bóng đổ đen đậm hoặc nút bấm chiếm hết chiều ngang một cách thô cứng.
4. **Không để bố cục đều tăm tắp gây buồn tẻ**: Tránh việc toàn bộ trang chỉ lặp đi lặp lại một kiểu lưới 3 cột giống hệt nhau từ đầu đến cuối trang.

## 2. Các kỹ thuật tạo chiều sâu thẩm mỹ cho web bán giày SHD

1. **Tạo nhịp điệu thị giác trên trang chủ**:
   - Xen kẽ giữa khối ảnh quảng cáo lớn toàn màn hình, khối danh mục có bố cục bất đối xứng (1 khối lớn bên trái kết hợp 2 khối nhỏ bên phải), dải sản phẩm trượt ngang và lưới sản phẩm phân theo tab.
2. **Chăm chút thẻ sản phẩm giày (Product card)**:
   - Ảnh giày đặt trên nền sáng đồng nhất, tự động phóng nhẹ tỉ lệ `1.04` mượt mà khi người dùng đưa chuột vào.
   - Nhãn giảm giá màu đỏ `#ED1B23` đặt gọn gàng ở góc trên, đi kèm thanh công cụ thao tác nhanh (xem nhanh, thêm vào giỏ, yêu thích) trượt nhẹ lên khi di chuột.
   - Hiển thị rõ các chấm màu sắc hiện có của mẫu giày ngay bên dưới tên sản phẩm.
3. **Sử dụng đổ bóng và đường viền tinh tế**:
   - Đổ bóng đa lớp rất nhẹ có pha sắc xanh chàm cực nhạt (`0 10px 30px -10px rgba(46, 48, 146, 0.08)`) kết hợp đường viền mảnh `1px solid #E2E8F0`.
4. **Họa tiết hình học lấy cảm hứng từ ngọn núi SHD**:
   - Ở các vùng nền banner khuyến mãi hoặc đầu trang danh mục, sử dụng các đường cắt chéo góc cạnh nhẹ nhàng gợi nhắc đến đường nét đỉnh núi trong logo SHD, tạo dấu ấn thương hiệu độc quyền.
