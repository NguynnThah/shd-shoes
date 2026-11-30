-- =========================================================================
-- CƠ SỞ DỮ LIỆU HỆ THỐNG WEBSITE BÁN GIÀY THƯƠNG HIỆU SHD (shd_shoes.sql)
-- Thiết kế chuẩn cho cửa hàng giày đa biến thể (Kích cỡ 35-45 & Màu sắc)
-- =========================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Bảng người dùng và phân quyền (Khách hàng & Quản trị viên)
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NOT NULL UNIQUE,
    `phone` VARCHAR(20) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `address` VARCHAR(255) DEFAULT NULL,
    `avatar` VARCHAR(255) DEFAULT NULL,
    `role` ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    `status` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1: Hoạt động, 0: Đã khóa',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Bảng danh mục dòng giày SHD
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(150) NOT NULL UNIQUE,
    `description` TEXT DEFAULT NULL,
    `image` VARCHAR(255) DEFAULT NULL,
    `status` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Bảng sản phẩm giày SHD
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `category_id` INT UNSIGNED NOT NULL,
    `sku_code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(180) NOT NULL,
    `slug` VARCHAR(200) NOT NULL UNIQUE,
    `gender` ENUM('nam', 'nu', 'unisex') NOT NULL DEFAULT 'unisex',
    `original_price` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `sale_price` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `short_desc` VARCHAR(500) DEFAULT NULL,
    `description` TEXT DEFAULT NULL,
    `material` VARCHAR(180) DEFAULT 'Vải dệt thoáng khí Mesh kết hợp đế cao su đàn hồi SHD-Boost',
    `thumbnail` VARCHAR(255) NOT NULL,
    `gallery_json` TEXT DEFAULT NULL,
    `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
    `is_flash_sale` TINYINT(1) NOT NULL DEFAULT 0,
    `is_new` TINYINT(1) NOT NULL DEFAULT 1,
    `rating_avg` DECIMAL(3, 1) NOT NULL DEFAULT 4.9,
    `rating_count` INT UNSIGNED NOT NULL DEFAULT 18,
    `views` INT UNSIGNED NOT NULL DEFAULT 120,
    `status` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng biến thể kích cỡ (35-45) và màu sắc của từng mẫu giày
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL,
    `variant_sku` VARCHAR(80) NOT NULL UNIQUE,
    `color_name` VARCHAR(60) NOT NULL,
    `color_hex` VARCHAR(20) NOT NULL DEFAULT '#2E3092',
    `size_number` INT NOT NULL COMMENT 'Kích cỡ giày từ 35 đến 45',
    `stock_qty` INT NOT NULL DEFAULT 15,
    `sold_qty` INT NOT NULL DEFAULT 0,
    CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng mã giảm giá khuyến mãi
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(40) NOT NULL UNIQUE,
    `title` VARCHAR(150) NOT NULL,
    `discount_type` ENUM('percent', 'fixed') NOT NULL DEFAULT 'fixed',
    `discount_value` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `min_order_amount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `usage_limit` INT NOT NULL DEFAULT 100,
    `used_count` INT NOT NULL DEFAULT 0,
    `expiry_date` DATE NOT NULL,
    `status` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng đơn đặt hàng của khách
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_code` VARCHAR(30) NOT NULL UNIQUE,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `customer_name` VARCHAR(120) NOT NULL,
    `customer_phone` VARCHAR(20) NOT NULL,
    `customer_email` VARCHAR(150) DEFAULT NULL,
    `shipping_address` VARCHAR(300) NOT NULL,
    `order_note` VARCHAR(500) DEFAULT NULL,
    `subtotal_amount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `shipping_fee` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `discount_amount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `coupon_code` VARCHAR(40) DEFAULT NULL,
    `total_amount` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `payment_method` ENUM('cod', 'bank_transfer') NOT NULL DEFAULT 'cod',
    `payment_status` ENUM('unpaid', 'paid') NOT NULL DEFAULT 'unpaid',
    `order_status` ENUM('pending', 'confirmed', 'shipping', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Bảng chi tiết từng đôi giày trong đơn hàng
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `variant_id` INT UNSIGNED DEFAULT NULL,
    `product_name` VARCHAR(180) NOT NULL,
    `product_thumbnail` VARCHAR(255) NOT NULL,
    `color_name` VARCHAR(60) NOT NULL,
    `size_number` INT NOT NULL,
    `unit_price` DECIMAL(12, 0) NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    `line_total` DECIMAL(12, 0) NOT NULL,
    CONSTRAINT `fk_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bảng tin nhắn liên hệ từ khách hàng
DROP TABLE IF EXISTS `contacts`;
CREATE TABLE `contacts` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `subject` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `status` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0: Chưa xử lý, 1: Đã phản hồi',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================================
-- NẠP DỮ LIỆU MẪU CHUẨN THƯƠNG HIỆU GIÀY SHD
-- Mật khẩu mặc định cho cả Admin và Khách hàng là: 123456
-- =========================================================================

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password_hash`, `address`, `role`, `status`) VALUES
(1, 'Quản trị viên SHD', 'admin@shdshoes.vn', '0901234567', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '128 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 'admin', 1),
(2, 'Nguyễn Minh Hoàng', 'hoang.nguyen@gmail.com', '0987654321', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '45 Lê Lợi, Quận Hải Châu, TP. Đà Nẵng', 'customer', 1),
(3, 'Trần Thu Hà', 'thuha.tran@gmail.com', '0912345678', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '88 Cầu Giấy, Quận Cầu Giấy, Hà Nội', 'customer', 1);

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `status`) VALUES
(1, 'Giày chạy bộ SHD Run', 'giay-chay-bo-shd-run', 'Dòng giày chạy bộ siêu nhẹ với công nghệ đệm đàn hồi cao cấp bảo vệ cổ chân.', 'assets/images/shoe-run-blue.svg', 1),
(2, 'Giày thể thao đường phố', 'giay-the-thao-duong-pho', 'Thiết kế năng động, trẻ trung, dễ dàng phối đồ đi học, đi làm và dạo phố.', 'assets/images/shoe-street-red.svg', 1),
(3, 'Giày bóng rổ SHD Court', 'giay-bong-ro-shd-court', 'Cổ giày ôm sát bảo vệ cổ chân, đế cao su bám sân chống trượt vượt trội.', 'assets/images/shoe-court-indigo.svg', 1),
(4, 'Giày leo núi & dã ngoại', 'giay-leo-nui-da-ngoai', 'Lấy cảm hứng từ biểu tượng đỉnh núi SHD, chống thấm nước và bám địa hình hiểm trở.', 'assets/images/shoe-trail-mountain.svg', 1);

INSERT INTO `products` (`id`, `category_id`, `sku_code`, `name`, `slug`, `gender`, `original_price`, `sale_price`, `short_desc`, `description`, `material`, `thumbnail`, `is_featured`, `is_flash_sale`, `is_new`, `rating_avg`, `rating_count`, `views`, `status`) VALUES
(1, 1, 'SHD-RUN-01', 'Giày chạy bộ SHD Mountain Peak Pro', 'giay-chay-bo-shd-mountain-peak-pro', 'nam', 1850000, 1390000, 'Mẫu giày chạy bộ chủ lực của SHD với đệm êm ái và phối màu xanh chàm - đỏ thể thao đặc trưng.', 'Giày chạy bộ SHD Mountain Peak Pro được thiết kế dành riêng cho các vận động viên và người yêu chạy bộ đường dài. Phần thân giày sử dụng sợi dệt thoáng khí đa điểm kết hợp khung đỡ gót chân vững chắc như ngọn núi SHD.', 'Vải dệt Fly-Mesh 3D kết hợp đế đệm SHD-Cloud siêu nhẹ', 'assets/images/shoe-run-blue.svg', 1, 1, 1, 4.9, 46, 540, 1),
(2, 2, 'SHD-STR-02', 'Giày sneaker SHD Red Velocity V2', 'giay-sneaker-shd-red-velocity-v2', 'unisex', 1590000, 1190000, 'Phối màu đỏ thể thao SHD rực rỡ trên nền trắng tinh khiết, tạo điểm nhấn nổi bật ở mọi góc nhìn.', 'SHD Red Velocity V2 mang hơi thở thời trang đường phố hiện đại. Form giày chuẩn bàn chân người Việt, lót giày kháng khuẩn êm ái suốt ngày dài di chuyển.', 'Da vi sợi cao cấp phối lưới thoáng khí, đế cao su đúc nguyên khối', 'assets/images/shoe-street-red.svg', 1, 1, 1, 4.8, 38, 410, 1),
(3, 3, 'SHD-CRT-03', 'Giày bóng rổ SHD Cobalt Dunk High', 'giay-bong-ro-shd-cobalt-dunk-high', 'nam', 2250000, 1790000, 'Thiết kế cổ cao ôm trọn mắt cá chân, hỗ trợ bật nhảy và chuyển hướng tốc độ cao trên sân đấu.', 'Được phát triển cho những pha bứt tốc mạnh mẽ, SHD Cobalt Dunk High sở hữu hệ thống rãnh đế xương cá chống trượt tuyệt đối cùng đệm giảm chấn kép ở gót và mũi chân.', 'Da tổng hợp chịu lực kết hợp khung TPU chống lật cổ chân', 'assets/images/shoe-court-indigo.svg', 1, 1, 1, 5.0, 29, 380, 1),
(4, 4, 'SHD-TRL-04', 'Giày leo núi SHD Alpine Explorer', 'giay-leo-nui-shd-alpine-explorer', 'unisex', 2400000, 1890000, 'Biểu tượng chinh phục đỉnh cao của thương hiệu SHD với khả năng chống nước và bám đá vượt trội.', 'SHD Alpine Explorer là người bạn đồng hành tin cậy trong mọi chuyến trekking và leo núi. Mũi giày bọc cao su chống va đập đá sỏi, màng chống thấm giữ chân luôn khô ráo.', 'Vải Cordura chống rách, màng chống nước và đế gai địa hình sâu 5mm', 'assets/images/shoe-trail-mountain.svg', 1, 1, 0, 4.9, 34, 310, 1),
(5, 1, 'SHD-RUN-05', 'Giày chạy bộ nữ SHD Aero Feather', 'giay-chay-bo-nu-shd-aero-feather', 'nu', 1490000, 1090000, 'Trọng lượng siêu nhẹ chỉ 195g mỗi chiếc, tôn dáng thể thao thanh lịch cho phái đẹp.', 'Thiết kế ôm gọn bàn chân nữ giới, hỗ trợ tập gym, chạy bộ trên máy và chạy ngoài trời cực kỳ linh hoạt.', 'Sợi dệt nguyên tấm co giãn 4 chiều, đế EVA đàn hồi cao', 'assets/images/shoe-aero-white.svg', 1, 0, 1, 4.8, 22, 275, 1),
(6, 2, 'SHD-STR-06', 'Giày thời trang SHD Classic Court White', 'giay-thoi-trang-shd-classic-court-white', 'unisex', 1350000, 990000, 'Vẻ đẹp tối giản tinh tế với nền trắng chủ đạo và logo núi xanh chữ đỏ SHD thêu nổi sắc sảo.', 'Mẫu giày không thể thiếu trong tủ đồ hàng ngày, dễ dàng kết hợp cùng quần jeans, quần âu hay trang phục năng động.', 'Da Microfiber mềm mại chống nhăn, dễ vệ sinh lau chùi', 'assets/images/shoe-classic-white.svg', 1, 0, 1, 4.9, 51, 620, 1),
(7, 1, 'SHD-RUN-07', 'Giày chạy marathon SHD Carbon Nitro', 'giay-chay-marathon-shd-carbon-nitro', 'nam', 2890000, 2350000, 'Tích hợp tấm sợi carbon toàn bàn chân giúp hoàn trả năng lượng tối đa cho các giải chạy chuyên nghiệp.', 'Dòng sản phẩm cao cấp nhất của SHD Run, giúp tối ưu sải chân và giảm mỏi cơ khi chinh phục cự ly 21km và 42km.', 'Lưới Mono-mesh siêu thoáng kết hợp tấm đẩy Carbon Fiber', 'assets/images/shoe-run-blue.svg', 1, 0, 1, 5.0, 19, 290, 1),
(8, 2, 'SHD-STR-08', 'Giày nữ SHD Urban Pulse Rose', 'giay-nu-shd-urban-pulse-rose', 'nu', 1550000, 1250000, 'Đế độn tôn chiều cao 4.5cm kín đáo nhưng vẫn giữ trọn sự êm ái của một đôi giày thể thao chính hiệu.', 'Sự kết hợp hài hòa giữa đường nét khỏe khoắn của thương hiệu SHD và gam màu trẻ trung dành cho phái nữ.', 'Da tổng hợp phối lưới thoáng khí, lót đệm Memory Foam', 'assets/images/shoe-street-red.svg', 0, 1, 1, 4.8, 27, 330, 1);

-- Nạp ma trận biến thể kích cỡ (từ 36 đến 44) và màu sắc cho từng mẫu giày
INSERT INTO `product_variants` (`product_id`, `variant_sku`, `color_name`, `color_hex`, `size_number`, `stock_qty`, `sold_qty`) VALUES
(1, 'SHD-RUN-01-BLU-39', 'Xanh chàm SHD', '#2E3092', 39, 12, 8),
(1, 'SHD-RUN-01-BLU-40', 'Xanh chàm SHD', '#2E3092', 40, 18, 15),
(1, 'SHD-RUN-01-BLU-41', 'Xanh chàm SHD', '#2E3092', 41, 20, 22),
(1, 'SHD-RUN-01-BLU-42', 'Xanh chàm SHD', '#2E3092', 42, 15, 19),
(1, 'SHD-RUN-01-BLU-43', 'Xanh chàm SHD', '#2E3092', 43, 8, 6),
(1, 'SHD-RUN-01-RED-40', 'Đỏ thể thao SHD', '#ED1B23', 40, 10, 9),
(1, 'SHD-RUN-01-RED-41', 'Đỏ thể thao SHD', '#ED1B23', 41, 14, 11),
(1, 'SHD-RUN-01-RED-42', 'Đỏ thể thao SHD', '#ED1B23', 42, 3, 14),

(2, 'SHD-STR-02-RED-37', 'Trắng phối Đỏ SHD', '#ED1B23', 37, 10, 7),
(2, 'SHD-STR-02-RED-38', 'Trắng phối Đỏ SHD', '#ED1B23', 38, 14, 12),
(2, 'SHD-STR-02-RED-39', 'Trắng phối Đỏ SHD', '#ED1B23', 39, 16, 10),
(2, 'SHD-STR-02-RED-40', 'Trắng phối Đỏ SHD', '#ED1B23', 40, 20, 18),
(2, 'SHD-STR-02-RED-41', 'Trắng phối Đỏ SHD', '#ED1B23', 41, 15, 13),
(2, 'SHD-STR-02-RED-42', 'Trắng phối Đỏ SHD', '#ED1B23', 42, 12, 9),

(3, 'SHD-CRT-03-COB-40', 'Xanh Coban', '#232DB0', 40, 9, 5),
(3, 'SHD-CRT-03-COB-41', 'Xanh Coban', '#232DB0', 41, 14, 11),
(3, 'SHD-CRT-03-COB-42', 'Xanh Coban', '#232DB0', 42, 16, 14),
(3, 'SHD-CRT-03-COB-43', 'Xanh Coban', '#232DB0', 43, 11, 8),
(3, 'SHD-CRT-03-COB-44', 'Xanh Coban', '#232DB0', 44, 4, 6),

(4, 'SHD-TRL-04-IND-39', 'Xanh đỉnh núi', '#1E2068', 39, 8, 4),
(4, 'SHD-TRL-04-IND-40', 'Xanh đỉnh núi', '#1E2068', 40, 12, 9),
(4, 'SHD-TRL-04-IND-41', 'Xanh đỉnh núi', '#1E2068', 41, 15, 12),
(4, 'SHD-TRL-04-IND-42', 'Xanh đỉnh núi', '#1E2068', 42, 10, 8),
(4, 'SHD-TRL-04-IND-43', 'Xanh đỉnh núi', '#1E2068', 43, 6, 5),

(5, 'SHD-RUN-05-WHT-36', 'Trắng xanh nhạt', '#FFFFFF', 36, 12, 6),
(5, 'SHD-RUN-05-WHT-37', 'Trắng xanh nhạt', '#FFFFFF', 37, 18, 14),
(5, 'SHD-RUN-05-WHT-38', 'Trắng xanh nhạt', '#FFFFFF', 38, 16, 11),
(5, 'SHD-RUN-05-WHT-39', 'Trắng xanh nhạt', '#FFFFFF', 39, 9, 7),

(6, 'SHD-STR-06-WHT-38', 'Trắng tinh khiết', '#FFFFFF', 38, 15, 13),
(6, 'SHD-STR-06-WHT-39', 'Trắng tinh khiết', '#FFFFFF', 39, 20, 19),
(6, 'SHD-STR-06-WHT-40', 'Trắng tinh khiết', '#FFFFFF', 40, 22, 25),
(6, 'SHD-STR-06-WHT-41', 'Trắng tinh khiết', '#FFFFFF', 41, 18, 21),
(6, 'SHD-STR-06-WHT-42', 'Trắng tinh khiết', '#FFFFFF', 42, 14, 15),

(7, 'SHD-RUN-07-PRO-40', 'Đỏ Carbon SHD', '#ED1B23', 40, 8, 5),
(7, 'SHD-RUN-07-PRO-41', 'Đỏ Carbon SHD', '#ED1B23', 41, 10, 9),
(7, 'SHD-RUN-07-PRO-42', 'Đỏ Carbon SHD', '#ED1B23', 42, 7, 8),
(7, 'SHD-RUN-07-PRO-43', 'Đỏ Carbon SHD', '#ED1B23', 43, 2, 4),

(8, 'SHD-STR-08-ROS-36', 'Đỏ phấn SHD', '#F57F83', 36, 10, 5),
(8, 'SHD-STR-08-ROS-37', 'Đỏ phấn SHD', '#F57F83', 37, 15, 11),
(8, 'SHD-STR-08-ROS-38', 'Đỏ phấn SHD', '#F57F83', 38, 14, 9),
(8, 'SHD-STR-08-ROS-39', 'Đỏ phấn SHD', '#F57F83', 39, 8, 6);

-- Nạp danh sách mã giảm giá khuyến mãi
INSERT INTO `coupons` (`id`, `code`, `title`, `discount_type`, `discount_value`, `min_order_amount`, `usage_limit`, `used_count`, `expiry_date`, `status`) VALUES
(1, 'SHDWELCOME', 'Giảm ngay 100.000₫ cho đơn hàng đầu tiên từ 800.000₫', 'fixed', 100000, 800000, 500, 24, '2027-12-31', 1),
(2, 'SHDSPORT10', 'Giảm 10% cho toàn bộ dòng giày thể thao và chạy bộ SHD', 'percent', 10, 1000000, 300, 18, '2027-12-31', 1),
(3, 'SHDVIP250', 'Ưu đãi giảm 250.000₫ cho đơn hàng từ 2.500.000₫', 'fixed', 250000, 2500000, 100, 7, '2027-12-31', 1);

-- Nạp đơn hàng mẫu để bảng điều khiển SHD Admin hiển thị thống kê thực tế ngay khi chạy
INSERT INTO `orders` (`id`, `order_code`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `order_note`, `subtotal_amount`, `shipping_fee`, `discount_amount`, `coupon_code`, `total_amount`, `payment_method`, `payment_status`, `order_status`, `created_at`) VALUES
(1, 'SHD-20261101', 2, 'Nguyễn Minh Hoàng', '0987654321', 'hoang.nguyen@gmail.com', '45 Lê Lợi, Quận Hải Châu, TP. Đà Nẵng', 'Giao giờ hành chính giúp mình', 2580000, 0, 100000, 'SHDWELCOME', 2480000, 'cod', 'paid', 'completed', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 'SHD-20261102', 3, 'Trần Thu Hà', '0912345678', 'thuha.tran@gmail.com', '88 Cầu Giấy, Quận Cầu Giấy, Hà Nội', 'Gọi trước khi giao 15 phút', 1090000, 0, 0, NULL, 1090000, 'bank_transfer', 'paid', 'shipping', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(3, 'SHD-20261103', NULL, 'Lê Quốc Bảo', '0938112233', 'quocbao.le@gmail.com', '19 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh', 'Kiểm tra kỹ size 42 giúp mình', 1790000, 0, 100000, 'SHDWELCOME', 1690000, 'cod', 'unpaid', 'pending', DATE_SUB(NOW(), INTERVAL 3 HOUR));

INSERT INTO `order_items` (`order_id`, `product_id`, `variant_id`, `product_name`, `product_thumbnail`, `color_name`, `size_number`, `unit_price`, `quantity`, `line_total`) VALUES
(1, 1, 3, 'Giày chạy bộ SHD Mountain Peak Pro', 'assets/images/shoe-run-blue.svg', 'Xanh chàm SHD', 41, 1390000, 1, 1390000),
(1, 2, 12, 'Giày sneaker SHD Red Velocity V2', 'assets/images/shoe-street-red.svg', 'Trắng phối Đỏ SHD', 40, 1190000, 1, 1190000),
(2, 5, 25, 'Giày chạy bộ nữ SHD Aero Feather', 'assets/images/shoe-aero-white.svg', 'Trắng xanh nhạt', 37, 1090000, 1, 1090000),
(3, 3, 17, 'Giày bóng rổ SHD Cobalt Dunk High', 'assets/images/shoe-court-indigo.svg', 'Xanh Coban', 42, 1790000, 1, 1790000);

SET FOREIGN_KEY_CHECKS = 1;
