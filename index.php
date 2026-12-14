<?php
/**
 * Cổng vào chính của website bán giày SHD trên Hosting (PHP + MySQL)
 * Đồng bộ 100% giao diện hiện đại của index.html và kết nối trực tiếp dữ liệu MySQL
 */

require_once __DIR__ . '/config.php';
require_once ROOT_PATH . '/includes/store_bootstrap.php';

$pdo = Database::getConnection();
$clientProducts = shdFetchProductsFromDb($pdo, true);
$siteImages = shdFetchSiteImagesFromDb($pdo);

$heroUrl = $siteImages['heroBanner']['url'] ?? 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85';
$colSportUrl = $siteImages['collectionSport']['url'] ?? 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80';
$colFashionUrl = $siteImages['collectionFashion']['url'] ?? 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80';
$colGoldUrl = $siteImages['collectionGold']['url'] ?? 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=700&q=80';
$colMintUrl = $siteImages['collectionMint']['url'] ?? 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=700&q=80';

$bootstrapJson = json_encode([
    'products' => $clientProducts,
    'siteImages' => $siteImages,
    'attributes' => shdFetchAttributesFromDb($pdo)
], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SHD Sneaker - Giày Thể Thao &amp; Thời Trang Chính Hãng</title>
    <link rel="stylesheet" href="assets/css/main.css?v=20261214d">
    <link rel="stylesheet" href="assets/css/responsive.css?v=20261214d">
</head>
<body>
    <!-- 1. Thanh Promo Topbar -->
    <div class="ega-topbar">
        <div class="container ega-topbar-inner">
            <div class="ega-promo-highlights">
                <span class="ega-promo-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                    Miễn phí vận chuyển toàn quốc cho đơn từ <?= formatCurrency(FREE_SHIPPING_THRESHOLD) ?>
                </span>
                <span class="ega-promo-item">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>
                    Hỗ trợ đổi cỡ giày tận nhà trong 30 ngày
                </span>
            </div>
            <div class="ega-topbar-links">
                <span>Hotline: <strong><?= e(STORE_HOTLINE) ?></strong></span>
                <a href="javascript:void(0)" onclick="SHDClientApp.openOrderTrackingModal()">Tra cứu đơn hàng</a>
            </div>
        </div>
    </div>

    <!-- 2. Thanh Header 1 tầng hiện đại có kính mờ -->
    <header class="ega-header">
        <div class="container ega-header-inner">
            <a href="index.php" class="ega-logo" title="Trang chủ SHD Sneaker">
                <img src="assets/brand/shd-logo.png" alt="Logo thương hiệu giày SHD">
            </a>

            <nav class="ega-nav" id="shdHeaderNav">
                <ul class="ega-nav-list" id="clientTopNav">
                    <li><a href="#top" class="active" data-style-filter="">Trang chủ</a></li>
                    <li><a href="#flashSaleSection">Flash Sale <span class="hot-dot">Hot</span></a></li>
                    <li class="ega-nav-dropdown-wrap">
                        <a href="#catalogSection" data-style-filter="all">
                            Sản phẩm
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
                        </a>
                        <div class="ega-nav-dropdown" id="clientProductsDropdown">
                            <a href="#catalogSection" data-style-filter="all">Tất cả sản phẩm</a>
                            <a href="#catalogSection" data-style-filter="Thể thao">Sneaker Thể thao</a>
                            <a href="#catalogSection" data-style-filter="Thời trang">Sneaker Thời trang</a>
                        </div>
                    </li>
                    <li><a href="javascript:void(0)" onclick="SHDClientApp.openSizeGuideModal()">Bảng size</a></li>
                </ul>
            </nav>

            <div class="ega-header-right">
                <div class="ega-search-box">
                    <input type="text" id="clientSearchInput" placeholder="Tìm mẫu giày, màu sắc...">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </div>

                <button type="button" class="ega-icon-btn" onclick="SHDClientApp.openOrderTrackingModal()" title="Kiểm tra đơn hàng">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                    <span class="btn-label">Đơn hàng</span>
                </button>

                <button type="button" class="ega-icon-btn" onclick="SHDClientApp.openCartDrawer(false)" title="Giỏ hàng của bạn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                    <span class="btn-label">Giỏ hàng</span>
                    <span class="ega-cart-count" id="clientCartCount">0</span>
                </button>

                <button type="button" class="ega-icon-btn mobile-menu-toggle" id="shdMobileMenuBtn" aria-label="Mở menu">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                </button>
            </div>
        </div>
    </header>

    <!-- 3. Khối Hero Banner tràn viền -->
    <section class="ega-hero" id="top">
        <div class="container ega-hero-grid">
            <div>
                <div class="ega-hero-badge">
                    <span class="dot"></span>
                    <span>BỘ SƯU TẬP SNEAKER SHD CHÍNH HÃNG <?= date('Y') ?></span>
                </div>
                <h1>Định hình phong cách <span class="text-highlight">Sneaker</span> trên từng bước chạy</h1>
                <p>
                    Sự kết hợp hoàn hảo giữa phom dáng chuẩn bàn chân người Việt, bề mặt da dễ vệ sinh và đế đàn hồi êm nhẹ suốt cả ngày dài vận động.
                </p>
                <div style="display:flex; flex-wrap:wrap; gap:14px;">
                    <a href="#catalogSection" class="btn btn-accent">
                        <span>Khám phá Bộ sưu tập</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </a>
                    <a href="#flashSaleSection" class="btn btn-glass">Săn Deal Giờ Vàng</a>
                </div>

                <div class="ega-hero-stats">
                    <div class="ega-stat-item">
                        <strong><?= count($clientProducts) ?>+ Mẫu</strong>
                        <span>Phối màu độc quyền</span>
                    </div>
                    <div class="ega-stat-item">
                        <strong>Size 36–44</strong>
                        <span>Chuẩn phom chân Việt</span>
                    </div>
                    <div class="ega-stat-item">
                        <strong>30 Ngày</strong>
                        <span>Đổi size tận nhà miễn phí</span>
                    </div>
                </div>
            </div>

            <div class="ega-hero-showcase">
                <div class="ega-floating-tag tag-top-left">
                    <span style="width:32px; height:32px; border-radius:8px; background:var(--shd-tint-red); color:var(--shd-accent); display:flex; align-items:center; justify-content:center;">★</span>
                    <div>
                        <div style="font-size:0.75rem; color:var(--shd-muted);">Đánh giá khách hàng</div>
                        <div>4.9/5 · Hơn 1.200+ lượt mua</div>
                    </div>
                </div>

                <div class="ega-hero-img-card">
                    <img src="<?= e($heroUrl) ?>" id="heroBannerMainImg" alt="Giày Sneaker SHD">
                </div>

                <div class="ega-floating-tag tag-bottom-right">
                    <span style="width:32px; height:32px; border-radius:8px; background:var(--shd-tint-blue); color:var(--shd-primary); display:flex; align-items:center; justify-content:center;">✓</span>
                    <div>
                        <div style="font-size:0.75rem; color:var(--shd-muted);">Công nghệ đệm SHD</div>
                        <div>Êm nhẹ · Chống trượt vượt trội</div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- 4. Dải 4 Chính sách dịch vụ -->
    <section class="ega-policy-section">
        <div class="container ega-policy-grid">
            <div class="ega-policy-card">
                <div class="ega-policy-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                </div>
                <div>
                    <h3>Miễn phí giao hàng</h3>
                    <p>Tự động Freeship cho mọi đơn từ <?= formatCurrency(FREE_SHIPPING_THRESHOLD) ?></p>
                </div>
            </div>

            <div class="ega-policy-card">
                <div class="ega-policy-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>
                </div>
                <div>
                    <h3>Đổi size trong 30 ngày</h3>
                    <p>Hỗ trợ đổi cỡ từ 36 đến 44 nhanh chóng</p>
                </div>
            </div>

            <div class="ega-policy-card">
                <div class="ega-policy-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div>
                    <h3>Bảo hành keo chỉ trọn đời</h3>
                    <p>Cam kết chất lượng chính hãng SHD</p>
                </div>
            </div>

            <div class="ega-policy-card">
                <div class="ega-policy-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </div>
                <div>
                    <h3>Kiểm tra trước khi thanh toán</h3>
                    <p>Mở hộp xem giày, ưng ý mới trả tiền</p>
                </div>
            </div>
        </div>
    </section>

    <!-- 5. Khối Bộ sưu tập nổi bật -->
    <section class="section-block">
        <div class="container">
            <div class="section-header">
                <div class="section-title-wrap">
                    <span class="sub-kicker">Xu hướng Sneaker <?= date('Y') ?></span>
                    <h2>Bộ sưu tập theo phong cách</h2>
                </div>
            </div>

            <div class="ega-collection-grid">
                <a href="#catalogSection" class="ega-collection-card" onclick="SHDClientApp.setStyleFilter('Thể thao')">
                    <img src="<?= e($colSportUrl) ?>" id="collectionImgSport" alt="Sneaker Thể thao">
                    <div class="ega-collection-overlay">
                        <span>Năng động &amp; Bứt phá</span>
                        <h3>Sneaker Thể Thao</h3>
                    </div>
                </a>

                <a href="#catalogSection" class="ega-collection-card" onclick="SHDClientApp.setStyleFilter('Thời trang')">
                    <img src="<?= e($colFashionUrl) ?>" id="collectionImgFashion" alt="Sneaker Thời trang">
                    <div class="ega-collection-overlay">
                        <span>Tối giản &amp; Thanh lịch</span>
                        <h3>Sneaker Thời Trang</h3>
                    </div>
                </a>

                <a href="#catalogSection" class="ega-collection-card" onclick="SHDClientApp.setColorFilter('Gold')">
                    <img src="<?= e($colGoldUrl) ?>" id="collectionImgGold" alt="Phối màu Vàng Gold">
                    <div class="ega-collection-overlay">
                        <span>Nổi bật &amp; Cá tính</span>
                        <h3>Bộ Sưu Tập Gold &amp; Shimmer</h3>
                    </div>
                </a>

                <a href="#catalogSection" class="ega-collection-card" onclick="SHDClientApp.setColorFilter('Mint')">
                    <img src="<?= e($colMintUrl) ?>" id="collectionImgMint" alt="Phối màu Mint &amp; Pastel">
                    <div class="ega-collection-overlay">
                        <span>Trẻ trung &amp; Tươi mới</span>
                        <h3>Phối Màu Mint &amp; Pastel</h3>
                    </div>
                </a>
            </div>
        </div>
    </section>

    <!-- 6. Khối Flash Sale Giờ Vàng -->
    <section class="section-block" id="flashSaleSection" style="padding-top:0;">
        <div class="container">
            <div class="ega-flash-container">
                <div class="ega-flash-header">
                    <div class="ega-flash-title">
                        <div class="flame-badge">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
                        </div>
                        <div>
                            <span style="font-size:0.78rem; font-weight:800; color:#FF9498; text-transform:uppercase; letter-spacing:0.06em;">Săn deal chớp nhoáng</span>
                            <h2 style="font-size:1.65rem; font-weight:800;">GIỜ VÀNG GIÁ SỐC - SỐ LƯỢNG CÓ HẠN</h2>
                        </div>
                    </div>

                    <div class="countdown-boxes">
                        <div class="cd-item"><strong id="cdHours">04</strong><span>Giờ</span></div>
                        <div class="cd-item"><strong id="cdMinutes">38</strong><span>Phút</span></div>
                        <div class="cd-item"><strong id="cdSeconds">45</strong><span>Giây</span></div>
                    </div>
                </div>

                <div class="product-grid" id="egaFlashSaleGrid"></div>
            </div>
        </div>
    </section>

    <!-- 7. Khu vực Danh mục & Lọc mẫu giày -->
    <section class="section-block section-alt" id="catalogSection">
        <div class="container">
            <div class="section-header">
                <div class="section-title-wrap">
                    <span class="sub-kicker">Trải nghiệm mua sắm thông minh</span>
                    <h2>Tất cả mẫu giày Sneaker SHD</h2>
                    <p id="catalogResultSummary">Chọn mẫu giày, màu sắc và kích cỡ chân phù hợp với bạn</p>
                </div>

                <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                    <label style="font-size:0.88rem; font-weight:700;">Sắp xếp theo:</label>
                    <select id="clientSortSelect" class="form-control" style="width:auto; background:#FFFFFF;">
                        <option value="featured">Phổ biến &amp; Nổi bật nhất</option>
                        <option value="price_asc">Giá: Thấp đến Cao</option>
                        <option value="price_desc">Giá: Cao xuống Thấp</option>
                    </select>
                </div>
            </div>

            <div class="catalog-layout">
                <aside class="filter-sidebar">
                    <div class="filter-group">
                        <h3>Phong cách giày</h3>
                        <div style="display:flex; flex-direction:column; gap:10px; font-size:0.9rem; font-weight:600;" id="filterStyleGroup">
                            <label style="cursor:pointer; display:flex; align-items:center; gap:8px;">
                                <input type="radio" name="styleFilter" value="" checked> Tất cả phong cách
                            </label>
                            <label style="cursor:pointer; display:flex; align-items:center; gap:8px;">
                                <input type="radio" name="styleFilter" value="Thể thao"> Sneaker Thể thao
                            </label>
                            <label style="cursor:pointer; display:flex; align-items:center; gap:8px;">
                                <input type="radio" name="styleFilter" value="Thời trang"> Sneaker Thời trang
                            </label>
                        </div>
                    </div>

                    <div class="filter-group">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                            <h3 style="margin-bottom:0;">Chọn cỡ chân</h3>
                            <a href="javascript:void(0)" onclick="SHDClientApp.openSizeGuideModal()" style="font-size:0.78rem; color:var(--shd-secondary); font-weight:700;">Đo chân</a>
                        </div>
                        <div class="size-filter-grid" id="filterSizeGrid"></div>
                    </div>

                    <div class="filter-group">
                        <h3>Màu sắc chủ đạo</h3>
                        <div class="color-filter-list" id="filterColorChips"></div>
                    </div>

                    <div class="filter-group">
                        <h3>Nhãn sản phẩm</h3>
                        <select id="clientTagFilter" class="form-control" onchange="SHDClientApp.setTagFilter(this.value)">
                            <option value="">Tất cả nhãn</option>
                            <option value="new">Mới về (New)</option>
                            <option value="bestseller">Bán chạy (Hot)</option>
                            <option value="sale">Đang ưu đãi (Sale)</option>
                        </select>
                    </div>

                    <div class="filter-group">
                        <h3>Khoảng giá</h3>
                        <select id="clientPriceFilter" class="form-control" onchange="SHDClientApp.setPriceFilter(this.value)">
                            <option value="">Tất cả mức giá</option>
                            <option value="under650">Dưới 650.000₫</option>
                            <option value="650to750">650.000₫ – 750.000₫</option>
                            <option value="over750">Trên 750.000₫</option>
                        </select>
                    </div>

                    <button type="button" class="btn btn-outline btn-block btn-sm" onclick="SHDClientApp.resetFilters()">
                        Đặt lại toàn bộ bộ lọc
                    </button>
                </aside>

                <div>
                    <div class="product-grid" id="clientProductGrid" style="grid-template-columns: repeat(3, 1fr);"></div>
                    <div id="clientLoadMoreWrap" style="text-align:center; margin-top:26px;"></div>
                </div>
            </div>
        </div>
    </section>

    <!-- 8. Khối Đánh giá thực tế từ khách hàng -->
    <section class="section-block">
        <div class="container">
            <div class="section-header">
                <div class="section-title-wrap">
                    <span class="sub-kicker">Khách hàng nói gì về SHD</span>
                    <h2>Hơn 10.000+ bước chân hài lòng</h2>
                </div>
            </div>

            <div class="ega-review-grid">
                <div class="ega-review-card">
                    <div style="color:#F59E0B; font-size:1rem; margin-bottom:10px;">★★★★★</div>
                    <p style="font-size:0.92rem; color:var(--shd-text); margin-bottom:16px;">
                        "Mình đặt đôi SHD Air Max Gold White size 41 mang vừa in, đế êm mà phối màu ngoài đời nhìn rất sang. Giao hàng nhanh chỉ 2 ngày là nhận được."
                    </p>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div style="width:38px; height:38px; border-radius:50%; background:var(--shd-tint-blue); color:var(--shd-primary); display:flex; align-items:center; justify-content:center; font-weight:800;">MH</div>
                        <div>
                            <strong style="font-size:0.88rem; display:block;">Nguyễn Minh Hoàng</strong>
                            <span style="font-size:0.76rem; color:var(--shd-success);">✓ Đã mua hàng tại SHD</span>
                        </div>
                    </div>
                </div>

                <div class="ega-review-card">
                    <div style="color:#F59E0B; font-size:1rem; margin-bottom:10px;">★★★★★</div>
                    <p style="font-size:0.92rem; color:var(--shd-text); margin-bottom:16px;">
                        "Màu xanh Mint phối cam của SHD đẹp xuất sắc luôn, mang đi tập hay đi dạo phố đều hợp. Bề mặt da vân rất dễ lau sạch khi bám bụi."
                    </p>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div style="width:38px; height:38px; border-radius:50%; background:var(--shd-tint-red); color:var(--shd-accent); display:flex; align-items:center; justify-content:center; font-weight:800;">TH</div>
                        <div>
                            <strong style="font-size:0.88rem; display:block;">Trần Thu Hà</strong>
                            <span style="font-size:0.76rem; color:var(--shd-success);">✓ Đã mua hàng tại SHD</span>
                        </div>
                    </div>
                </div>

                <div class="ega-review-card">
                    <div style="color:#F59E0B; font-size:1rem; margin-bottom:10px;">★★★★★</div>
                    <p style="font-size:0.92rem; color:var(--shd-text); margin-bottom:16px;">
                        "Dòng đế thấp Court Low màu trắng tinh khiết mang đi làm cực lịch sự. Shop hỗ trợ tư vấn chọn size theo chiều dài bàn chân rất nhiệt tình."
                    </p>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div style="width:38px; height:38px; border-radius:50%; background:var(--shd-tint-blue); color:var(--shd-primary); display:flex; align-items:center; justify-content:center; font-weight:800;">QB</div>
                        <div>
                            <strong style="font-size:0.88rem; display:block;">Lê Quốc Bảo</strong>
                            <span style="font-size:0.76rem; color:var(--shd-success);">✓ Đã mua hàng tại SHD</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Lớp phủ dùng chung an toàn tuyệt đối -->
    <div class="shd-overlay" id="shdGlobalOverlay"></div>

    <!-- Cửa sổ Xem nhanh & Chọn size mua hàng -->
    <div class="shd-modal" id="clientProductModal">
        <div id="clientProductModalBody"></div>
    </div>

    <!-- Ngăn kéo Giỏ hàng trượt ngang có thanh Freeship -->
    <aside class="shd-drawer" id="shdCartDrawer" aria-label="Giỏ hàng của bạn">
        <div class="drawer-header">
            <strong id="drawerCartTitle">Giỏ hàng của bạn</strong>
            <button type="button" class="btn btn-sm btn-accent" onclick="SHDClientApp.closeAllModals()">Đóng ✕</button>
        </div>
        <div class="ega-freeship-bar" id="drawerFreeshipBar"></div>
        <div class="drawer-body" id="drawerCartBody"></div>
        <div class="drawer-footer" id="drawerCartFooter"></div>
    </aside>

    <!-- Cửa sổ Bảng hướng dẫn đo chân chọn size -->
    <div class="shd-modal" id="shdSizeGuideModal">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--shd-border); padding-bottom:12px;">
            <h3 style="color:var(--shd-primary);">Bảng quy đổi kích cỡ giày chuẩn SHD</h3>
            <button type="button" class="btn btn-sm btn-accent" onclick="SHDClientApp.closeAllModals()">Đóng ✕</button>
        </div>
        <p style="font-size:0.9rem; color:var(--shd-muted); margin-bottom:16px;">Đặt bàn chân lên tờ giấy trắng, đo chiều dài từ gót đến đầu ngón chân dài nhất để chọn đúng size:</p>
        <div class="table-responsive">
            <table class="shd-table">
                <thead>
                    <tr>
                        <th>Cỡ giày</th>
                        <th>Chiều dài bàn chân</th>
                        <th>Gợi ý phù hợp</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td><strong>Size 36 – 37</strong></td><td>22.5 cm – 23.5 cm</td><td>Cỡ chân nữ tiêu chuẩn</td></tr>
                    <tr><td><strong>Size 38 – 39</strong></td><td>24.0 cm – 24.5 cm</td><td>Cỡ chân nữ lớn / Nam chân thon</td></tr>
                    <tr><td><strong>Size 40 – 41</strong></td><td>25.0 cm – 26.0 cm</td><td>Cỡ chân nam phổ biến</td></tr>
                    <tr><td><strong>Size 42 – 43</strong></td><td>26.5 cm – 27.5 cm</td><td>Cỡ chân nam thể thao</td></tr>
                    <tr><td><strong>Size 44</strong></td><td>28.0 cm – 28.5 cm</td><td>Cỡ chân nam cỡ lớn</td></tr>
                </tbody>
            </table>
        </div>
    </div>

    <!-- Cửa sổ Tra cứu đơn hàng -->
    <div class="shd-modal" id="clientOrderTrackingModal">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--shd-border); padding-bottom:12px;">
            <h3 style="color:var(--shd-primary);">Tra cứu hành trình đơn đặt giày SHD</h3>
            <button type="button" class="btn btn-sm btn-accent" onclick="SHDClientApp.closeAllModals()">Đóng ✕</button>
        </div>
        <div style="display:flex; gap:10px; margin-bottom:16px;">
            <input type="text" id="trackingInput" class="form-control" placeholder="Nhập mã đơn hàng hoặc số điện thoại">
            <button type="button" class="btn btn-accent" onclick="SHDClientApp.searchOrder()">Tra cứu</button>
        </div>
        <div id="trackingResultBox"></div>
    </div>

    <!-- Chân trang -->
    <footer class="site-footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <div style="background:rgba(255,255,255,0.96); display:inline-block; padding:10px 18px; border-radius:14px; margin-bottom:18px; box-shadow:0 8px 20px rgba(0,0,0,0.2);">
                        <img src="assets/brand/shd-logo.png" alt="Logo SHD" style="height:62px; width:auto;">
                    </div>
                    <p style="font-size:0.9rem; color:rgba(255,255,255,0.82); margin-bottom:14px;">
                        Thương hiệu giày Sneaker Thể thao &amp; Thời trang SHD — Vững chãi như đỉnh núi xanh, bứt phá năng lượng trên mọi hành trình.
                    </p>
                    <p style="font-size:0.88rem;">Hotline CSKH: <strong><?= e(STORE_HOTLINE) ?></strong> · 08:00 – 22:00</p>
                </div>

                <div class="footer-col">
                    <h3>Bộ sưu tập Sneaker</h3>
                    <ul>
                        <li><a href="#catalogSection" onclick="SHDClientApp.setStyleFilter('all')">Tất cả sản phẩm</a></li>
                        <li><a href="#catalogSection" onclick="SHDClientApp.setStyleFilter('Thể thao')">Giày Sneaker Thể thao</a></li>
                        <li><a href="#catalogSection" onclick="SHDClientApp.setStyleFilter('Thời trang')">Giày Sneaker Thời trang</a></li>
                        <li><a href="#flashSaleSection">Săn Deal Flash Sale</a></li>
                    </ul>
                </div>

                <div class="footer-col">
                    <h3>Dịch vụ khách hàng</h3>
                    <ul>
                        <li><a href="javascript:void(0)" onclick="SHDClientApp.openSizeGuideModal()">Bảng quy đổi kích cỡ 36–44</a></li>
                        <li><a href="javascript:void(0)" onclick="SHDClientApp.openOrderTrackingModal()">Kiểm tra trạng thái đơn hàng</a></li>
                        <li><a href="javascript:void(0)" onclick="SHDClientApp.openSizeGuideModal()">Chính sách đổi trả 30 ngày</a></li>
                    </ul>
                </div>

                <div class="footer-col">
                    <h3>Cam kết chính hãng SHD</h3>
                    <p style="font-size:0.88rem; color:rgba(255,255,255,0.8); margin-bottom:16px;">
                        Mọi đôi giày SHD đều được kiểm định kỹ lưỡng về phom dáng, màu thân và chất lượng đế trước khi đóng hộp giao tới tay bạn.
                    </p>
                    <a href="#catalogSection" class="btn btn-accent">Mua sắm ngay hôm nay</a>
                </div>
            </div>

            <div class="footer-bottom">
                &copy; <?= date('Y') ?> Bản quyền thuộc về thương hiệu giày SHD Sneaker.
            </div>
        </div>
    </footer>

    <!-- Kích hoạt chế độ kết nối trực tiếp MySQL qua api.php -->
    <script>
        window.SHD_APP_MODE = 'php';
        window.SHD_API_URL = 'api.php';
        window.SHD_INITIAL_BOOTSTRAP = <?= $bootstrapJson ?>;
    </script>
    <script src="assets/js/shd-store-data.js?v=20261214d"></script>
    <script src="assets/js/storefront-app.js?v=20261214d"></script>
</body>
</html>
