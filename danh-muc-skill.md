# Danh mục chi tiết bộ kỹ năng xây dựng website bán giày SHD

Tài liệu này giải thích rõ cấu trúc thư mục kỹ năng trong dự án, nguồn gốc kế thừa từ 4 kho mã nguồn mở và mục đích sử dụng cụ thể của từng tệp `.md`.

## 1. Nguồn gốc kế thừa và cách tổ chức

Bộ kỹ năng của dự án được tổng hợp, chọn lọc và chuyển ngữ sang tiếng Việt từ 4 bộ công cụ chuẩn quốc tế:

- **Leonxlnx/taste-skill**: Cung cấp tư duy thẩm mỹ giao diện, kiểm soát khoảng trắng, phông chữ, chuyển động và loại bỏ các thiết kế rập khuôn máy móc.
- **JCodesMore/ai-website-cloner-template**: Cung cấp quy trình khảo sát, bóc tách cấu trúc trang web mẫu thành các thành phần nhỏ để tái tạo chính xác và sạch sẽ.
- **ke-pan/bao-design** (nhánh phát triển từ `baoyu-design`): Cung cấp phương pháp dựng bản mẫu giao diện trực quan và xây dựng hệ thống quy chuẩn thiết kế đồng bộ.
- **addyosmani/agent-skills**: Cung cấp quy trình kỹ thuật phần mềm bài bản xuyên suốt từ khâu phân tích yêu cầu, lập kế hoạch, viết mã phía máy chủ và giao diện, kiểm thử trình duyệt, bảo mật cho đến khi triển khai thực tế.

Lưu ý về tên tệp: Riêng hai tên tệp `AGENTS.md` (ở thư mục gốc) và `SKILL.md` (ở mỗi thư mục kỹ năng) được giữ chữ in hoa theo yêu cầu nhận diện tự động của hệ thống. Tất cả các tệp tài liệu chuyên môn còn lại đều được đặt tên viết thường không dấu và trình bày theo đúng quy tắc đầu câu viết hoa, còn lại viết thường.

---

## 2. Giải thích mục đích từng tệp `.md` trong toàn bộ hệ thống

### 2.1. Thư mục gốc dự án (`d:\SHD - Website\`)

1. **`AGENTS.md`**: Tệp quy tắc trung tâm luôn được hệ thống đọc tự động đầu tiên. Dùng để khóa chặt quy chuẩn viết tiếng Việt dễ đọc, bảng màu nhận diện thương hiệu từ logo SHD và quy tắc báo cáo 3 phần bắt buộc sau mỗi bước làm việc.
2. **`danh-muc-skill.md`** (tệp hiện tại): Sổ tay tra cứu dành cho người dùng và trợ lý AI để biết chính xác từng tệp `.md` trong dự án nằm ở đâu và phục vụ mục đích gì.

### 2.2. Kỹ năng 01: Điều phối và báo cáo (`.agents/skills/01-dieu-phoi-va-bao-cao/`)
*Kế thừa từ kỹ năng định tuyến `using-agent-skills` của `addyosmani/agent-skills` kết hợp quy tắc báo cáo riêng của dự án.*

1. **`SKILL.md`**: Tệp kích hoạt kỹ năng điều phối. Dùng khi bắt đầu bất kỳ yêu cầu mới nào để xác định thứ tự các bước cần làm và nhắc nhở quy tắc vận hành chung.
2. **`quy-trinh-bao-cao.md`**: Dùng để định dạng câu trả lời của AI sau mỗi bước thực hiện, bắt buộc giải trình rõ: đã làm được những gì, tại sao lại làm cách đó, và cách đó có gì khác so với cách cũ.
3. **`ban-do-dieu-phoi-skill.md`**: Dùng làm bảng chỉ dẫn giúp AI chọn đúng kỹ năng chuyên môn (từ 02 đến 07) tương ứng với từng giai đoạn phát triển trang web.

### 2.3. Kỹ năng 02: Đặc tả và lập kế hoạch (`.agents/skills/02-dac-ta-va-lap-ke-hoach/`)
*Kế thừa từ nhóm kỹ năng xác định yêu cầu và lập kế hoạch (`interview-me`, `spec-driven-development`, `planning-and-task-breakdown`) của `addyosmani/agent-skills`.*

1. **`SKILL.md`**: Tệp hướng dẫn chính cho giai đoạn chuẩn bị trước khi viết mã. Dùng khi cần phân tích tính năng mới, đặt câu hỏi làm rõ ý muốn của người dùng và lập danh sách công việc.
2. **`dac-ta-nghiep-vu-ban-giay.md`**: Dùng làm tài liệu gốc quy định các luồng nghiệp vụ đặc thù của ngành giày dép (quản lý kích cỡ từ 35 đến 45, màu sắc, kiểm tra tồn kho theo từng biến thể, tính phí vận chuyển, áp mã giảm giá và xử lý trạng thái đơn hàng).
3. **`ke-hoach-trien-khai-end-to-end.md`**: Dùng để chia quá trình xây dựng trang web thành các chặng nhỏ có thể kiểm tra độc lập, giúp quá trình viết mã không bị sót tính năng hoặc chồng chéo.

### 2.4. Kỹ năng 03: Thẩm mỹ và nhận diện SHD (`.agents/skills/03-tham-my-va-nhan-dien-shd/`)
*Kế thừa từ `Leonxlnx/taste-skill` kết hợp phân tích bảng màu từ hình ảnh logo SHD.*

1. **`SKILL.md`**: Tệp hướng dẫn chính về mặt mỹ thuật giao diện. Dùng mỗi khi thiết kế hoặc chỉnh sửa giao diện để đảm bảo trang web mang đậm chất thể thao, hiện đại và đồng nhất với thương hiệu SHD.
2. **`he-thong-mau-sac-va-chu-viet.md`**: Dùng để tra cứu mã màu chính xác trích xuất từ logo SHD (xanh chàm `#2E3092`, xanh coban `#232DB0`, đỏ thể thao `#ED1B23`), quy tắc phân bổ màu sắc cho nút bấm, nhãn giá, thẻ sản phẩm và bộ phông chữ tiếng Việt chuẩn.
3. **`tieu-chuan-chong-ai-slop.md`**: Dùng làm bộ lọc kiểm tra giao diện nhằm loại bỏ các thói quen xấu của AI (như dùng màu tím chuyển sắc sáo rỗng, lạm dụng biểu tượng cảm xúc, chia cột đều tăm tắp gây nhàm chán hoặc để khoảng trắng thiếu chủ đích).

### 2.5. Kỹ năng 04: Thiết kế bản mẫu Bao design (`.agents/skills/04-thiet-ke-ban-mau-bao-design/`)
*Kế thừa từ `ke-pan/bao-design` (`JimLiu/baoyu-design`).*

1. **`SKILL.md`**: Tệp hướng dẫn quy trình dựng bản mẫu giao diện tĩnh hoàn chỉnh trước khi đi vào lập trình phức tạp. Dùng khi người dùng muốn xem trước hình dáng trang chủ, trang chi tiết giày hoặc trang quản trị.
2. **`khung-bo-cuc-trang-ban-hang.md`**: Dùng để định hình chi tiết vị trí từng khối giao diện trên các trang dành cho người mua hàng (thanh đầu trang, vùng ảnh quảng cáo lớn, lưới sản phẩm, bộ lọc thông minh, cửa sổ xem nhanh, giỏ hàng và thanh toán).
3. **`khung-bo-cuc-trang-quan-tri.md`**: Dùng để định hình chi tiết vị trí từng khối giao diện trên hệ thống quản trị (thanh điều hướng dọc có thể thu gọn, thẻ chỉ số kinh doanh, biểu đồ doanh thu, bảng quản lý sản phẩm và chi tiết đơn hàng).

### 2.6. Kỹ năng 05: Phân tích và tái tạo giao diện (`.agents/skills/05-phan-tich-va-tai-tao-giao-dien/`)
*Kế thừa từ `JCodesMore/ai-website-cloner-template`.*

1. **`SKILL.md`**: Tệp hướng dẫn quy trình 5 bước để khảo sát một trang web mẫu, bóc tách từng thành phần giao diện và viết lại bằng mã nguồn hiện đại.
2. **`phan-tich-mau-nd-shoes.md`**: Dùng làm bản thiết kế chi tiết khi xây dựng giao diện khách hàng dựa trên mẫu `https://nd-shoes.mysapo.net/`, chỉ rõ những điểm cần giữ lại về mặt bố cục và những điểm cần thay đổi sang bộ màu SHD.
3. **`phan-tich-mau-quan-tri-admin.md`**: Dùng làm bản thiết kế chi tiết khi xây dựng giao diện quản trị dựa trên mẫu `SHD Admin`, liệt kê đầy đủ các màn hình chức năng quản lý cửa hàng cần tái tạo.

### 2.7. Kỹ năng 06: Xây dựng kỹ thuật end-to-end (`.agents/skills/06-xay-dung-ky-thuat-end-to-end/`)
*Kế thừa từ nhóm kỹ năng xây dựng (`incremental-implementation`, `frontend-ui-engineering`, `api-and-interface-design`, `test-driven-development`) của `addyosmani/agent-skills`.*

1. **`SKILL.md`**: Tệp hướng dẫn tổng thể cho giai đoạn viết mã nguồn thực tế, đảm bảo kết nối thông suốt giữa cơ sở dữ liệu, tầng xử lý phía máy chủ và hai giao diện (khách hàng cùng quản trị).
2. **`kien-truc-du-lieu-va-api.md`**: Dùng để thiết kế cấu trúc cơ sở dữ liệu chuẩn cho cửa hàng giày và quy định chuẩn giao tiếp dữ liệu giữa giao diện với máy chủ.
3. **`ky-thuat-giao-dien-storefront.md`**: Dùng để hướng dẫn viết mã cho trang bán hàng phía khách, xử lý tương tác chọn kích cỡ giày, cập nhật giỏ hàng tức thì, tìm kiếm nhanh và tối ưu hiển thị trên điện thoại.
4. **`ky-thuat-giao-dien-admin.md`**: Dùng để hướng dẫn viết mã cho trang quản trị, xử lý tải ảnh sản phẩm, cập nhật trạng thái đơn hàng, thống kê số liệu thực tế và bảo vệ trang quản trị bằng phân quyền đăng nhập.

### 2.8. Kỹ năng 07: Kiểm thử, bảo mật và bàn giao (`.agents/skills/07-kiem-thu-bao-mat-va-ban-giao/`)
*Kế thừa từ nhóm kỹ năng kiểm chứng và phát hành (`browser-testing-with-devtools`, `debugging-and-error-recovery`, `security-and-hardening`, `performance-optimization`, `shipping-and-launch`) của `addyosmani/agent-skills` và công cụ kiểm tra trình duyệt của `Leonxlnx/taste-skill`.*

1. **`SKILL.md`**: Tệp hướng dẫn giai đoạn rà soát chất lượng cuối cùng trước khi hoàn tất tính năng hoặc bàn giao sản phẩm.
2. **`danh-muc-kiem-thu-trinh-duyet.md`**: Dùng để kiểm tra thực tế trang web trên trình duyệt ở nhiều độ phân giải màn hình khác nhau, phát hiện sớm lỗi vỡ khung, tràn chữ hoặc nút bấm không hoạt động.
3. **`bao-mat-hieu-nang-va-trien-khai.md`**: Dùng để kiểm tra an toàn thông tin (chống sửa giá sản phẩm từ phía trình duyệt, bảo mật mật khẩu, kiểm tra dữ liệu đầu vào), tối ưu tốc độ tải trang và hướng dẫn khởi chạy hệ thống.
