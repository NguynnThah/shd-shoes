# Bản đồ điều phối kỹ năng xây dựng web từ đầu đến cuối

Tài liệu này giúp định tuyến chính xác từng công việc trong quá trình phát triển website bán giày SHD về đúng bộ kỹ năng chuyên trách.

## 1. Sơ đồ luồng công việc tổng thể

```mermaid
flowchart TD
    A["Tiếp nhận yêu cầu từ người dùng"] --> B["01. Điều phối và báo cáo"]
    B --> C["02. Đặc tả nghiệp vụ và lập kế hoạch"]
    C --> D["03. Định hướng thẩm mỹ và nhận diện SHD"]
    D --> E["05. Phân tích trang mẫu ND Shoes và SHD Admin"]
    E --> F["04. Dựng bản mẫu giao diện Bao design"]
    F --> G["06. Xây dựng kỹ thuật đầu cuối"]
    G --> H["07. Kiểm thử trình duyệt, bảo mật và bàn giao"]
    H --> I["Báo cáo chi tiết 3 phần cho người dùng"]
```

## 2. Bảng ánh xạ tình huống thực tế sang từng kỹ năng

| Khi cần thực hiện công việc... | Kích hoạt kỹ năng | Tệp `.md` cần đọc ngay |
| :--- | :--- | :--- |
| Làm rõ tính năng, xác định cấu trúc sản phẩm giày, kích cỡ, tồn kho, luồng đặt hàng | `02-dac-ta-va-lap-ke-hoach` | `dac-ta-nghiep-vu-ban-giay.md`, `ke-hoach-trien-khai-end-to-end.md` |
| Chọn mã màu theo logo SHD, chọn phông chữ, căn chỉnh khoảng cách, làm đẹp giao diện | `03-tham-my-va-nhan-dien-shd` | `he-thong-mau-sac-va-chu-viet.md`, `tieu-chuan-chong-ai-slop.md` |
| Dựng nhanh giao diện xem trước cho trang chủ bán giày hoặc trang quản trị | `04-thiet-ke-ban-mau-bao-design` | `khung-bo-cuc-trang-ban-hang.md`, `khung-bo-cuc-trang-quan-tri.md` |
| Học hỏi bố cục của `nd-shoes.mysapo.net` để làm trang khách hàng | `05-phan-tich-va-tai-tao-giao-dien` | `phan-tich-mau-nd-shoes.md` |
| Học hỏi bố cục của `SHD Admin` để làm trang quản trị cửa hàng | `05-phan-tich-va-tai-tao-giao-dien` | `phan-tich-mau-quan-tri-admin.md` |
| Thiết kế cơ sở dữ liệu, viết xử lý giỏ hàng, đơn hàng, đăng nhập, phân quyền | `06-xay-dung-ky-thuat-end-to-end` | `kien-truc-du-lieu-va-api.md` |
| Lập trình chi tiết trang khách hàng và trang quản trị kết nối dữ liệu thật | `06-xay-dung-ky-thuat-end-to-end` | `ky-thuat-giao-dien-storefront.md`, `ky-thuat-giao-dien-admin.md` |
| Kiểm tra lỗi hiển thị trên điện thoại, máy tính, rà soát bảo mật và tối ưu tốc độ | `07-kiem-thu-bao-mat-va-ban-giao` | `danh-muc-kiem-thu-trinh-duyet.md`, `bao-mat-hieu-nang-va-trien-khai.md` |

## 3. Nguyên tắc kết hợp nhiều kỹ năng cùng lúc

- Khi làm **giao diện khách hàng**, luôn kết hợp 3 kỹ năng: `03-tham-my-va-nhan-dien-shd` (lấy màu sắc và quy chuẩn thẩm mỹ) + `05-phan-tich-va-tai-tao-giao-dien` (lấy bố cục từ ND Shoes) + `06-xay-dung-ky-thuat-end-to-end` (viết mã nguồn và kết nối giỏ hàng).
- Khi làm **giao diện quản trị**, luôn kết hợp 3 kỹ năng: `03-tham-my-va-nhan-dien-shd` (đồng bộ màu thương hiệu SHD cho bảng điều khiển) + `05-phan-tich-va-tai-tao-giao-dien` (lấy bố cục từ SHD Admin) + `06-xay-dung-ky-thuat-end-to-end` (lập trình bảng biểu, biểu đồ và thao tác dữ liệu).
