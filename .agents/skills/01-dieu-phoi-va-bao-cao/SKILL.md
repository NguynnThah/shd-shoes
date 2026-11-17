---
name: 01-dieu-phoi-va-bao-cao
description: >-
  Kỹ năng điều phối luồng làm việc tổng thể và chuẩn hóa báo cáo khi xây dựng
  website bán giày SHD. Kích hoạt ở đầu mỗi giai đoạn làm việc hoặc khi cần xác
  định lộ trình kết hợp các kỹ năng từ phân tích, thiết kế đến lập trình và kiểm thử.
---

# Điều phối luồng làm việc và chuẩn hóa báo cáo

Kỹ năng này đóng vai trò là trung tâm chỉ huy của toàn bộ dự án xây dựng website bán giày SHD, được kế thừa từ kỹ năng định tuyến `using-agent-skills` trong bộ `addyosmani/agent-skills` và tích hợp quy chế báo cáo minh bạch theo yêu cầu của dự án.

## 1. Mục đích của các tệp `.md` trong kỹ năng này

- **`SKILL.md`** (tệp hiện tại): Định nghĩa nguyên tắc vận hành cốt lõi, thứ tự ưu tiên khi giải quyết công việc và quy trình phối hợp giữa các kỹ năng chuyên môn.
- **[`quy-trinh-bao-cao.md`](./quy-trinh-bao-cao.md)**: Quy định chi tiết cấu trúc báo cáo 3 phần bắt buộc sau mỗi bước làm việc (đã làm được những gì, tại sao lại làm cách đó, cách đó có gì khác so với cách cũ).
- **[`ban-do-dieu-phoi-skill.md`](./ban-do-dieu-phoi-skill.md)**: Bảng phân luồng giúp chọn đúng kỹ năng chuyên môn cho từng yêu cầu cụ thể trong quy trình xây dựng web từ đầu đến cuối.

## 2. Nguyên tắc điều phối cốt lõi

1. **Hiểu rõ trước khi viết mã**: Không bao giờ nhảy vào viết mã ngay khi yêu cầu còn mơ hồ. Luôn đối chiếu với đặc tả nghiệp vụ và bộ nhận diện thương hiệu SHD trước tiên.
2. **Làm từng phần nhỏ nhưng hoàn chỉnh**: Mỗi bước triển khai phải tạo ra kết quả có thể kiểm tra và chạy thử được ngay, thay vì viết hàng loạt tệp tin rời rạc nhưng không kết nối với nhau.
3. **Luôn giữ đúng bản sắc thương hiệu SHD**: Mọi thành phần giao diện từ nút bấm, thẻ sản phẩm đến bảng quản trị đều phải tuân thủ bảng màu lấy từ logo SHD (`#2E3092`, `#232DB0`, `#ED1B23`).
4. **Báo cáo minh bạch ở mọi bước**: Không bao giờ kết thúc một lượt làm việc mà chỉ thông báo ngắn gọn. Luôn đọc và áp dụng mẫu trong [`quy-trinh-bao-cao.md`](./quy-trinh-bao-cao.md).

## 3. Quy trình 4 bước xử lý một yêu cầu

1. **Bước 1 - Phân loại yêu cầu**: Tra cứu [`ban-do-dieu-phoi-skill.md`](./ban-do-dieu-phoi-skill.md) để xác định yêu cầu hiện tại thuộc giai đoạn nào (đặc tả, thiết kế thẩm mỹ, dựng bản mẫu, phân tích trang mẫu, lập trình kỹ thuật hay kiểm thử).
2. **Bước 2 - Nạp tài liệu chuyên môn**: Đọc tệp `SKILL.md` và các tệp `.md` thành phần của kỹ năng tương ứng để nắm đầy đủ quy chuẩn.
3. **Bước 3 - Thực thi và tự kiểm chứng**: Tiến hành tạo hoặc cập nhật mã nguồn, sau đó tự kiểm tra kết quả để đảm bảo không phát sinh lỗi cú pháp hoặc lệch bố cục.
4. **Bước 4 - Lập báo cáo chi tiết**: Trình bày báo cáo cho người dùng theo đúng 3 mục quy định tại [`quy-trinh-bao-cao.md`](./quy-trinh-bao-cao.md).
