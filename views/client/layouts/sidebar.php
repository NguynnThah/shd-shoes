<?php
/**
 * Cột bộ lọc sản phẩm bên trái trang danh mục giày (views/client/layouts/sidebar.php)
 * Cho phép lọc theo danh mục, giới tính, kích cỡ (36-44) và khoảng giá
 */
$currentCat = (int)($_GET['category_id'] ?? 0);
$currentGender = $_GET['gender'] ?? '';
$currentSize = (int)($_GET['size'] ?? 0);
$currentMaxPrice = (float)($_GET['max_price'] ?? 0);
?>
<aside class="filter-sidebar">
    <form method="GET" action="index.php">
        <input type="hidden" name="page" value="products">
        <?php if (!empty($_GET['keyword'])): ?>
            <input type="hidden" name="keyword" value="<?= e($_GET['keyword']) ?>">
        <?php endif; ?>

        <div class="filter-group">
            <h3>Danh mục dòng giày</h3>
            <div style="display:flex; flex-direction:column; gap:8px; font-size:0.92rem;">
                <label style="cursor:pointer;">
                    <input type="radio" name="category_id" value="0" <?= $currentCat === 0 ? 'checked' : '' ?> onchange="this.form.submit()">
                    Tất cả dòng giày SHD
                </label>
                <?php foreach ($categories as $cat): ?>
                    <label style="cursor:pointer;">
                        <input type="radio" name="category_id" value="<?= (int)$cat['id'] ?>" <?= $currentCat === (int)$cat['id'] ? 'checked' : '' ?> onchange="this.form.submit()">
                        <?= e($cat['name']) ?> (<?= (int)$cat['product_count'] ?>)
                    </label>
                <?php endforeach; ?>
            </div>
        </div>

        <div class="filter-group">
            <h3>Phân loại giới tính</h3>
            <div style="display:flex; flex-direction:column; gap:8px; font-size:0.92rem;">
                <label style="cursor:pointer;">
                    <input type="radio" name="gender" value="" <?= $currentGender === '' ? 'checked' : '' ?> onchange="this.form.submit()">
                    Tất cả (Nam &amp; Nữ)
                </label>
                <label style="cursor:pointer;">
                    <input type="radio" name="gender" value="nam" <?= $currentGender === 'nam' ? 'checked' : '' ?> onchange="this.form.submit()">
                    Giày thể thao Nam
                </label>
                <label style="cursor:pointer;">
                    <input type="radio" name="gender" value="nu" <?= $currentGender === 'nu' ? 'checked' : '' ?> onchange="this.form.submit()">
                    Giày thể thao Nữ
                </label>
            </div>
        </div>

        <div class="filter-group">
            <h3>Kích cỡ chân đang còn hàng</h3>
            <div class="size-filter-grid">
                <?php for ($sz = 36; $sz <= 44; $sz++): ?>
                    <a href="index.php?page=products&amp;category_id=<?= $currentCat ?>&amp;gender=<?= urlencode($currentGender) ?>&amp;size=<?= $currentSize === $sz ? 0 : $sz ?>"
                       class="size-pill <?= $currentSize === $sz ? 'active' : '' ?>">
                        <?= $sz ?>
                    </a>
                <?php endfor; ?>
            </div>
            <?php if ($currentSize > 0): ?>
                <input type="hidden" name="size" value="<?= $currentSize ?>">
            <?php endif; ?>
        </div>

        <div class="filter-group">
            <h3>Mức giá tối đa</h3>
            <select name="max_price" class="form-control" onchange="this.form.submit()">
                <option value="0" <?= $currentMaxPrice == 0 ? 'selected' : '' ?>>Mọi mức giá</option>
                <option value="1200000" <?= $currentMaxPrice == 1200000 ? 'selected' : '' ?>>Dưới 1.200.000₫</option>
                <option value="1500000" <?= $currentMaxPrice == 1500000 ? 'selected' : '' ?>>Dưới 1.500.000₫</option>
                <option value="2000000" <?= $currentMaxPrice == 2000000 ? 'selected' : '' ?>>Dưới 2.000.000₫</option>
                <option value="3000000" <?= $currentMaxPrice == 3000000 ? 'selected' : '' ?>>Dưới 3.000.000₫</option>
            </select>
        </div>

        <a href="index.php?page=products" class="btn btn-outline btn-block btn-sm">Xóa toàn bộ bộ lọc</a>
    </form>
</aside>
