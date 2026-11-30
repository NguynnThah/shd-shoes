---
name: 06-xay-dung-ky-thuat-end-to-end
description: >-
  Kỹ năng lập trình toàn diện từ cơ sở dữ liệu, giao diện lập trình phía máy
  chủ đến giao diện khách hàng và giao diện quản trị. Kích hoạt trong suốt quá
  trình viết mã nguồn xây dựng các tính năng của website bán giày SHD.
---

# Xây dựng kỹ thuật hệ thống từ đầu đến cuối (End-to-end)

Kỹ năng này được tổng hợp và Việt hóa từ nhóm kỹ năng xây dựng cốt lõi (`incremental-implementation`, `frontend-ui-engineering`, `api-and-interface-design`, `test-driven-development`, `source-driven-development`) trong bộ `addyosmani/agent-skills`.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Định nghĩa phương pháp lập trình theo từng lát cắt dọc và quy tắc tổ chức mã nguồn sạch sẽ, dễ mở rộng.
- **[`kien-truc-du-lieu-va-api.md`](./kien-truc-du-lieu-va-api.md)**: Thiết kế cấu trúc cơ sở dữ liệu chuẩn cho ngành giày dép và danh sách các điểm cuối giao tiếp dữ liệu giữa giao diện với máy chủ.
- **[`ky-thuat-giao-dien-storefront.md`](./ky-thuat-giao-dien-storefront.md)**: Quy chuẩn lập trình giao diện khách hàng mượt mà, quản lý giỏ hàng, lọc sản phẩm và tối ưu hiển thị đa thiết bị.
- **[`ky-thuat-giao-dien-admin.md`](./ky-thuat-giao-dien-admin.md)**: Quy chuẩn lập trình hệ thống quản trị SHD Admin, xử lý biểu mẫu sản phẩm đa biến thể, bảng dữ liệu và biểu đồ thống kê.

## 2. Nguyên tắc lập trình cốt lõi

1. **Triển khai theo từng lát cắt hoàn chỉnh (Thin vertical slices)**:
   - Khi làm một tính năng (ví dụ: đặt mua giày), hãy làm trọn vẹn từ dữ liệu -> xử lý đơn hàng -> giao diện đặt hàng -> hiển thị đơn vừa đặt bên trang quản trị, thay vì viết hàng chục tệp tin bỏ dở.
2. **Dữ liệu thống nhất giữa khách hàng và quản trị**:
   - Cả trang bán hàng và trang quản trị phải đọc và ghi trên cùng một nguồn dữ liệu chuẩn xác. Không để xảy ra tình trạng sửa giá hoặc thêm sản phẩm bên trang quản trị mà trang bán hàng không thay đổi.
3. **Đầy đủ các trạng thái giao diện**:
   - Mọi màn hình tải dữ liệu đều phải xử lý đủ 4 trạng thái: đang tải (hiệu ứng khung xương chờ), có dữ liệu, không có dữ liệu (ví dụ: không tìm thấy đôi giày nào khớp bộ lọc) và khi xảy ra lỗi.
