# Kỹ thuật xây dựng giao diện khách hàng (Storefront)

Tài liệu này hướng dẫn các tiêu chuẩn kỹ thuật khi lập trình giao diện mua sắm phía khách hàng của thương hiệu SHD (theo bố cục mẫu ND Shoes).

## 1. Quản lý trạng thái giỏ hàng và chọn biến thể giày

1. **Logic chọn màu sắc và kích cỡ trên trang sản phẩm**:
   - Khi khách hàng chọn một màu giày, bộ ảnh hiển thị và danh sách các cỡ giày (`35` - `45`) phải cập nhật theo đúng tồn kho của màu đó.
   - Các cỡ giày hết hàng phải được vô hiệu hóa rõ ràng. Không cho phép bấm nút thêm vào giỏ nếu khách chưa chọn cỡ giày.
2. **Giỏ hàng thông minh lưu trữ bền vững**:
   - Trạng thái giỏ hàng được đồng bộ tức thì với bộ nhớ trình duyệt hoặc máy chủ để khi khách tải lại trang, các đôi giày đã chọn vẫn được giữ nguyên.
   - Khi thêm sản phẩm vào giỏ, hiển thị thông báo mượt mà và tự động cập nhật con số trên huy hiệu đỏ `#ED1B23` ở đầu trang.

## 2. Kỹ thuật lọc, tìm kiếm và điều hướng nhanh

1. **Bộ lọc đa tiêu chí không tải lại trang**:
   - Khi khách tích chọn cỡ giày (ví dụ: cỡ `41`, `42`) hoặc kéo thanh khoảng giá, danh sách sản phẩm phải lọc ngay lập tức và đồng bộ lên thanh địa chỉ để khách có thể sao chép đường dẫn chia sẻ.
2. **Cửa sổ xem nhanh sản phẩm (Quick view modal)**:
   - Cho phép xem ảnh, giá, chọn màu, chọn cỡ và thêm vào giỏ ngay trên trang chủ hoặc trang danh mục giống hệt trải nghiệm của ND Shoes.

## 3. Tối ưu hiển thị đa thiết bị và chuẩn tìm kiếm (Responsive & SEO)

- **Trên điện thoại di động**: Thanh điều hướng thu gọn thành ngăn kéo trượt mượt mà; ở trang chi tiết sản phẩm, nút thêm vào giỏ và mua ngay được ghim cố định ở cạnh dưới màn hình để khách dễ bấm bằng một ngón tay cái.
- **Cấu trúc thẻ ngữ nghĩa**: Sử dụng đúng các thẻ tiêu đề (`h1`, `h2`, `h3`), mô tả ảnh (`alt`) đầy đủ tên giày SHD để tối ưu hóa công cụ tìm kiếm.
