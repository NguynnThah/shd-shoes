<?php
/**
 * Trang danh sách sản phẩm giày SHD có bộ lọc đa tiêu chí (views/client/pages/products.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
$currentSort = $_GET['sort'] ?? 'newest';
?>

<section class="section-block">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Tất cả mẫu giày thể thao &amp; thời trang SHD</h2>
                <p>Tìm thấy <strong><?= count($products) ?></strong> mẫu giày phù hợp với lựa chọn của bạn</p>
            </div>

            <form method="GET" action="index.php" style="display:flex; align-items:center; gap:10px;">
                <input type="hidden" name="page" value="products">
                <?php if (!empty($_GET['category_id'])): ?>
                    <input type="hidden" name="category_id" value="<?= (int)$_GET['category_id'] ?>">
                <?php endif; ?>
                <?php if (!empty($_GET['gender'])): ?>
                    <input type="hidden" name="gender" value="<?= e($_GET['gender']) ?>">
                <?php endif; ?>
                <?php if (!empty($_GET['size'])): ?>
                    <input type="hidden" name="size" value="<?= (int)$_GET['size'] ?>">
                <?php endif; ?>
                <label style="font-size:0.9rem; font-weight:600;">Sắp xếp:</label>
                <select name="sort" class="form-control" style="width:auto;" onchange="this.form.submit()">
                    <option value="newest" <?= $currentSort === 'newest' ? 'selected' : '' ?>>Mới nhất</option>
                    <option value="popular" <?= $currentSort === 'popular' ? 'selected' : '' ?>>Bán chạy nhất</option>
                    <option value="price_asc" <?= $currentSort === 'price_asc' ? 'selected' : '' ?>>Giá thấp đến cao</option>
                    <option value="price_desc" <?= $currentSort === 'price_desc' ? 'selected' : '' ?>>Giá cao xuống thấp</option>
                </select>
            </form>
        </div>

        <div class="catalog-layout">
            <?php require ROOT_PATH . '/views/client/layouts/sidebar.php'; ?>

            <div>
                <?php if (empty($products)): ?>
                    <div class="card-box" style="text-align:center; padding:48px 24px;">
                        <h3 style="color:var(--shd-primary); margin-bottom:10px;">Không tìm thấy đôi giày nào khớp với bộ lọc</h3>
                        <p style="color:var(--shd-muted); margin-bottom:20px;">Bạn hãy thử chọn kích cỡ khác hoặc xóa bộ lọc để xem toàn bộ bộ sưu tập SHD nhé.</p>
                        <a href="index.php?page=products" class="btn btn-accent">Xem tất cả giày SHD</a>
                    </div>
                <?php else: ?>
                    <div class="product-grid" style="grid-template-columns: repeat(3, 1fr);">
                        <?php foreach ($products as $prod): ?>
                            <?php $disc = calculateDiscountPercent($prod['original_price'], $prod['sale_price']); ?>
                            <div class="product-card">
                                <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="product-thumb-wrap">
                                    <?php if ($disc > 0): ?>
                                        <span class="discount-tag">-<?= $disc ?>%</span>
                                    <?php endif; ?>
                                    <img src="<?= e($prod['thumbnail']) ?>" alt="<?= e($prod['name']) ?>">
                                </a>
                                <div class="product-body">
                                    <span class="product-cat"><?= e($prod['category_name']) ?> | Mã: <?= e($prod['sku_code']) ?></span>
                                    <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="product-title"><?= e($prod['name']) ?></a>
                                    <div class="product-price-row">
                                        <span class="price-current"><?= formatCurrency($prod['sale_price']) ?></span>
                                        <?php if ($prod['original_price'] > $prod['sale_price']): ?>
                                            <span class="price-old"><?= formatCurrency($prod['original_price']) ?></span>
                                        <?php endif; ?>
                                    </div>
                                    <div class="product-actions">
                                        <a href="index.php?page=product-detail&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-primary btn-sm">Chọn size</a>
                                        <form method="POST" action="index.php?page=cart-add">
                                            <input type="hidden" name="product_id" value="<?= (int)$prod['id'] ?>">
                                            <button type="submit" class="btn btn-accent btn-sm">+ Giỏ</button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
