---
name: 05-phan-tich-va-tai-tao-giao-dien
description: >-
  Kỹ năng khảo sát, bóc tách cấu trúc thành phần từ hai trang web mẫu
  (nd-shoes.mysapo.net và SHD Admin) để tái tạo thành hệ thống giao diện
  chuẩn thương hiệu SHD. Kích hoạt khi xây dựng các màn hình giao diện theo mẫu.
---

# Phân tích trang web mẫu và tái tạo giao diện thương hiệu SHD

Kỹ năng này được Việt hóa và điều chỉnh từ kho mã nguồn `JCodesMore/ai-website-cloner-template` (`clone-website`), giúp trợ lý AI không sao chép máy móc mà biết cách bóc tách tinh hoa bố cục của trang mẫu rồi khoác lên bộ nhận diện mới của thương hiệu SHD.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Quy định quy trình 5 bước chuẩn mực để phân tích một trang web mẫu và tái cấu trúc thành các thành phần mã nguồn sạch sẽ.
- **[`phan-tich-mau-nd-shoes.md`](./phan-tich-mau-nd-shoes.md)**: Hồ sơ khảo sát chi tiết giao diện khách hàng `https://nd-shoes.mysapo.net/` và bảng quy đổi sang thiết kế của SHD.
- **[`phan-tich-mau-quan-tri-admin.md`](./phan-tich-mau-quan-tri-admin.md)**: Hồ sơ khảo sát chi tiết giao diện quản trị `SHD Admin` và bảng quy đổi sang hệ thống quản trị của SHD.

## 2. Quy trình 5 bước tái tạo và chuyển đổi giao diện

1. **Bước 1 - Khảo sát cấu trúc (Reconnaissance)**: Nhận diện toàn bộ các vùng chức năng từ trên xuống dưới của trang mẫu, cách sắp xếp lưới, kích thước chữ và các hiệu ứng tương tác.
2. **Bước 2 - Chuyển đổi hệ thống nhận diện (Brand adaptation)**: Giữ lại bố cục thông minh của trang mẫu nhưng thay thế hoàn toàn màu sắc và logo sang bộ nhận diện SHD (`#2E3092`, `#232DB0`, `#ED1B23`).
3. **Bước 3 - Đặc tả từng thành phần (Component specification)**: Chia giao diện lớn thành các khối độc lập có thể tái sử dụng (như thẻ sản phẩm, thanh lọc, bảng dữ liệu, thẻ thống kê).
4. **Bước 4 - Xây dựng và lắp ghép (Modular build & assembly)**: Viết mã cho từng thành phần và ghép nối với nguồn dữ liệu thực tế của cửa hàng.
5. **Bước 5 - Đối chiếu chất lượng hiển thị (Visual QA)**: Kiểm tra lại giao diện vừa tạo so với bản phân tích mẫu để đảm bảo đầy đủ tính năng và mượt mà trên mọi cỡ màn hình.
