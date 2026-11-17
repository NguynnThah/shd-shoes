---
name: 04-thiet-ke-ban-mau-bao-design
description: >-
  Kỹ năng thiết kế bản mẫu giao diện trực quan và xây dựng khung bố cục cho
  trang bán hàng và trang quản trị. Kích hoạt khi cần dựng nhanh nguyên mẫu
  giao diện hoặc thống nhất cấu trúc các vùng hiển thị trước khi ghép mã.
---

# Thiết kế bản mẫu giao diện theo phương pháp Bao design

Kỹ năng này được chuyển ngữ và phát triển từ kho kỹ năng `ke-pan/bao-design` (nhánh phát triển của `JimLiu/baoyu-design`), chuyên dùng để chuyển hóa ý tưởng và bảng màu thương hiệu thành các bản thiết kế giao diện trực quan, hoàn chỉnh.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Hướng dẫn quy trình thiết kế nguyên mẫu giao diện và cách tổ chức hệ thống thành phần trực quan.
- **[`khung-bo-cuc-trang-ban-hang.md`](./khung-bo-cuc-trang-ban-hang.md)**: Quy định chi tiết cấu trúc bố cục từng khối trên các màn hình dành cho khách mua giày.
- **[`khung-bo-cuc-trang-quan-tri.md`](./khung-bo-cuc-trang-quan-tri.md)**: Quy định chi tiết cấu trúc bố cục từng khối trên các màn hình dành cho người quản trị cửa hàng.

## 2. Quy trình thiết kế bản mẫu 3 bước

1. **Bước 1 - Định hình lưới bố cục và phân cấp thị giác**:
   - Xác định rõ vùng nào người dùng sẽ nhìn thấy đầu tiên (ảnh quảng cáo chính hoặc thẻ chỉ số doanh thu), vùng nào là luồng thao tác chính và vùng nào là thông tin bổ trợ.
2. **Bước 2 - Áp dụng hệ thống biến thiết kế SHD**:
   - Đưa toàn bộ bảng màu (`#2E3092`, `#232DB0`, `#ED1B23`), phông chữ và quy tắc khoảng cách từ kỹ năng `03-tham-my-va-nhan-dien-shd` vào khung bố cục.
3. **Bước 3 - Tạo nguyên mẫu có khả năng tương tác thực tế**:
   - Các bản mẫu giao diện không chỉ là hình vẽ tĩnh mà phải có đầy đủ trạng thái di chuột, chuyển tab, đóng/mở giỏ hàng hoặc lọc dữ liệu để kiểm nghiệm trải nghiệm người dùng ngay lập tức.
