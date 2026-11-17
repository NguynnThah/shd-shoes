---
name: 02-dac-ta-va-lap-ke-hoach
description: >-
  Kỹ năng làm rõ yêu cầu, viết tài liệu đặc tả nghiệp vụ bán giày và chia nhỏ kế
  hoạch triển khai từ đầu đến cuối. Kích hoạt trước khi viết mã cho dự án hoặc
  khi thêm một phân hệ chức năng mới.
---

# Đặc tả yêu cầu và lập kế hoạch triển khai

Kỹ năng này được tổng hợp và Việt hóa từ các kỹ năng giai đoạn định nghĩa và lập kế hoạch (`interview-me`, `idea-refine`, `spec-driven-development`, `planning-and-task-breakdown`) trong bộ `addyosmani/agent-skills`.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Hướng dẫn quy trình chuyển đổi yêu cầu tổng quát của người dùng thành bản đặc tả rõ ràng và danh sách công việc có thể kiểm chứng.
- **[`dac-ta-nghiep-vu-ban-giay.md`](./dac-ta-nghiep-vu-ban-giay.md)**: Tài liệu quy định chi tiết toàn bộ luồng nghiệp vụ cốt lõi của website bán giày SHD cho cả phía khách mua hàng và phía quản trị viên.
- **[`ke-hoach-trien-khai-end-to-end.md`](./ke-hoach-trien-khai-end-to-end.md)**: Lộ trình phân rã dự án thành 6 chặng công việc tuần tự từ nền tảng đến hoàn thiện để tránh bỏ sót tính năng.

## 2. Nguyên tắc làm việc theo đặc tả

1. **Làm rõ điểm chưa tường minh**: Nếu một tính năng có nhiều cách hiểu (ví dụ: thanh toán chuyển khoản hay tiền mặt khi nhận hàng, quản lý tồn kho theo từng cỡ giày hay theo mẫu giày), hãy kiểm tra trong [`dac-ta-nghiep-vu-ban-giay.md`](./dac-ta-nghiep-vu-ban-giay.md) hoặc hỏi ngắn gọn người dùng trước khi làm.
2. **Viết đặc tả trước, viết mã sau**: Mỗi phân hệ đều phải xác định rõ dữ liệu đầu vào, giao diện hiển thị, hành vi khi người dùng thao tác và các trường hợp ngoại lệ (như hết size giày, mã giảm giá hết hạn).
3. **Chia nhỏ công việc thành các bước độc lập**: Tuân thủ lộ trình trong [`ke-hoach-trien-khai-end-to-end.md`](./ke-hoach-trien-khai-end-to-end.md), đảm bảo hoàn thành dứt điểm từng bước rồi mới chuyển sang bước kế tiếp.
