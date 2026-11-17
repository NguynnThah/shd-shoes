# Quy tắc chung cho dự án website bán giày SHD

Tài liệu này thiết lập các quy tắc cốt lõi luôn được áp dụng trong toàn bộ quá trình xây dựng hệ thống website bán giày cho thương hiệu SHD (bao gồm giao diện khách hàng và giao diện quản trị).

## 1. Mục tiêu tổng thể của dự án

- **Giao diện khách hàng (Storefront)**: Xây dựng dựa trên bố cục và trải nghiệm mua sắm của trang mẫu `https://nd-shoes.mysapo.net/`, tối ưu cho ngành hàng giày thể thao và giày thời trang.
- **Giao diện quản trị (Admin)**: Xây dựng dựa trên cấu trúc bảng điều khiển thương mại điện tử của mẫu `eBazar` (`https://preview.themeforest.net/item/ebazar-ecommerce-react-admin-template/full_screen_preview/38084808`), phục vụ quản lý sản phẩm đa biến thể, tồn kho, đơn hàng, khách hàng và báo cáo doanh thu.
- **Phạm vi thực hiện**: Xây dựng hoàn chỉnh từ đầu đến cuối (end-to-end), bao gồm thiết kế giao diện, cơ sở dữ liệu, hệ thống xử lý phía máy chủ, kết nối dữ liệu và kiểm thử vận hành.

## 2. Quy chuẩn ngôn ngữ và trình bày

- Toàn bộ tài liệu, ghi chú, giải thích và giao diện người dùng được viết bằng tiếng Việt tự nhiên.
- Áp dụng quy tắc **đầu câu viết hoa, còn lại viết thường** (chỉ viết hoa chữ cái đầu câu và các danh từ riêng hoặc tên viết tắt như SHD, Sapo, eBazar, API, HTML, CSS) để văn bản mạch lạc, thoáng mắt và dễ đọc.
- Không lạm dụng kiểu viết hoa chữ cái đầu của mọi từ hoặc viết in hoa toàn bộ tiêu đề gây mỏi mắt.

## 3. Quy tắc báo cáo bắt buộc trong suốt quá trình làm việc

Sau mỗi bước thực hiện hoặc mỗi lần hoàn thành một hạng mục công việc, trợ lý AI bắt buộc phải trình bày báo cáo chi tiết gồm đúng 3 phần sau:

1. **Đã làm được những gì**: Liệt kê rõ ràng các tệp tin đã tạo hoặc chỉnh sửa, các tính năng đã hoàn thiện và kết quả cụ thể vừa đạt được.
2. **Tại sao lại làm cách đó**: Giải thích lý do về mặt kỹ thuật, thẩm mỹ thiết kế hoặc nghiệp vụ bán hàng đằng sau cách tiếp cận đã chọn.
3. **Cách đó có gì khác so với cách cũ**: So sánh trực tiếp phương pháp đang áp dụng (dựa trên bộ kỹ năng chuyên sâu) với cách làm thủ công truyền thống hoặc cách AI tự sinh mã rập khuôn trước đây để làm rõ giá trị mang lại.

## 4. Bộ nhận diện thương hiệu trích xuất từ logo SHD

Logo chính thức của thương hiệu được lưu tại `assets/brand/shd-logo.png`. Bảng màu nhận diện của toàn bộ trang web phải tuân thủ nghiêm ngặt các mã màu lấy từ biểu tượng ngọn núi xanh và dòng chữ SHD màu đỏ thể thao:

- **Màu chủ đạo (Xanh chàm đỉnh núi - Primary)**: `#2E3092` (tượng trưng cho sự vững chãi, tin cậy và bền bỉ).
- **Màu nhấn phụ (Xanh coban đường viền - Secondary)**: `#232DB0` (dùng cho các đường viền nhấn, liên kết và trạng thái di chuột phụ).
- **Màu hành động và điểm nhấn (Đỏ thể thao SHD - Accent)**: `#ED1B23` (dùng cho nút mua ngay, thêm vào giỏ hàng, nhãn giảm giá, thông báo quan trọng để kích thích chuyển đổi).
- **Màu nền sáng (Surface)**: `#FFFFFF` (trắng tinh khiết theo nền logo) kết hợp với `#F8F9FC` (xám xanh cực nhạt để phân tách các vùng nội dung).
- **Màu chữ (Typography)**: `#0F172A` cho tiêu đề và nội dung chính, `#475569` cho văn bản mô tả phụ.

## 5. Danh mục các bộ kỹ năng trong dự án và mục đích của từng tệp `.md`

Hệ thống kỹ năng nằm tại thư mục `.agents/skills/`, được tổng hợp và Việt hóa từ 4 bộ kỹ năng gốc (`Leonxlnx/taste-skill`, `JCodesMore/ai-website-cloner-template`, `ke-pan/bao-design`, `addyosmani/agent-skills`):

| Thư mục kỹ năng | Tệp `.md` bên trong | Mục đích sử dụng |
| :--- | :--- | :--- |
| `01-dieu-phoi-va-bao-cao` | `SKILL.md` | Hướng dẫn tổng quan cách điều phối công việc và kích hoạt đúng kỹ năng theo từng giai đoạn. |
| | `quy-trinh-bao-cao.md` | Quy định khung báo cáo 3 phần bắt buộc (đã làm gì, tại sao làm vậy, khác gì cách cũ). |
| | `ban-do-dieu-phoi-skill.md` | Sơ đồ tra cứu nhanh kỹ năng cần dùng cho từng yêu cầu cụ thể khi làm web. |
| `02-dac-ta-va-lap-ke-hoach` | `SKILL.md` | Quy trình làm rõ yêu cầu, viết đặc tả kỹ thuật và chia nhỏ công việc trước khi lập trình. |
| | `dac-ta-nghiep-vu-ban-giay.md` | Định nghĩa chi tiết nghiệp vụ bán giày (kích cỡ, màu sắc, kho hàng, giỏ hàng, đơn hàng). |
| | `ke-hoach-trien-khai-end-to-end.md` | Lộ trình các giai đoạn xây dựng hoàn chỉnh từ cơ sở dữ liệu đến giao diện hoàn thiện. |
| `03-tham-my-va-nhan-dien-shd` | `SKILL.md` | Hướng dẫn kiểm soát gu thẩm mỹ giao diện và áp dụng bộ nhận diện thương hiệu SHD. |
| | `he-thong-mau-sac-va-chu-viet.md` | Quy định chi tiết bảng mã màu từ logo SHD, quy tắc phối màu 60-30-10 và hệ thống phông chữ. |
| | `tieu-chuan-chong-ai-slop.md` | Các quy tắc loại bỏ bố cục máy móc, nhàm chán thường gặp khi dùng AI tạo giao diện. |
| `04-thiet-ke-ban-mau-bao-design` | `SKILL.md` | Quy trình dựng nhanh bản mẫu giao diện bằng HTML độc lập để duyệt thiết kế trước khi ghép mã. |
| | `khung-bo-cuc-trang-ban-hang.md` | Đặc tả bố cục chi tiết cho các màn hình phía khách hàng mua giày. |
| | `khung-bo-cuc-trang-quan-tri.md` | Đặc tả bố cục chi tiết cho các màn hình phía người quản trị cửa hàng. |
| `05-phan-tich-va-tai-tao-giao-dien` | `SKILL.md` | Quy trình khảo sát, bóc tách thành phần từ trang web mẫu và tái tạo theo thương hiệu SHD. |
| | `phan-tich-mau-nd-shoes.md` | Phân tích cấu trúc, tính năng của `nd-shoes.mysapo.net` và hướng dẫn chuyển sang màu SHD. |
| | `phan-tich-mau-ebazar-admin.md` | Phân tích cấu trúc, bảng biểu của mẫu quản trị `eBazar` và cách áp dụng cho cửa hàng giày. |
| `06-xay-dung-ky-thuat-end-to-end` | `SKILL.md` | Quy trình lập trình từng phần từ cơ sở dữ liệu, máy chủ xử lý đến giao diện người dùng. |
| | `kien-truc-du-lieu-va-api.md` | Thiết kế cấu trúc bảng dữ liệu và các đường dẫn giao tiếp giữa giao diện với máy chủ. |
| | `ky-thuat-giao-dien-storefront.md` | Hướng dẫn lập trình giao diện khách hàng mượt mà, bộ lọc nhanh và chuẩn tìm kiếm. |
| | `ky-thuat-giao-dien-admin.md` | Hướng dẫn lập trình bảng điều khiển quản trị, biểu đồ thống kê và quản lý dữ liệu. |
| `07-kiem-thu-bao-mat-va-ban-giao` | `SKILL.md` | Quy trình kiểm tra lỗi hiển thị trên trình duyệt, rà soát bảo mật, tối ưu tốc độ và bàn giao. |
| | `danh-muc-kiem-thu-trinh-duyet.md` | Kịch bản kiểm tra giao diện đa thiết bị và kiểm thử luồng mua hàng thực tế. |
| | `bao-mat-hieu-nang-va-trien-khai.md` | Danh mục kiểm tra an toàn dữ liệu, tối ưu tốc độ tải ảnh giày và đóng gói sản phẩm. |
