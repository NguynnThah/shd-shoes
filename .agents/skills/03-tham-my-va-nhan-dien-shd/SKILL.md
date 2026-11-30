---
name: 03-tham-my-va-nhan-dien-shd
description: >-
  Kỹ năng định hướng thẩm mỹ giao diện, thiết lập bảng màu chuẩn từ logo SHD và
  loại bỏ các bố cục máy móc nhàm chán. Kích hoạt mỗi khi thiết kế, viết CSS
  hoặc chỉnh sửa giao diện cho cả trang khách hàng lẫn trang quản trị.
---

# Thẩm mỹ thiết kế và bộ nhận diện thương hiệu SHD

Kỹ năng này được chuyển ngữ và phát triển từ kho kỹ năng `Leonxlnx/taste-skill` (`design-taste-frontend`), kết hợp trực tiếp với bảng màu được trích xuất chính xác từ logo thương hiệu SHD của người dùng.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Thiết lập định hướng nghệ thuật tổng thể và các thông số điều chỉnh độ đậm nhạt thị giác cho dự án web bán giày SHD.
- **[`he-thong-mau-sac-va-chu-viet.md`](./he-thong-mau-sac-va-chu-viet.md)**: Quy định chi tiết toàn bộ bảng mã màu trích xuất từ logo SHD, tỷ lệ phối màu, hệ thống phông chữ, độ bo góc và hiệu ứng đổ bóng.
- **[`tieu-chuan-chong-ai-slop.md`](./tieu-chuan-chong-ai-slop.md)**: Danh sách các lỗi thẩm mỹ máy móc cần tránh tuyệt đối và các kỹ thuật nâng tầm giao diện thương mại điện tử.

## 2. Định hướng thẩm mỹ cốt lõi cho thương hiệu giày SHD

Hình ảnh logo SHD gồm **dãy núi góc cạnh màu xanh chàm đậm (`#2E3092`) viền xanh coban (`#232DB0`)** ôm trọn **dòng chữ SHD nghiêng khỏe khoắn màu đỏ thể thao (`#ED1B23`) trên nền trắng (`#FFFFFF`)**. Từ đó, ngôn ngữ thiết kế của toàn bộ trang web được định hình như sau:

1. **Khỏe khoắn, năng động và đáng tin cậy**: Kết hợp sự vững chãi của sắc xanh đỉnh núi với nguồn năng lượng bứt phá của sắc đỏ thể thao.
2. **Sạch sẽ và tôn vinh hình ảnh sản phẩm**: Giữ nền sáng trắng tinh khiết như nền logo để hình ảnh những đôi giày luôn nổi bật rõ từng đường kim mũi chỉ.
3. **Thông số điều chỉnh thị giác (theo chuẩn Taste skill)**:
   - **Độ biến thiên bố cục (Design variance - mức 6/10)**: Giữ cấu trúc lưới sản phẩm rõ ràng để khách dễ mua hàng, nhưng tạo sự phá cách ở vùng ảnh quảng cáo đầu trang và khu vực giới thiệu bộ sưu tập nổi bật.
   - **Cường độ chuyển động (Motion intensity - mức 5/10)**: Hiệu ứng mượt mà khi di chuột vào thẻ giày (phóng nhẹ ảnh giày, trượt thanh nút chọn nhanh, đổi góc chụp) mà không gây rối mắt hay làm chậm trang.
   - **Mật độ thông tin (Visual density - mức 6/10 ở trang bán hàng, mức 8/10 ở trang quản trị)**: Trang bán hàng thoáng đãng, giàu khoảng trắng; trang quản trị SHD Admin cô đọng, hiển thị được nhiều số liệu và bảng biểu trên một màn hình.
