---
name: 07-kiem-thu-bao-mat-va-ban-giao
description: >-
  Kỹ năng kiểm tra giao diện thực tế trên trình duyệt, gỡ lỗi, rà soát bảo mật,
  tối ưu tốc độ tải trang và đóng gói bàn giao. Kích hoạt sau khi lập trình xong
  một phân hệ hoặc trước khi hoàn tất bàn giao sản phẩm cho người dùng.
---

# Kiểm thử trình duyệt, bảo mật, tối ưu hiệu năng và bàn giao

Kỹ năng này được tổng hợp và Việt hóa từ các kỹ năng giai đoạn kiểm chứng, đánh giá và phát hành (`browser-testing-with-devtools`, `debugging-and-error-recovery`, `code-review-and-quality`, `security-and-hardening`, `performance-optimization`, `shipping-and-launch`) trong bộ `addyosmani/agent-skills`, kết hợp cùng quy trình kiểm tra trình duyệt thực tế của `Leonxlnx/taste-skill`.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Định nghĩa quy trình kiểm soát chất lượng cuối cùng trước khi báo cáo hoàn thành công việc.
- **[`danh-muc-kiem-thu-trinh-duyet.md`](./danh-muc-kiem-thu-trinh-duyet.md)**: Kịch bản kiểm tra hiển thị và thao tác thực tế trên trình duyệt ở nhiều độ phân giải màn hình cho cả trang bán hàng và trang quản trị.
- **[`bao-mat-hieu-nang-va-trien-khai.md`](./bao-mat-hieu-nang-va-trien-khai.md)**: Các tiêu chuẩn bảo vệ an toàn dữ liệu thương mại điện tử, tối ưu tốc độ tải trang và hướng dẫn đóng gói vận hành.

## 2. Nguyên tắc không bàn giao khi chưa kiểm chứng

1. **Kiểm tra bằng mắt thật trên trình duyệt thật**: Không chỉ dựa vào việc mã nguồn biên dịch thành công. Phải chạy máy chủ cục bộ và kiểm tra giao diện thực tế để phát hiện các lỗi lệch hàng, tràn chữ, ảnh không hiển thị hoặc màu chữ thiếu độ tương phản.
2. **Kiểm tra trọn vẹn luồng nghiệp vụ**: Đóng vai khách hàng thực hiện chọn cỡ giày -> thêm vào giỏ -> áp mã giảm giá -> đặt hàng, sau đó đóng vai quản trị viên vào trang Admin kiểm tra đơn hàng đó xuất hiện và duyệt đơn.
3. **Sửa lỗi tận gốc**: Khi phát hiện lỗi trong bảng điều khiển trình duyệt hoặc máy chủ, phải tìm đúng nguyên nhân gốc rễ để xử lý triệt để trước khi bàn giao.
