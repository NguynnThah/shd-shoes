<?php
/**
 * Trang chi tiết đôi giày SHD kèm chọn biến thể kích cỡ 35-45 & màu sắc (views/client/pages/product-detail.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
$disc = calculateDiscountPercent($product['original_price'], $product['sale_price']);
$defaultVariant = null;
foreach ($variants as $v) {
    if ((int)$v['stock_qty'] > 0) {
        $defaultVariant = $v;
        break;
    }
}
?>

<section class="section-block">
    <div class="container">
        <div style="margin-bottom:18px; font-size:0.9rem; color:var(--shd-muted);">
            <a href="index.php">Trang chủ</a> /
            <a href="index.php?page=products&amp;category_id=<?= (int)$product['category_id'] ?>"><?= e($product['category_name']) ?></a> /
            <strong style="color:var(--shd-primary);"><?= e($product['name']) ?></strong>
        </div>

        <div class="product-detail-grid">
            <!-- Cột ảnh sản phẩm -->
            <div>
                <div class="detail-gallery-main">
                    <img src="<?= e($product['thumbnail']) ?>" alt="<?= e($product['name']) ?>">
                </div>
            </div>

            <!-- Cột thông tin và chọn kích cỡ giày -->
            <div>
                <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">
                    <span class="badge badge-primary">Mã: <?= e($product['sku_code']) ?></span>
                    <span class="badge badge-success">Đánh giá: <?= number_format((float)$product['rating_avg'], 1) ?>/5 (<?= (int)$product['rating_count'] ?> lượt)</span>
                </div>

                <h1 style="font-size:1.75rem; color:var(--shd-text); margin-bottom:12px;"><?= e($product['name']) ?></h1>

                <div style="display:flex; align-items:baseline; gap:14px; margin-bottom:18px; padding:14px 18px; background:var(--shd-surface); border-radius:10px;">
                    <span style="font-size:1.75rem; font-weight:800; color:var(--shd-accent);"><?= formatCurrency($product['sale_price']) ?></span>
                    <?php if ($product['original_price'] > $product['sale_price']): ?>
                        <span style="font-size:1.05rem; color:#94A3B8; text-decoration:line-through;"><?= formatCurrency($product['original_price']) ?></span>
                        <span class="badge badge-danger">Tiết kiệm <?= $disc ?>%</span>
                    <?php endif; ?>
                </div>

                <p style="color:var(--shd-muted); margin-bottom:16px;"><?= e($product['short_desc']) ?></p>
                <p style="font-size:0.9rem; margin-bottom:16px;"><strong>Chất liệu cấu tạo:</strong> <?= e($product['material']) ?></p>

                <form method="POST" action="index.php?page=cart-add">
                    <input type="hidden" name="product_id" value="<?= (int)$product['id'] ?>">
                    <input type="hidden" name="variant_id" id="selectedVariantId" value="<?= (int)($defaultVariant['id'] ?? 0) ?>">

                    <div class="variant-selector-block">
                        <div class="variant-label">
                            <span>Chọn màu sắc &amp; kích cỡ giày SHD:</span>
                            <a href="javascript:void(0)" onclick="openShdSizeGuide()" style="color:var(--shd-secondary); text-decoration:underline;">Bảng quy đổi cỡ chân</a>
                        </div>

                        <div class="variant-options">
                            <?php foreach ($variants as $v): ?>
                                <?php
                                $isDefault = $defaultVariant && ((int)$v['id'] === (int)$defaultVariant['id']);
                                $outOfStock = ((int)$v['stock_qty'] <= 0);
                                ?>
                                <button type="button"
                                        class="variant-btn js-variant-option <?= $isDefault ? 'active' : '' ?>"
                                        data-variant-id="<?= (int)$v['id'] ?>"
                                        data-color="<?= e($v['color_name']) ?>"
                                        data-size="<?= (int)$v['size_number'] ?>"
                                        data-stock="<?= (int)$v['stock_qty'] ?>"
                                        <?= $outOfStock ? 'disabled' : '' ?>>
                                    <?= e($v['color_name']) ?> - Cỡ <?= (int)$v['size_number'] ?>
                                    <?= $outOfStock ? '(Hết)' : '' ?>
                                </button>
                            <?php endforeach; ?>
                        </div>

                        <p id="selectedVariantStock" style="font-size:0.88rem; color:var(--shd-primary); font-weight:600; margin-top:10px;">
                            <?php if ($defaultVariant): ?>
                                Đã chọn: Màu <?= e($defaultVariant['color_name']) ?> - Cỡ <?= (int)$defaultVariant['size_number'] ?> (Còn <?= (int)$defaultVariant['stock_qty'] ?> đôi tại kho)
                            <?php else: ?>
                                Tạm hết hàng toàn bộ các cỡ của mẫu này.
                            <?php endif; ?>
                        </p>
                    </div>

                    <div style="display:flex; align-items:center; gap:14px; margin-bottom:22px;">
                        <label style="font-weight:700;">Số lượng:</label>
                        <input type="number" name="quantity" value="1" min="1" max="10" class="form-control" style="width:90px;">
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
                        <button type="submit" name="buy_now" value="0" class="btn btn-outline" <?= !$defaultVariant ? 'disabled' : '' ?>>
                            Thêm vào giỏ hàng
                        </button>
                        <button type="submit" name="buy_now" value="1" class="btn btn-accent" <?= !$defaultVariant ? 'disabled' : '' ?>>
                            Mua ngay đôi này
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Mô tả chi tiết sản phẩm -->
        <div class="card-box" style="margin-top:32px;">
            <h2 style="color:var(--shd-primary); font-size:1.3rem; margin-bottom:14px;">Chi tiết công nghệ &amp; thiết kế giày SHD</h2>
            <p style="color:var(--shd-text); line-height:1.8;"><?= nl2br(e($product['description'])) ?></p>
        </div>

        <!-- Sản phẩm liên quan cùng dòng -->
        <?php if (!empty($relatedProducts)): ?>
        <div style="margin-top:44px;">
            <div class="section-header">
                <div class="section-title-wrap">
                    <h2>Các mẫu giày SHD cùng dòng</h2>
                </div>
            </div>
            <div class="product-grid">
                <?php foreach ($relatedProducts as $rel): ?>
                    <div class="product-card">
                        <a href="index.php?page=product-detail&amp;id=<?= (int)$rel['id'] ?>" class="product-thumb-wrap">
                            <img src="<?= e($rel['thumbnail']) ?>" alt="<?= e($rel['name']) ?>">
                        </a>
                        <div class="product-body">
                            <span class="product-cat"><?= e($rel['category_name']) ?></span>
                            <a href="index.php?page=product-detail&amp;id=<?= (int)$rel['id'] ?>" class="product-title"><?= e($rel['name']) ?></a>
                            <div class="product-price-row">
                                <span class="price-current"><?= formatCurrency($rel['sale_price']) ?></span>
                            </div>
                            <a href="index.php?page=product-detail&amp;id=<?= (int)$rel['id'] ?>" class="btn btn-primary btn-sm btn-block">Xem chi tiết</a>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>
        <?php endif; ?>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
