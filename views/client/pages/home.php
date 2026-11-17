<?php
/**
 * Giao diện Trang chủ bán giày SHD Shoes (views/client/pages/home.php)
 * Bố cục theo mẫu ND Shoes: Hero Banner, 4 Cam kết, Flash Sale, Bộ sưu tập nổi bật
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<!-- Khối Hero Banner nổi bật -->
<section class="hero-section">
    <div class="container hero-grid">
        <div class="hero-content">
            <span class="hero-tag">BỘ SƯU TẬP CHÍNH HÃNG SHD <?= date('Y') ?></span>
            <h1>Chinh phục mọi đỉnh cao cùng giày thể thao SHD</h1>
            <p>
                Lấy cảm hứng từ biểu tượng ngọn núi xanh vững chãi và sắc đỏ tốc độ, từng đôi giày SHD được thiết kế tối ưu cho bàn chân người Việt với đệm đàn hồi siêu nhẹ.
            </p>
            <div class="hero-buttons">
                <a href="index.php?page=products" class="btn btn-accent">Mua sắm ngay</a>
                <button type="button" class="btn btn-outline" onclick="openShdSizeGuide()">Bảng đo cỡ chân chuẩn</button>
            </div>
        </div>
        <div class="hero-visual">
            <img src="assets/images/shoe-run-blue.svg" alt="Giày chạy bộ SHD Mountain Peak Pro">
        </div>
    </div>
</section>

<!-- Khối 4 cam kết dịch vụ vàng -->
<section class="policy-strip">
    <div class="container policy-grid">
        <div class="policy-card">
            <div class="policy-icon">01</div>
            <div>
                <h3>Miễn phí giao hàng</h3>
                <p>Áp dụng toàn quốc cho mọi đơn đặt giày từ <?= formatCurrency(FREE_SHIPPING_THRESHOLD) ?>.</p>
            </div>
        </div>
        <div class="policy-card">
            <div class="policy-icon">02</div>
            <div>
                <h3>Đổi cỡ giày 30 ngày</h3>
                <p>Hỗ trợ đổi size từ 36 đến 44 tận nhà nhanh chóng nếu mang chưa vừa.</p>
            </div>
        </div>
        <div class="policy-card">
            <div class="policy-icon">03</div>
            <div>
                <h3>Bảo hành keo chỉ trọn đời</h3>
                <p>Cam kết chất lượng chính hãng thương hiệu SHD bền bỉ theo năm tháng.</p>
            </div>
        </div>
        <div class="policy-card">
            <div class="policy-icon">04</div>
            <div>
                <h3>Kiểm tra giày trước khi trả tiền</h3>
                <p>Khách hàng được mở hộp kiểm tra đúng mẫu, đúng cỡ rồi mới thanh toán.</p>
            </div>
        </div>
    </div>
</section>

<!-- Khối Danh mục dòng giày chủ lực -->
<section class="section-block">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Danh mục dòng giày SHD</h2>
                <p>Lựa chọn dòng giày phù hợp với nhu cầu vận động và phong cách của bạn</p>
            </div>
            <a href="index.php?page=products" class="btn btn-outline btn-sm">Xem tất cả danh mục</a>
        </div>

        <div class="product-grid">
            <?php foreach ($categories as $cat): ?>
                <a href="index.php?page=products&amp;category_id=<?= (int)$cat['id'] ?>" class="product-card" style="text-align:center;">
                    <div class="product-thumb-wrap" style="aspect-ratio: 16/11;">
                        <img src="<?= e($cat['image'] ?: 'assets/images/shoe-run-blue.svg') ?>" alt="<?= e($cat['name']) ?>">
                    </div>
                    <div class="product-body">
                        <h3 class="product-title" style="min-height:auto; margin-bottom:4px; color:var(--shd-primary);"><?= e($cat['name']) ?></h3>
                        <p style="font-size:0.85rem; color:var(--shd-muted);"><?= (int)$cat['product_count'] ?> mẫu giày sẵn kho</p>
                    </div>
                </a>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<!-- Khối Khuyến mãi chớp nhoáng (Flash Sale) -->
<section class="section-block" style="padding-top:0;">
    <div class="container">
        <div class="flash-sale-box">
            <div class="flash-header">
                <div>
                    <span class="badge badge-danger" style="margin-bottom:6px;">ƯU ĐÃI GIỜ VÀNG SHD</span>
                    <h2 style="font-size:1.6rem;">Săn giày hiệu SHD - Giảm sâu trực tiếp</h2>
                </div>
                <div class="countdown-boxes">
                    <div class="cd-item"><strong id="cdHours">05</strong><span>Giờ</span></div>
                    <div class="cd-item"><strong id="cdMinutes">42</strong><span>Phút</span></div>
                    <div class="cd-item"><strong id="cdSeconds">19</strong><span>Giây</span></div>
                </div>
            </div>

            <div class="product-grid">
                <?php foreach ($flashSaleProducts as $prod): ?>
                    <?php $disc = calculateDiscountPercent($prod['original_price'], $prod['sale_price']); ?>
                    <div class="product-card">
                        <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="product-thumb-wrap">
                            <?php if ($disc > 0): ?>
                                <span class="discount-tag">-<?= $disc ?>%</span>
                            <?php endif; ?>
                            <img src="<?= e($prod['thumbnail']) ?>" alt="<?= e($prod['name']) ?>">
                        </a>
                        <div class="product-body">
                            <span class="product-cat"><?= e($prod['category_name']) ?></span>
                            <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="product-title"><?= e($prod['name']) ?></a>
                            <div class="product-price-row">
                                <span class="price-current"><?= formatCurrency($prod['sale_price']) ?></span>
                                <?php if ($prod['original_price'] > $prod['sale_price']): ?>
                                    <span class="price-old"><?= formatCurrency($prod['original_price']) ?></span>
                                <?php endif; ?>
                            </div>
                            <div class="product-actions">
                                <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-accent btn-sm">Chọn cỡ giày</a>
                                <form method="POST" action="index.php?page=cart-add">
                                    <input type="hidden" name="product_id" value="<?= (int)$prod['id'] ?>">
                                    <button type="submit" class="btn btn-outline btn-sm" title="Thêm nhanh vào giỏ">+ Giỏ</button>
                                </form>
                            </div>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
    </div>
</section>

<!-- Khối Sản phẩm nổi bật -->
<section class="section-block section-alt">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Sản phẩm nổi bật được yêu thích nhất</h2>
                <p>Những đôi giày SHD bán chạy nhất với đầy đủ kích cỡ từ 36 đến 44</p>
            </div>
            <div style="display:flex; gap:8px;">
                <a href="index.php?page=products&amp;gender=nam" class="btn btn-outline btn-sm">Giày Nam</a>
                <a href="index.php?page=products&amp;gender=nu" class="btn btn-outline btn-sm">Giày Nữ</a>
                <a href="index.php?page=products" class="btn btn-primary btn-sm">Xem tất cả</a>
            </div>
        </div>

        <div class="product-grid">
            <?php foreach ($featuredProducts as $prod): ?>
                <?php $disc = calculateDiscountPercent($prod['original_price'], $prod['sale_price']); ?>
                <div class="product-card">
                    <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="product-thumb-wrap">
                        <?php if ($disc > 0): ?>
                            <span class="discount-tag">-<?= $disc ?>%</span>
                        <?php endif; ?>
                        <?php if ((int)$prod['is_new'] === 1): ?>
                            <span class="new-tag">Mới</span>
                        <?php endif; ?>
                        <img src="<?= e($prod['thumbnail']) ?>" alt="<?= e($prod['name']) ?>">
                    </a>
                    <div class="product-body">
                        <span class="product-cat"><?= e($prod['category_name']) ?> | Kho: <?= (int)$prod['total_stock'] ?> đôi</span>
                        <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="product-title"><?= e($prod['name']) ?></a>
                        <div class="product-price-row">
                            <span class="price-current"><?= formatCurrency($prod['sale_price']) ?></span>
                            <?php if ($prod['original_price'] > $prod['sale_price']): ?>
                                <span class="price-old"><?= formatCurrency($prod['original_price']) ?></span>
                            <?php endif; ?>
                        </div>
                        <div class="product-actions">
                            <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-primary btn-sm">Xem &amp; Chọn size</a>
                            <form method="POST" action="index.php?page=cart-add">
                                <input type="hidden" name="product_id" value="<?= (int)$prod['id'] ?>">
                                <button type="submit" class="btn btn-accent btn-sm">+ Giỏ</button>
                            </form>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<!-- Khối Mã giảm giá độc quyền -->
<?php if (!empty($activeCoupons)): ?>
<section class="section-block">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Mã ưu đãi độc quyền từ SHD Shoes</h2>
                <p>Sao chép mã bên dưới và nhập tại trang giỏ hàng để nhận ưu đãi ngay</p>
            </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:20px;">
            <?php foreach ($activeCoupons as $cp): ?>
                <div class="card-box" style="border-left: 5px solid var(--shd-accent); display:flex; flex-direction:column; justify-content:space-between;">
                    <div>
                        <span class="badge badge-danger" style="margin-bottom:8px;">MÃ: <?= e($cp['code']) ?></span>
                        <h3 style="font-size:1rem; color:var(--shd-primary); margin-bottom:6px;"><?= e($cp['title']) ?></h3>
                        <p style="font-size:0.84rem; color:var(--shd-muted);">Đơn tối thiểu: <?= formatCurrency($cp['min_order_amount']) ?> | Hạn dùng: <?= date('d/m/Y', strtotime($cp['expiry_date'])) ?></p>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</section>
<?php endif; ?>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
