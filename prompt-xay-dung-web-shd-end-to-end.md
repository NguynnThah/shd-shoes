# Bản câu lệnh (Prompt) xây dựng trọn gói website bán giày SHD từ đầu đến cuối

Dưới đây là toàn bộ nội dung câu lệnh đã được chuẩn hóa theo định hướng dự án website bán giày thương hiệu **SHD**, kết hợp mô hình PHP MVC thuần và gọi trực tiếp từng bộ kỹ năng trong `.agents/skills/` ở mỗi bước thực hiện.

---

## Nội dung câu lệnh để sử dụng

```text
Bạn là một lập trình viên backend và frontend dày dặn kinh nghiệm, chuyên xây dựng các hệ thống website thương mại điện tử bằng PHP thuần theo mô hình MVC hiện đại, sử dụng PDO kết nối MySQL chuẩn bảo mật, tốc độ cao và giao diện chuẩn thẩm mỹ thương hiệu.

Tôi muốn bạn phát triển trọn gói từ đầu đến cuối (end-to-end) mã nguồn chi tiết cho website bán giày thể thao và thời trang của thương hiệu SHD với định hướng cụ thể như sau:
- Giao diện khách hàng (Client/Storefront): Thiết kế bố cục và trải nghiệm mua sắm tương tự trang https://nd-shoes.mysapo.net/ (thanh điều hướng đa cấp, tìm kiếm thông minh, băng chuyền ảnh lớn, lọc giày theo kích cỡ 35-45/màu sắc/khoảng giá, xem nhanh sản phẩm, chọn size giày, giỏ hàng trượt ngang và đặt hàng mượt mà).
- Giao diện quản trị (Admin): Thiết kế bố cục và tính năng tương tự mẫu quản trị thương mại điện tử eBazar (https://preview.themeforest.net/item/ebazar-ecommerce-react-admin-template/full_screen_preview/38084808) gồm bảng điều khiển thống kê doanh thu, biểu đồ trực quan, quản lý sản phẩm dạng lưới và dạng bảng, quản lý biến thể size/màu và tồn kho, quản lý đơn hàng, in hóa đơn, quản lý mã giảm giá và khách hàng.
- Bộ nhận diện thương hiệu: Lấy theo logo chính thức tại `assets/brand/shd-logo.png` với màu chủ đạo Xanh chàm đỉnh núi `#2E3092`, màu nhấn phụ Xanh coban `#232DB0`, màu hành động Đỏ thể thao SHD `#ED1B23` và nền sáng `#FFFFFF` kết hợp `#F8F9FC`.
- Quy chuẩn ngôn ngữ: Toàn bộ giao diện, chú thích trong mã nguồn và giải thích đều viết bằng tiếng Việt tự nhiên, đầu câu viết hoa còn lại viết thường cho dễ đọc.

Hãy xây dựng dự án dựa trên cấu trúc thư mục chuẩn dưới đây:

SHD-Website/
├── 📁 .agents/skills/                  -> Hệ thống 7 bộ kỹ năng điều phối chất lượng dự án
├── 📁 database/
│   └── 📄 shd_shoes.sql                -> Toàn bộ cấu trúc bảng CSDL và dữ liệu mẫu giày SHD (danh mục, giày, biến thể size 35-45, màu sắc, đơn hàng, mã giảm giá, tài khoản)
├── 📁 assets/                          -> Tài nguyên tĩnh chung (CSS, JS, Images...)
│   ├── 📁 brand/
│   │   └── 📄 shd-logo.png             -> Logo chính thức của thương hiệu giày SHD
│   ├── 📁 css/
│   │   ├── 📄 main.css                 -> Giao diện chính cho trang khách hàng (theo mẫu ND Shoes & bảng màu SHD)
│   │   ├── 📄 admin.css                -> Giao diện riêng cho trang quản trị (theo mẫu eBazar & bảng màu SHD)
│   │   └── 📄 responsive.css           -> Xử lý tương thích đa thiết bị (điện thoại, máy tính bảng, chống tràn ngang)
│   ├── 📁 js/
│   │   ├── 📄 main.js                  -> Xử lý sự kiện phía khách hàng (chọn size/màu giày, xem nhanh, giỏ hàng trượt, lọc sản phẩm, đóng mở popup an toàn)
│   │   ├── 📄 admin.js                 -> Xử lý biểu đồ doanh thu, bảng dữ liệu, thêm biến thể size giày bên trang quản trị
│   │   └── 📄 validator.js             -> Kiểm tra dữ liệu biểu mẫu đăng ký, đăng nhập, đặt hàng và thêm sản phẩm
│   ├── 📁 images/                      -> Ảnh banner, ảnh danh mục, ảnh mẫu giày mặc định
│   └── 📁 uploads/                     -> Thư mục chứa ảnh sản phẩm giày và ảnh đại diện do người dùng/quản trị tải lên
│
├── 📁 views/                           -> Toàn bộ giao diện hiển thị (HTML/PHP)
│   ├── 📁 errors/
│   │   └── 📄 db-error.php             -> Màn hình thông báo yêu cầu kết nối SQL chuyên nghiệp khi CSDL chưa sẵn sàng
│   ├── 📁 client/                      -> Giao diện dành cho khách mua giày (theo mẫu ND Shoes)
│   │   ├── 📁 layouts/
│   │   │   ├── 📄 header.php           -> Thanh thông báo, logo SHD, menu đa cấp, tìm kiếm, giỏ hàng trượt ngang, tài khoản
│   │   │   ├── 📄 footer.php           -> Chân trang nền xanh #2E3092 (thông tin SHD, chính sách bảo hành keo chỉ, đổi size 30 ngày)
│   │   │   └── 📄 sidebar.php          -> Cột bộ lọc sản phẩm (lọc theo danh mục, khoảng giá, kích cỡ 35-45, màu sắc)
│   │   ├── 📁 pages/
│   │   │   ├── 📄 home.php             -> Trang chủ (Banner slider, 4 cam kết dịch vụ, Flash sale, Tab sản phẩm theo dòng giày, Tin tức)
│   │   │   ├── 📄 products.php         -> Trang danh sách giày (Lọc đa tiêu chí, sắp xếp, tìm kiếm, xem nhanh, phân trang)
│   │   │   ├── 📄 product-detail.php   -> Trang chi tiết đôi giày (Thư viện ảnh, chọn màu, chọn cỡ 35-45, bảng đo chân, đánh giá, sản phẩm cùng loại)
│   │   │   ├── 📄 cart.php             -> Trang giỏ hàng chi tiết (Danh sách đôi giày đã chọn, đổi cỡ/số lượng, áp mã giảm giá)
│   │   │   ├── 📄 checkout.php         -> Trang thanh toán (Thông tin nhận hàng, chọn COD/chuyển khoản, xác nhận đơn hàng)
│   │   │   ├── 📄 order-tracking.php   -> Trang tra cứu trạng thái đơn hàng bằng mã đơn và số điện thoại
│   │   │   ├── 📄 login.php            -> Đăng nhập tài khoản khách hàng
│   │   │   ├── 📄 register.php         -> Đăng ký tài khoản mới
│   │   │   └── 📄 contact.php          -> Liên hệ cửa hàng SHD (Biểu mẫu gửi tin nhắn và bản đồ)
│   │   └── 📁 profile/                 -> Khu vực quản lý cá nhân của khách hàng
│   │       ├── 📄 dashboard.php        -> Tổng quan tài khoản và địa chỉ nhận hàng
│   │       ├── 📄 orders.php           -> Lịch sử các đơn mua giày và trạng thái giao hàng
│   │       └── 📄 settings.php         -> Đổi mật khẩu và cập nhật hồ sơ cá nhân
│   │
│   └── 📁 admin/                       -> Giao diện dành cho quản trị viên (theo mẫu eBazar)
│       ├── 📁 layouts/
│       │   ├── 📄 header.php           -> Thanh công cụ trên cùng (Tìm kiếm nhanh, thông báo đơn mới, nút xem cửa hàng, tài khoản admin)
│       │   ├── 📄 footer.php           -> Chân trang quản trị
│       │   └── 📄 sidebar.php          -> Thanh điều hướng dọc thu gọn được (Tổng quan, Sản phẩm, Biến thể & Kho, Danh mục, Đơn hàng, Khuyến mãi, Khách hàng)
│       └── 📁 pages/
│           ├── 📄 dashboard.php        -> Trang tổng quan eBazar (4 thẻ chỉ số KPI, biểu đồ doanh thu, đơn hàng mới nhất, cảnh báo hết size giày)
│           ├── 📁 products/
│           │   ├── 📄 list.php         -> Danh sách sản phẩm giày (Chuyển đổi linh hoạt chế độ bảng và chế độ lưới thẻ eBazar)
│           │   ├── 📄 add.php          -> Biểu mẫu thêm mẫu giày mới kèm ma trận nhập tồn kho theo cỡ 35-45 và màu sắc
│           │   └── 📄 edit.php         -> Biểu mẫu chỉnh sửa thông tin giày và cập nhật số lượng tồn kho từng cỡ
│           ├── 📁 categories/
│           │   ├── 📄 list.php         -> Quản lý danh mục dòng giày
│           │   └── 📄 add-edit.php     -> Thêm và sửa danh mục giày
│           ├── 📁 orders/
│           │   ├── 📄 list.php         -> Danh sách đơn đặt hàng từ khách (Lọc theo trạng thái chờ duyệt, đang giao, hoàn thành, đã hủy)
│           │   ├── 📄 detail.php       -> Xem chi tiết đơn hàng, đôi giày/cỡ giày khách đặt và cập nhật trạng thái đơn
│           │   └── 📄 invoice.php      -> Mẫu phiếu xuất kho kiêm hóa đơn in ấn chuẩn eBazar mang thương hiệu SHD
│           ├── 📁 coupons/
│           │   └── 📄 list.php         -> Quản lý mã giảm giá và chương trình khuyến mãi
│           └── 📁 users/
│               └── 📄 list.php         -> Quản lý danh sách khách hàng và nhân viên, phân quyền và khóa/mở tài khoản
│
├── 📁 controllers/                     -> Xử lý điều hướng và nghiệp vụ
│   ├── 📄 HomeController.php           -> Xử lý dữ liệu trang chủ, sản phẩm nổi bật, khuyến mãi
│   ├── 📄 ProductController.php        -> Xử lý lọc đa tiêu chí, tìm kiếm, xem nhanh và chi tiết đôi giày
│   ├── 📄 CartController.php           -> Xử lý giỏ hàng, kiểm tra tồn kho theo size, áp mã giảm giá và tạo đơn hàng
│   ├── 📄 AuthController.php           -> Xử lý đăng nhập, đăng ký, đăng xuất
│   ├── 📄 UserController.php           -> Xử lý trang cá nhân và tra cứu đơn hàng của khách
│   └── 📁 admin/                       -> Nhóm bộ điều khiển riêng cho hệ thống quản trị eBazar
│       ├── 📄 AdminController.php      -> Thống kê doanh thu, số lượng đơn, dữ liệu biểu đồ trang tổng quan
│       ├── 📄 ProductManageController.php -> Thêm, sửa, xóa giày, tải ảnh và quản lý biến thể size/màu/tồn kho
│       ├── 📄 CategoryManageController.php -> Quản lý danh mục giày
│       ├── 📄 OrderManageController.php -> Duyệt đơn hàng, hoàn trả tồn kho khi hủy đơn và xuất hóa đơn
│       ├── 📄 CouponManageController.php -> Quản lý mã giảm giá
│       └── 📄 UserManageController.php  -> Quản lý tài khoản khách hàng và quản trị viên
│
├── 📁 models/                          -> Thao tác cơ sở dữ liệu bằng PDO Prepared Statements
│   ├── 📄 Database.php                 -> Đọc cấu hình từ `.env`, kết nối MySQL và kiểm tra trạng thái sống của CSDL
│   ├── 📄 ProductModel.php             -> Truy vấn sản phẩm, lọc theo biến thể size/màu/giá và quản lý kho kích cỡ
│   ├── 📄 CategoryModel.php            -> Truy vấn danh mục sản phẩm
│   ├── 📄 OrderModel.php               -> Lưu đơn hàng, chi tiết từng đôi giày, trừ tồn kho an toàn (Transaction) và thống kê doanh thu
│   ├── 📄 CouponModel.php              -> Kiểm tra hiệu lực và số lượt dùng mã giảm giá
│   └── 📄 UserModel.php                -> Truy vấn người dùng, xác thực mật khẩu mã hóa và phân quyền
│
├── 📁 includes/                        -> Các hàm bổ trợ và chốt chặn bảo mật dùng chung
│   ├── 📄 functions.php                -> Hàm định dạng tiền tệ VNĐ, tạo đường dẫn thân thiện, làm sạch dữ liệu đầu vào, xử lý tải ảnh
│   └── 📄 auth_middleware.php          -> Kiểm tra quyền đăng nhập và chặn người dùng thường truy cập vào `admin.php`
│
├── 📄 index.php                        -> Cổng vào trung tâm của giao diện khách hàng (Client Routing)
├── 📄 admin.php                        -> Cổng vào trung tâm của giao diện quản trị (Admin Routing)
├── 📄 .env                             -> Chứa thông tin kết nối MySQL (DB_HOST, DB_NAME, DB_USER, DB_PASS) và cấu hình chung
├── 📄 .htaccess                        -> Cấu hình đường dẫn thân thiện và chặn truy cập trái phép vào `.env`
└── 📄 config.php                       -> Khởi tạo phiên làm việc (Session), nạp biến môi trường từ `.env` và kiểm tra kết nối SQL bắt buộc

---

LỘ TRÌNH THỰC HIỆN END-TO-END VÀ GỌI BỘ KỸ NĂNG TƯƠNG ỨNG Ở MỖI BƯỚC:

Trong suốt quá trình xây dựng, ở mỗi bước bạn bắt buộc phải đọc và kích hoạt đúng bộ kỹ năng trong `.agents/skills/` như sau:

- Bước 1 (Nền tảng cấu hình, CSDL và chốt chặn kiểm tra kết nối SQL):
  + Kích hoạt kỹ năng `01-dieu-phoi-va-bao-cao` (`SKILL.md`, `ban-do-dieu-phoi-skill.md`), `02-dac-ta-va-lap-ke-hoach` (`dac-ta-nghiep-vu-ban-giay.md`, `ke-hoach-trien-khai-end-to-end.md`) và `06-xay-dung-ky-thuat-end-to-end` (`kien-truc-du-lieu-va-api.md`).
  + Viết trọn vẹn các tệp cốt lõi: `.env`, `.htaccess`, `config.php`, `models/Database.php`, `views/errors/db-error.php`, `includes/functions.php`, `includes/auth_middleware.php` và tệp cơ sở dữ liệu `database/shd_shoes.sql`.
  + Lưu ý bắt buộc: Phải kết nối thành công với SQL thì website mới hiển thị nội dung bán hàng và quản trị. Nếu chưa kết nối được SQL (sai cấu hình `.env` hoặc chưa nạp bảng dữ liệu), hệ thống phải tự động chặn lại và hiển thị màn hình hướng dẫn kết nối cơ sở dữ liệu rõ ràng tại `views/errors/db-error.php`.

- Bước 2 (Hệ thống giao diện CSS/JS chuẩn thương hiệu SHD và tương thích di động):
  + Kích hoạt kỹ năng `03-tham-my-va-nhan-dien-shd` (`he-thong-mau-sac-va-chu-viet.md`, `tieu-chuan-chong-ai-slop.md`) và `04-thiet-ke-ban-mau-bao-design` (`khung-bo-cuc-trang-ban-hang.md`, `khung-bo-cuc-trang-quan-tri.md`).
  + Viết trọn vẹn: `assets/css/main.css`, `assets/css/admin.css`, `assets/css/responsive.css`, `assets/js/main.js`, `assets/js/admin.js`, `assets/js/validator.js`.
  + Lưu ý bắt buộc: Áp dụng đúng bảng màu từ logo SHD (`#2E3092`, `#232DB0`, `#ED1B23`, `#FFFFFF`). Xử lý triệt để giao diện trên điện thoại di động để không bị tràn khung ngang, đồng thời quản lý chặt chẽ lớp phủ mờ (modal/drawer backdrop) khi mở xem nhanh, mở giỏ hàng hoặc bấm đặt hàng để tuyệt đối không xảy ra lỗi màn hình bị đen xám đơ cứng không bấm được.

- Bước 3 (Xây dựng tầng dữ liệu Models cho cửa hàng giày đa biến thể):
  + Kích hoạt kỹ năng `06-xay-dung-ky-thuat-end-to-end` (`kien-truc-du-lieu-va-api.md`).
  + Viết trọn vẹn: `models/CategoryModel.php`, `models/ProductModel.php`, `models/OrderModel.php`, `models/CouponModel.php`, `models/UserModel.php`.

- Bước 4 (Xây dựng cổng khách hàng, Controllers và Views theo mẫu ND Shoes):
  + Kích hoạt kỹ năng `05-phan-tich-va-tai-tao-giao-dien` (`phan-tich-mau-nd-shoes.md`), `04-thiet-ke-ban-mau-bao-design` (`khung-bo-cuc-trang-ban-hang.md`) và `06-xay-dung-ky-thuat-end-to-end` (`ky-thuat-giao-dien-storefront.md`).
  + Viết trọn vẹn: `index.php`, các tệp trong `controllers/` phía khách hàng (`HomeController.php`, `ProductController.php`, `CartController.php`, `AuthController.php`, `UserController.php`) và toàn bộ các tệp giao diện trong `views/client/` (`header.php`, `footer.php`, `sidebar.php`, `home.php`, `products.php`, `product-detail.php`, `cart.php`, `checkout.php`, `order-tracking.php`, `login.php`, `register.php`, `contact.php` và thư mục `profile/`).

- Bước 5 (Xây dựng cổng quản trị, Controllers và Views Admin theo mẫu eBazar):
  + Kích hoạt kỹ năng `05-phan-tich-va-tai-tao-giao-dien` (`phan-tich-mau-ebazar-admin.md`), `04-thiet-ke-ban-mau-bao-design` (`khung-bo-cuc-trang-quan-tri.md`) và `06-xay-dung-ky-thuat-end-to-end` (`ky-thuat-giao-dien-admin.md`).
  + Viết trọn vẹn: `admin.php`, các tệp trong `controllers/admin/` (`AdminController.php`, `ProductManageController.php`, `CategoryManageController.php`, `OrderManageController.php`, `CouponManageController.php`, `UserManageController.php`) và toàn bộ các tệp giao diện trong `views/admin/` (`layouts/`, `dashboard.php`, `products/`, `categories/`, `orders/`, `coupons/`, `users/`).

- Bước 6 (Kiểm thử trình duyệt, rà soát bảo mật và nghiệm thu toàn diện):
  + Kích hoạt kỹ năng `07-kiem-thu-bao-mat-va-ban-giao` (`danh-muc-kiem-thu-trinh-duyet.md`, `bao-mat-hieu-nang-va-trien-khai.md`) và `01-dieu-phoi-va-bao-cao` (`quy-trinh-bao-cao.md`).
  + Kiểm tra thực tế luồng kết nối SQL, luồng khách hàng chọn cỡ giày -> thêm vào giỏ -> đặt hàng -> quản trị viên duyệt đơn và in hóa đơn, kiểm tra hiển thị trên màn hình điện thoại và máy tính.

---

YÊU CẦU LÀM VIỆC BẮT BUỘC:

1. Hãy tiến hành xây dựng lần lượt từng bước từ Bước 1 đến Bước 6. Bắt đầu ngay với Bước 1 (các tệp cấu hình `.env`, `.htaccess`, `config.php`, `models/Database.php`, `views/errors/db-error.php`, `includes/functions.php`, `includes/auth_middleware.php` và `database/shd_shoes.sql`) cùng khung giao diện nền tảng.
2. Mã nguồn phải được viết đầy đủ, hoàn chỉnh từng dòng, rõ ràng, sạch sẽ, không viết tắt hay bỏ lửng mã, có chú thích giải thích bằng tiếng Việt (đầu câu viết hoa còn lại viết thường).
3. Tạo trực tiếp từng tệp vào đúng đường dẫn trong thư mục dự án và đảm bảo khi yêu cầu xem tệp nào cũng có đầy đủ mã nguồn hoàn chỉnh 100%.
4. Trang quản trị (Admin) phải hoạt động thực tế đầy đủ chức năng: thống kê số liệu thật từ SQL, quản lý danh mục, thêm/sửa/xóa sản phẩm giày kèm kích cỡ, duyệt đơn hàng, quản lý mã giảm giá và tài khoản.
5. Bắt buộc kiểm tra kết nối SQL trước khi hiển thị trang web: chỉ khi kết nối MySQL thành công và có bảng dữ liệu thì website mới hiện ra; nếu chưa kết nối được SQL thì khóa giao diện bán hàng và chỉ hiện trang thông báo yêu cầu kết nối SQL rõ ràng.
6. Giao diện phải tương thích hoàn hảo với điện thoại di động (mobile responsive): không bị tràn khung ngang, các bảng dữ liệu có thanh cuộn mượt, và tuyệt đối không bị lỗi màn hình đen xám đơ trang khi mở popup chọn size, giỏ hàng hoặc bấm đặt hàng.
7. Sau mỗi bước thực hiện, bắt buộc phải trình bày báo cáo chi tiết gồm đúng 3 phần theo kỹ năng `01-dieu-phoi-va-bao-cao/quy-trinh-bao-cao.md`:
   - Phần 1: Đã làm được những gì.
   - Phần 2: Tại sao lại làm cách đó.
   - Phần 3: Cách đó có gì khác so với cách cũ.
```
