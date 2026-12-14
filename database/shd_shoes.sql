-- =========================================================================
-- CƠ SỞ DỮ LIỆU HỆ THỐNG WEBSITE BÁN GIÀY THƯƠNG HIỆU SHD (shd_shoes.sql)
-- Đồng bộ chính xác 100% với bộ kiểm kho 21 mẫu Sneaker / 333 đôi (Size 36-44)
-- Hỗ trợ album nhiều hình ảnh sản phẩm & quản lý ảnh tiêu đề trang chủ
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

-- 3. Bảng sản phẩm giày SHD (21 mẫu thực tế kèm dữ liệu nội bộ & tên thương mại)
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `category_id` INT UNSIGNED NOT NULL DEFAULT 1,
    `sku_code` VARCHAR(50) NOT NULL UNIQUE,
    `name` VARCHAR(180) NOT NULL COMMENT 'Tên mã nội bộ: Chất liệu + Mã đế + Màu thân + Đế chính + Đế phụ',
    `client_name` VARCHAR(180) NOT NULL COMMENT 'Tên thương mại hiển thị cho khách mua lẻ',
    `slug` VARCHAR(200) NOT NULL UNIQUE,
    `shoe_type` VARCHAR(60) NOT NULL DEFAULT 'Sneaker',
    `style` VARCHAR(60) NOT NULL DEFAULT 'Thể thao' COMMENT 'Thể thao / Thời trang',
    `material_code` VARCHAR(20) NOT NULL DEFAULT 'PUT' COMMENT 'PUG / PUT / PUS / PVC',
    `sole_code` VARCHAR(20) NOT NULL DEFAULT 'DG' COMMENT 'MN / DG / CL / LW',
    `body_color` VARCHAR(60) NOT NULL DEFAULT 'White',
    `main_sole` VARCHAR(60) NOT NULL DEFAULT 'White',
    `sub_sole` VARCHAR(60) DEFAULT '',
    `note` VARCHAR(255) DEFAULT '',
    `gender` ENUM('nam', 'nu', 'unisex') NOT NULL DEFAULT 'unisex',
    `original_price` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `sale_price` DECIMAL(12, 0) NOT NULL DEFAULT 0,
    `cost_price` DECIMAL(12, 0) NOT NULL DEFAULT 400000,
    `display_status` VARCHAR(24) NOT NULL DEFAULT 'active' COMMENT 'active / hidden / discontinued',
    `marketing_tag` VARCHAR(24) NOT NULL DEFAULT '' COMMENT 'new / bestseller / sale',
    `is_archived` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '1: Đã lưu trữ (xóa mềm)',
    `short_desc` VARCHAR(500) DEFAULT NULL,
    `description` TEXT DEFAULT NULL,
    `material` VARCHAR(180) DEFAULT NULL,
    `thumbnail` VARCHAR(500) NOT NULL,
    `gallery_json` LONGTEXT DEFAULT NULL COMMENT 'Danh sách nhiều hình ảnh sản phẩm dạng mảng JSON',
    `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
    `is_flash_sale` TINYINT(1) NOT NULL DEFAULT 0,
    `is_new` TINYINT(1) NOT NULL DEFAULT 1,
    `sold_progress` INT NOT NULL DEFAULT 75,
    `rating_avg` DECIMAL(3, 1) NOT NULL DEFAULT 4.9,
    `rating_count` INT UNSIGNED NOT NULL DEFAULT 24,
    `checked` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1: Đã kiểm khớp, 0: Chưa kiểm',
    `views` INT UNSIGNED NOT NULL DEFAULT 120,
    `status` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bảng biến thể kích cỡ (Size 36-44) và số lượng tồn kho chính xác từng size
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL,
    `variant_sku` VARCHAR(80) NOT NULL UNIQUE,
    `color_name` VARCHAR(60) NOT NULL,
    `color_hex` VARCHAR(20) NOT NULL DEFAULT '#2E3092',
    `size_number` INT NOT NULL COMMENT 'Kích cỡ giày linh hoạt theo cấu hình cửa hàng',
    `stock_qty` INT NOT NULL DEFAULT 0,
    `reserved_qty` INT NOT NULL DEFAULT 0,
    `sold_qty` INT NOT NULL DEFAULT 0,
    UNIQUE KEY `uk_product_size` (`product_id`, `size_number`),
    CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bảng quản lý hình ảnh tiêu đề & bộ sưu tập trên trang chủ
DROP TABLE IF EXISTS `site_images`;
CREATE TABLE `site_images` (
    `image_key` VARCHAR(60) PRIMARY KEY,
    `title` VARCHAR(180) NOT NULL,
    `subtitle` VARCHAR(255) DEFAULT '',
    `url` LONGTEXT NOT NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Bảng mã giảm giá khuyến mãi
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

-- 7. Bảng đơn đặt hàng của khách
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
    `payment_method` VARCHAR(40) NOT NULL DEFAULT 'COD',
    `payment_status` VARCHAR(20) NOT NULL DEFAULT 'unpaid',
    `carrier` VARCHAR(120) DEFAULT '',
    `tracking_code` VARCHAR(80) DEFAULT '',
    `order_status` VARCHAR(30) NOT NULL DEFAULT 'pending',
    `stock_phase` VARCHAR(24) NOT NULL DEFAULT 'reserved' COMMENT 'reserved / deducted / released',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Bảng chi tiết từng đôi giày trong đơn hàng
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `variant_id` INT UNSIGNED DEFAULT NULL,
    `product_name` VARCHAR(180) NOT NULL,
    `client_name` VARCHAR(180) DEFAULT NULL,
    `product_thumbnail` VARCHAR(500) NOT NULL,
    `color_name` VARCHAR(60) NOT NULL,
    `size_number` INT NOT NULL,
    `unit_price` DECIMAL(12, 0) NOT NULL,
    `quantity` INT NOT NULL DEFAULT 1,
    `line_total` DECIMAL(12, 0) NOT NULL,
    CONSTRAINT `fk_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Bảng tin nhắn liên hệ từ khách hàng
DROP TABLE IF EXISTS `contacts`;
CREATE TABLE `contacts` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `subject` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `status` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Bảng cấu hình thuộc tính động (Chất liệu, Mã đế, Màu sắc, Phong cách, Dải Size — không cố định)
DROP TABLE IF EXISTS `store_attributes`;
CREATE TABLE `store_attributes` (
    `attr_key` VARCHAR(60) PRIMARY KEY,
    `attr_value` LONGTEXT NOT NULL,
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Bảng lịch sử xuất nhập kho chi tiết từng Size
DROP TABLE IF EXISTS `stock_logs`;
CREATE TABLE `stock_logs` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL DEFAULT 0,
    `product_name` VARCHAR(180) NOT NULL,
    `size_number` INT NOT NULL DEFAULT 0,
    `delta` INT NOT NULL DEFAULT 0,
    `reserved_delta` INT NOT NULL DEFAULT 0,
    `before_physical` INT NOT NULL DEFAULT 0,
    `after_physical` INT NOT NULL DEFAULT 0,
    `reason` VARCHAR(120) NOT NULL,
    `note` VARCHAR(255) DEFAULT '',
    `actor` VARCHAR(120) DEFAULT 'Hệ thống',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================================
-- NẠP TÀI KHOẢN MẶC ĐỊNH (Mật khẩu mặc định: 123456)
-- Lưu ý: Hãy đổi mật khẩu ngay sau khi đưa lên hosting chính thức
-- =========================================================================

INSERT INTO `users` (`id`, `full_name`, `email`, `phone`, `password_hash`, `address`, `role`, `status`) VALUES
(1, 'Quản trị viên SHD', 'admin@shdshoes.vn', '0901234567', 'sha256:8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '128 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', 'admin', 1),
(2, 'Nguyễn Minh Hoàng', 'hoang.nguyen@gmail.com', '0987654321', 'sha256:8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', '45 Lê Lợi, Quận Hải Châu, TP. Đà Nẵng', 'customer', 1);

-- Nạp 2 danh mục phong cách chính khớp bảng kho
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `status`) VALUES
(1, 'Sneaker Thể thao', 'sneaker-the-thao', 'Dòng giày Sneaker thể thao năng động, đệm đàn hồi êm nhẹ.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80', 1),
(2, 'Sneaker Thời trang', 'sneaker-thoi-trang', 'Dòng giày Sneaker đế thấp tối giản, thanh lịch, dễ phối đồ.', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80', 1);

-- Nạp 5 hình ảnh tiêu đề & bộ sưu tập trang chủ
INSERT INTO `site_images` (`image_key`, `title`, `subtitle`, `url`) VALUES
('heroBanner', 'Ảnh tiêu đề chính đầu trang', 'Hiển thị ở khối mở đầu trang chủ khách hàng', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85'),
('collectionSport', 'Ảnh bộ sưu tập: Sneaker Thể Thao', 'Hiển thị ở thẻ bộ sưu tập số 1 trên trang chủ', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80'),
('collectionFashion', 'Ảnh bộ sưu tập: Sneaker Thời Trang', 'Hiển thị ở thẻ bộ sưu tập số 2 trên trang chủ', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80'),
('collectionGold', 'Ảnh bộ sưu tập: Gold & Shimmer', 'Hiển thị ở thẻ bộ sưu tập số 3 trên trang chủ', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=700&q=80'),
('collectionMint', 'Ảnh bộ sưu tập: Phối Màu Mint & Pastel', 'Hiển thị ở thẻ bộ sưu tập số 4 trên trang chủ', 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=700&q=80');

-- =========================================================================
-- NẠP CHÍNH XÁC 21 MẪU GIÀY SNEAKER SHD (TỔNG 333 ĐÔI)
-- =========================================================================

INSERT INTO `products` (`id`, `category_id`, `sku_code`, `name`, `client_name`, `slug`, `shoe_type`, `style`, `material_code`, `sole_code`, `body_color`, `main_sole`, `sub_sole`, `note`, `original_price`, `sale_price`, `thumbnail`, `gallery_json`, `is_featured`, `is_flash_sale`, `sold_progress`, `rating_avg`, `rating_count`, `checked`, `status`) VALUES
(1, 1, 'SHD-01', 'PUG MN Gold White', 'SHD Air Max Gold White Edition', 'pug-mn-gold-white', 'Sneaker', 'Thể thao', 'PUG', 'MN', 'Gold', 'White', '', 'Đế trắng nguyên khối', 890000, 690000, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 1, 84, 4.9, 42, 1, 1),
(2, 1, 'SHD-02', 'PUG DG Gold Light Blue Orange', 'SHD Velocity Gold Ice Orange', 'pug-dg-gold-light-blue-orange', 'Sneaker', 'Thể thao', 'PUG', 'DG', 'Gold', 'Light Blue', 'Orange', '', 950000, 720000, 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85"]', 1, 1, 78, 4.9, 31, 1, 1),
(3, 1, 'SHD-03', 'PUG DG Gold White Black', 'SHD Glossy Gold Contrast Black', 'pug-dg-gold-white-black', 'Sneaker', 'Thể thao', 'PUG', 'DG', 'Gold', 'White', 'Black', '', 920000, 720000, 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 0, 65, 4.8, 27, 1, 1),
(4, 1, 'SHD-04', 'PUT DG Mint Light Blue Orange', 'SHD Fresh Mint Sunset Runner', 'put-dg-mint-light-blue-orange', 'Sneaker', 'Thể thao', 'PUT', 'DG', 'Mint', 'Light Blue', 'Orange', '', 850000, 680000, 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85"]', 1, 1, 88, 4.9, 19, 1, 1),
(5, 1, 'SHD-05', 'PUT DG Mint White Black', 'SHD Mint Breeze Panda Sole', 'put-dg-mint-white-black', 'Sneaker', 'Thể thao', 'PUT', 'DG', 'Mint', 'White', 'Black', '', 850000, 680000, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 60, 4.8, 16, 1, 1),
(6, 1, 'SHD-06', 'PUT DG Mint White Gray', 'SHD Mint Cloud Neutral Gray', 'put-dg-mint-white-gray', 'Sneaker', 'Thể thao', 'PUT', 'DG', 'Mint', 'White', 'Gray', '', 850000, 680000, 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 72, 4.7, 14, 1, 1),
(7, 1, 'SHD-07', 'PUT DG Purple White Black', 'SHD Violet Pulse Black Trim', 'put-dg-purple-white-black', 'Sneaker', 'Thể thao', 'PUT', 'DG', 'Purple', 'White', 'Black', '', 850000, 680000, 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 81, 4.9, 22, 1, 1),
(8, 1, 'SHD-08', 'PUT DG Purple White Gray', 'SHD Lavender Mist Soft Gray', 'put-dg-purple-white-gray', 'Sneaker', 'Thể thao', 'PUT', 'DG', 'Purple', 'White', 'Gray', '', 850000, 680000, 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 74, 4.8, 18, 1, 1),
(9, 1, 'SHD-09', 'PUT CL Mint White Blue', 'SHD Wave CL Mint Cobalt', 'put-cl-mint-white-blue', 'Sneaker', 'Thể thao', 'PUT', 'CL', 'Mint', 'White', 'Blue', 'Khuôn CL, khác DG', 890000, 710000, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 0, 69, 4.9, 25, 1, 1),
(10, 1, 'SHD-10', 'PUT CL Purple White Blue', 'SHD Wave CL Purple Royal', 'put-cl-purple-white-blue', 'Sneaker', 'Thể thao', 'PUT', 'CL', 'Purple', 'White', 'Blue', 'Khuôn CL, khác DG', 890000, 710000, 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 77, 4.8, 15, 1, 1),
(11, 1, 'SHD-11', 'PUS DG Gold White Black', 'SHD Shimmer Star Gold Black', 'pus-dg-gold-white-black', 'Sneaker', 'Thể thao', 'PUS', 'DG', 'Gold', 'White', 'Black', '', 980000, 750000, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 1, 91, 5.0, 39, 1, 1),
(12, 1, 'SHD-12', 'PUS DG Gold White Gray', 'SHD Shimmer Star Gold Platinum', 'pus-dg-gold-white-gray', 'Sneaker', 'Thể thao', 'PUS', 'DG', 'Gold', 'White', 'Gray', '', 980000, 750000, 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 64, 4.9, 21, 1, 1),
(13, 1, 'SHD-13', 'PUS DG Silver White Black', 'SHD Metallic Silver Carbon', 'pus-dg-silver-white-black', 'Sneaker', 'Thể thao', 'PUS', 'DG', 'Silver', 'White', 'Black', '', 980000, 750000, 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 95, 4.9, 28, 1, 1),
(14, 1, 'SHD-14', 'PUS DG Silver White Gray', 'SHD Metallic Silver Pure', 'pus-dg-silver-white-gray', 'Sneaker', 'Thể thao', 'PUS', 'DG', 'Silver', 'White', 'Gray', '', 980000, 750000, 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 94, 4.8, 19, 1, 1),
(15, 1, 'SHD-15', 'PVC DG Blue Light Blue Orange', 'SHD Hydro Cobalt Blaze', 'pvc-dg-blue-light-blue-orange', 'Sneaker', 'Thể thao', 'PVC', 'DG', 'Blue', 'Light Blue', 'Orange', '', 820000, 650000, 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 1, 86, 5.0, 54, 1, 1),
(16, 1, 'SHD-16', 'PVC DG Green Light Blue Orange', 'SHD Emerald Trail Blaze', 'pvc-dg-green-light-blue-orange', 'Sneaker', 'Thể thao', 'PVC', 'DG', 'Green', 'Light Blue', 'Orange', '', 820000, 650000, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 0, 75, 4.9, 33, 1, 1),
(17, 1, 'SHD-17', 'PVC DG White Orange Blue Gray', 'SHD White Solar Horizon', 'pvc-dg-white-orange-blue-gray', 'Sneaker', 'Thể thao', 'PVC', 'DG', 'White', 'Orange', 'Blue Gray', '', 820000, 650000, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 70, 4.8, 24, 1, 1),
(18, 1, 'SHD-18', 'PVC DG White Turquoise Black', 'SHD White Aqua Core', 'pvc-dg-white-turquoise-black', 'Sneaker', 'Thể thao', 'PVC', 'DG', 'White', 'Turquoise', 'Black', '', 820000, 650000, 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85"]', 1, 1, 82, 4.9, 36, 1, 1),
(19, 2, 'SHD-19', 'PUT LW Black White', 'SHD Court Low Classic Black', 'put-lw-black-white', 'Sneaker', 'Thời trang', 'PUT', 'LW', 'Black', 'White', '', 'Đế thấp', 790000, 620000, 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 0, 79, 4.9, 48, 1, 1),
(20, 2, 'SHD-20', 'PUT LW Blue White', 'SHD Court Low Navy White', 'put-lw-blue-white', 'Sneaker', 'Thời trang', 'PUT', 'LW', 'Blue', 'White', '', 'Đế thấp', 790000, 620000, 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 0, 0, 73, 4.8, 29, 1, 1),
(21, 2, 'SHD-21', 'PUT LW White White', 'SHD Court Low Triple White', 'put-lw-white-white', 'Sneaker', 'Thời trang', 'PUT', 'LW', 'White', 'White', '', 'Đế thấp', 790000, 620000, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85', '["https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85"]', 1, 0, 89, 5.0, 62, 1, 1);

-- =========================================================================
-- NẠP CHÍNH XÁC TỒN KHO TỪNG SIZE 36-44 (TỔNG ĐÚNG 333 ĐÔI)
-- Size 36:25 | 37:75 | 38:42 | 39:63 | 40:24 | 41:35 | 42:24 | 43:33 | 44:12
-- =========================================================================

INSERT INTO `product_variants` (`product_id`, `variant_sku`, `color_name`, `color_hex`, `size_number`, `stock_qty`) VALUES
-- 1. PUG MN Gold White (46 đôi)
(1, 'SHD-01-40', 'Gold', '#D4AF37', 40, 11),
(1, 'SHD-01-41', 'Gold', '#D4AF37', 41, 10),
(1, 'SHD-01-42', 'Gold', '#D4AF37', 42, 10),
(1, 'SHD-01-43', 'Gold', '#D4AF37', 43, 15),
-- 2. PUG DG Gold Light Blue Orange (26 đôi)
(2, 'SHD-02-38', 'Gold', '#D4AF37', 38, 12),
(2, 'SHD-02-39', 'Gold', '#D4AF37', 39, 14),
-- 3. PUG DG Gold White Black (27 đôi)
(3, 'SHD-03-36', 'Gold', '#D4AF37', 36, 8),
(3, 'SHD-03-37', 'Gold', '#D4AF37', 37, 19),
-- 4. PUT DG Mint Light Blue Orange (8 đôi)
(4, 'SHD-04-38', 'Mint', '#34D399', 38, 8),
-- 5. PUT DG Mint White Black (9 đôi)
(5, 'SHD-05-37', 'Mint', '#34D399', 37, 9),
-- 6. PUT DG Mint White Gray (5 đôi)
(6, 'SHD-06-36', 'Mint', '#34D399', 36, 5),
-- 7. PUT DG Purple White Black (3 đôi)
(7, 'SHD-07-38', 'Purple', '#A855F7', 38, 3),
-- 8. PUT DG Purple White Gray (4 đôi)
(8, 'SHD-08-37', 'Purple', '#A855F7', 37, 4),
-- 9. PUT CL Mint White Blue (6 đôi)
(9, 'SHD-09-39', 'Mint', '#34D399', 39, 6),
-- 10. PUT CL Purple White Blue (3 đôi)
(10, 'SHD-10-39', 'Purple', '#A855F7', 39, 3),
-- 11. PUS DG Gold White Black (34 đôi)
(11, 'SHD-11-38', 'Gold', '#D4AF37', 38, 9),
(11, 'SHD-11-39', 'Gold', '#D4AF37', 39, 25),
-- 12. PUS DG Gold White Gray (15 đôi)
(12, 'SHD-12-37', 'Gold', '#D4AF37', 37, 15),
-- 13. PUS DG Silver White Black (1 đôi)
(13, 'SHD-13-38', 'Silver', '#94A3B8', 38, 1),
-- 14. PUS DG Silver White Gray (1 đôi)
(14, 'SHD-14-37', 'Silver', '#94A3B8', 37, 1),
-- 15. PVC DG Blue Light Blue Orange (44 đôi)
(15, 'SHD-15-37', 'Blue', '#2563EB', 37, 15),
(15, 'SHD-15-38', 'Blue', '#2563EB', 38, 3),
(15, 'SHD-15-39', 'Blue', '#2563EB', 39, 8),
(15, 'SHD-15-40', 'Blue', '#2563EB', 40, 5),
(15, 'SHD-15-41', 'Blue', '#2563EB', 41, 5),
(15, 'SHD-15-43', 'Blue', '#2563EB', 43, 4),
(15, 'SHD-15-44', 'Blue', '#2563EB', 44, 4),
-- 16. PVC DG Green Light Blue Orange (20 đôi)
(16, 'SHD-16-37', 'Green', '#10B981', 37, 1),
(16, 'SHD-16-38', 'Green', '#10B981', 38, 4),
(16, 'SHD-16-39', 'Green', '#10B981', 39, 5),
(16, 'SHD-16-41', 'Green', '#10B981', 41, 2),
(16, 'SHD-16-42', 'Green', '#10B981', 42, 2),
(16, 'SHD-16-43', 'Green', '#10B981', 43, 3),
(16, 'SHD-16-44', 'Green', '#10B981', 44, 3),
-- 17. PVC DG White Orange Blue Gray (11 đôi)
(17, 'SHD-17-42', 'White', '#FFFFFF', 42, 3),
(17, 'SHD-17-43', 'White', '#FFFFFF', 43, 3),
(17, 'SHD-17-44', 'White', '#FFFFFF', 44, 5),
-- 18. PVC DG White Turquoise Black (20 đôi)
(18, 'SHD-18-36', 'White', '#FFFFFF', 36, 7),
(18, 'SHD-18-37', 'White', '#FFFFFF', 37, 3),
(18, 'SHD-18-38', 'White', '#FFFFFF', 38, 2),
(18, 'SHD-18-39', 'White', '#FFFFFF', 39, 2),
(18, 'SHD-18-41', 'White', '#FFFFFF', 41, 6),
-- 19. PUT LW Black White (20 đôi)
(19, 'SHD-19-40', 'Black', '#1E293B', 40, 4),
(19, 'SHD-19-41', 'Black', '#1E293B', 41, 8),
(19, 'SHD-19-42', 'Black', '#1E293B', 42, 4),
(19, 'SHD-19-43', 'Black', '#1E293B', 43, 4),
-- 20. PUT LW Blue White (13 đôi)
(20, 'SHD-20-36', 'Blue', '#2563EB', 36, 5),
(20, 'SHD-20-37', 'Blue', '#2563EB', 37, 8),
-- 21. PUT LW White White (17 đôi)
(21, 'SHD-21-40', 'White', '#FFFFFF', 40, 4),
(21, 'SHD-21-41', 'White', '#FFFFFF', 41, 4),
(21, 'SHD-21-42', 'White', '#FFFFFF', 42, 5),
(21, 'SHD-21-43', 'White', '#FFFFFF', 43, 4);

-- Nạp mã giảm giá mẫu
INSERT INTO `coupons` (`id`, `code`, `title`, `discount_type`, `discount_value`, `min_order_amount`, `usage_limit`, `used_count`, `expiry_date`, `status`) VALUES
(1, 'SHD50K', 'Giảm ngay 50.000₫ cho đơn hàng từ 600.000₫', 'fixed', 50000, 600000, 500, 0, '2027-12-31', 1),
(2, 'SHDVIP100', 'Giảm ngay 100.000₫ cho đơn từ 1.200.000₫', 'fixed', 100000, 1200000, 200, 0, '2027-12-31', 1),
(3, 'SHDSPORT10', 'Giảm 10% cho bộ sưu tập Sneaker SHD', 'percent', 10, 800000, 300, 0, '2027-12-31', 1);

-- Nạp 1 đơn hàng mẫu
INSERT INTO `orders` (`id`, `order_code`, `user_id`, `customer_name`, `customer_phone`, `customer_email`, `shipping_address`, `subtotal_amount`, `shipping_fee`, `discount_amount`, `total_amount`, `payment_method`, `payment_status`, `carrier`, `tracking_code`, `order_status`, `stock_phase`, `created_at`) VALUES
(1, 'SHD-261101', 2, 'Nguyễn Minh Hoàng', '0987654321', 'hoang.nguyen@gmail.com', '45 Lê Lợi, Quận Hải Châu, TP. Đà Nẵng', 1410000, 0, 0, 1410000, 'COD', 'paid', 'Giao Hàng Nhanh (GHN)', 'GHN88261101', 'completed', 'deducted', '2026-11-16 15:30:00');

INSERT INTO `order_items` (`order_id`, `product_id`, `product_name`, `client_name`, `product_thumbnail`, `color_name`, `size_number`, `unit_price`, `quantity`, `line_total`) VALUES
(1, 1, 'PUG MN Gold White', 'SHD Air Max Gold White Edition', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85', 'Gold', 41, 690000, 1, 690000),
(1, 2, 'PUG DG Gold Light Blue Orange', 'SHD Velocity Gold Ice Orange', 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85', 'Gold', 39, 720000, 1, 720000);

SET FOREIGN_KEY_CHECKS = 1;
