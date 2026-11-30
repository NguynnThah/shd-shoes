# Quy trình báo cáo chi tiết trong quá trình làm việc

Tài liệu này quy định chuẩn mực giao tiếp và báo cáo tiến độ bắt buộc mà trợ lý AI phải tuân thủ sau mỗi bước thực hiện trong dự án website bán giày SHD.

## 1. Quy tắc trình bày ngôn ngữ

- Sử dụng tiếng Việt tự nhiên, mạch lạc, rõ nghĩa.
- Tuân thủ quy tắc **đầu câu viết hoa, còn lại viết thường** ở tất cả các tiêu đề, mục lục và danh sách gạch đầu dòng (chỉ viết hoa các tên riêng như SHD, Sapo, SHD Admin hoặc từ viết tắt kỹ thuật như HTML, CSS, API, SQL).
- Giải thích các khái niệm kỹ thuật bằng ngôn từ dễ hiểu, đi thẳng vào trọng tâm.

## 2. Cấu trúc báo cáo 3 phần bắt buộc

Mỗi khi hoàn thành một nhiệm vụ (dù là thiết lập cấu trúc, thiết kế giao diện, viết xử lý dữ liệu hay sửa lỗi), báo cáo gửi tới người dùng phải luôn có đủ 3 phần dưới đây:

### Phần 1: Đã làm được những gì

- Liệt kê cụ thể các thư mục, tệp tin vừa được tạo mới hoặc cập nhật (kèm đường dẫn có thể nhấp chuột).
- Tóm tắt rõ các chức năng, giao diện hoặc cấu hình đã hoàn thành trong bước này.
- Nêu rõ trạng thái kiểm tra thực tế (ví dụ: đã trích xuất mã màu từ ảnh logo, đã kiểm tra cấu trúc thư mục, đã chạy thử giao diện trên trình duyệt).

### Phần 2: Tại sao lại làm cách đó

- **Lý do về nghiệp vụ**: Giải thích cách làm này giải quyết bài toán bán giày trực tuyến hoặc quản trị cửa hàng của thương hiệu SHD như thế nào.
- **Lý do về thẩm mỹ và trải nghiệm**: Giải thích vì sao chọn bố cục, màu sắc hoặc luồng thao tác đó (ví dụ: dùng màu xanh `#2E3092` làm nền thanh điều hướng để tạo cảm giác vững chãi, dùng màu đỏ `#ED1B23` cho nút mua hàng để thu hút sự chú ý).
- **Lý do về kỹ thuật**: Giải thích vì sao cấu trúc mã nguồn hoặc cơ sở dữ liệu được tổ chức như vậy để dễ bảo trì, mở rộng và chạy mượt.

### Phần 3: Cách đó có gì khác so với cách cũ

Bảng hoặc danh sách đối chiếu trực tiếp giữa **cách làm mới theo bộ kỹ năng** và **cách làm cũ thông thường**:

- **Về quy trình làm việc**: So sánh việc có đặc tả, phân tích mẫu và kiểm chứng từng bước so với kiểu viết mã tự phát, làm đến đâu sửa đến đó.
- **Về chất lượng giao diện**: So sánh giao diện có định hướng thẩm mỹ riêng của SHD (theo `taste-skill` và `bao-design`) với giao diện rập khuôn, nhạt nhòa thường thấy khi yêu cầu AI tự viết trang web mà không có bộ kỹ năng.
- **Về độ ổn định kỹ thuật**: So sánh kiến trúc tách bạch rõ ràng giữa trang khách hàng, trang quản trị và tầng dữ liệu (theo `addyosmani/agent-skills`) với cách viết mã trộn lẫn khó nâng cấp.

## 3. Mẫu khung báo cáo chuẩn để áp dụng

```markdown
## Báo cáo kết quả thực hiện: [Tên hạng mục công việc]

### 1. Đã làm được những gì
- Hoàn thành [nội dung 1] tại tệp [đường dẫn tệp].
- Thiết lập [nội dung 2] đáp ứng yêu cầu [mô tả ngắn].

### 2. Tại sao lại làm cách đó
- Về mặt nhận diện thương hiệu và trải nghiệm: [Giải thích lý do].
- Về mặt kỹ thuật và vận hành hệ thống: [Giải thích lý do].

### 3. Cách đó có gì khác so với cách cũ
- **Cách cũ**: [Mô tả hạn chế của cách làm truyền thống hoặc cách AI tự sinh mã thông thường].
- **Cách mới đang áp dụng**: [Mô tả sự cải tiến cụ thể về độ chính xác, thẩm mỹ, tốc độ và khả năng mở rộng].
```
