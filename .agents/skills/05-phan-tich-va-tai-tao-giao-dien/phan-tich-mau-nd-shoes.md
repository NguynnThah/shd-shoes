# Phân tích mẫu giao diện bán giày ND Shoes và chuyển đổi sang SHD

Tài liệu này bóc tách chi tiết cấu trúc của trang mẫu `https://nd-shoes.mysapo.net/` (giao diện cửa hàng giày thể thao tiêu biểu trên nền tảng Sapo) và hướng dẫn cách tái tạo cho thương hiệu SHD.

## 1. Các đặc trưng cốt lõi của trang mẫu ND Shoes cần kế thừa

1. **Cấu trúc điều hướng tập trung vào sản phẩm**:
   - Thanh menu phân loại rõ theo thương hiệu/dòng sản phẩm (Giày nam, Giày nữ, Phụ kiện, Tin tức, Liên hệ) giúp khách tìm đúng loại giày chỉ sau 1-2 cú nhấp chuột.
   - Khung tìm kiếm trực quan và biểu tượng giỏ hàng luôn hiển thị rõ số lượng sản phẩm.
2. **Cách trưng bày sản phẩm đa tầng trên trang chủ**:
   - Sử dụng băng chuyền ảnh lớn ở đầu trang để truyền tải thông điệp khuyến mãi hoặc bộ sưu tập mới.
   - Phân chia sản phẩm thành các khối rõ rệt: khối sản phẩm khuyến mãi giảm giá sâu, khối sản phẩm nổi bật theo từng dòng giày (kèm nút chuyển tab nhanh ngay trên tiêu đề khối), và khối banner quảng cáo xen kẽ giữa trang.
3. **Thẻ sản phẩm (Product card) tối ưu cho ngành giày**:
   - Khung ảnh vuông vức (`1:1`), hiển thị rõ dáng giày nhìn ngang.
   - Có nhãn phần trăm giảm giá nổi bật ở góc trên, tên sản phẩm giới hạn gọn trong 2 dòng, giá bán hiện tại đi kèm giá gốc gạch ngang.
   - Tích hợp thao tác xem nhanh (Quick view) và chọn mua nhanh mà không bắt khách phải mở sang trang mới.
4. **Tính năng lọc và chọn cỡ giày**:
   - Bộ lọc bên sườn cho phép lọc theo khoảng giá, thương hiệu/dòng giày và kích cỡ chân thực tế.

## 2. Bảng chuyển đổi từ mẫu ND Shoes sang thương hiệu SHD

| Hạng mục giao diện | Đặc điểm trên mẫu ND Shoes | Cách chuyển đổi cho thương hiệu SHD |
| :--- | :--- | :--- |
| **Logo và tên thương hiệu** | Logo ND Shoes | Thay bằng logo núi xanh chữ đỏ **SHD** (`assets/brand/shd-logo.png`). |
| **Màu chủ đạo khung trang** | Tông màu tối/cam đỏ đặc trưng của mẫu Sapo | Chuyển sang tông **Xanh chàm đỉnh núi `#2E3092`** kết hợp nền trắng `#FFFFFF` sạch sẽ. |
| **Màu nút mua hàng và giảm giá** | Đỏ cam hoặc đen | Chuẩn hóa thành màu **Đỏ thể thao SHD `#ED1B23`** để đồng bộ tuyệt đối với chữ SHD trong logo. |
| **Họa tiết trang trí banner** | Hình khối thể thao tiêu chuẩn | Sử dụng họa tiết đường gấp khúc đỉnh núi lấy cảm hứng từ đường viền `#232DB0` trên logo SHD. |
| **Trải nghiệm tương tác** | Tải lại trang truyền thống ở một số tác vụ | Nâng cấp thành thao tác tức thì không tải lại trang (lọc giày, chuyển tab, cập nhật giỏ hàng mượt mà). |
