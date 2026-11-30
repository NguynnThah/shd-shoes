<?php
/**
 * Danh sách sản phẩm giày trên SHD Admin: hỗ trợ cả Xem bảng và Xem lưới thẻ (views/admin/pages/products/list.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Quản lý sản phẩm giày SHD (<?= count($products) ?> mẫu)</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Quản lý giá bán, trạng thái hiển thị và tổng tồn kho các cỡ giày từ 36 đến 44</p>
    </div>

    <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button type="button" id="btnViewTable" class="btn btn-primary btn-sm">Xem dạng bảng</button>
        <button type="button" id="btnViewGrid" class="btn btn-outline btn-sm">Xem dạng lưới SHD Admin</button>
        <a href="admin.php?page=product-add" class="btn btn-accent btn-sm">+ Thêm mẫu giày mới</a>
    </div>
</div>

<!-- Chế độ 1: Xem dạng bảng chi tiết (Product List) -->
<div class="card-box" id="productTableView">
    <div class="table-responsive">
        <table class="shd-table">
            <thead>
                <tr>
                    <th>Ảnh</th>
                    <th>Mã SKU &amp; Tên giày</th>
                    <th>Danh mục</th>
                    <th>Giá bán / Giá gốc</th>
                    <th>Biến thể cỡ</th>
                    <th>Tổng tồn kho</th>
                    <th>Đã bán</th>
                    <th>Hành động</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($products as $prod): ?>
                    <tr>
                        <td>
                            <img src="<?= e($prod['thumbnail']) ?>" alt="<?= e($prod['name']) ?>" style="width:54px; height:54px; object-fit:contain; background:var(--eb-bg); border-radius:8px; padding:4px;">
                        </td>
                        <td>
                            <span class="badge badge-primary"><?= e($prod['sku_code']) ?></span>
                            <div style="font-weight:700; margin-top:4px;"><?= e($prod['name']) ?></div>
                        </td>
                        <td><?= e($prod['category_name']) ?></td>
                        <td>
                            <strong style="color:var(--eb-accent);"><?= formatCurrency($prod['sale_price']) ?></strong>
                            <div style="font-size:0.8rem; color:#94A3B8; text-decoration:line-through;"><?= formatCurrency($prod['original_price']) ?></div>
                        </td>
                        <td><?= (int)$prod['variant_count'] ?> cỡ/màu</td>
                        <td>
                            <span class="badge <?= (int)$prod['total_stock'] > 10 ? 'badge-success' : 'badge-warning' ?>">
                                <?= (int)$prod['total_stock'] ?> đôi
                            </span>
                        </td>
                        <td><?= (int)$prod['total_sold'] ?> đôi</td>
                        <td>
                            <div style="display:flex; gap:6px;">
                                <a href="admin.php?page=product-edit&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-primary btn-sm">Sửa</a>
                                <a href="admin.php?page=product-delete&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-outline btn-sm" style="color:var(--eb-accent); border-color:var(--eb-accent);" onclick="return confirm('Bạn có chắc chắn muốn xóa mẫu giày này không?');">Xóa</a>
                            </div>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Chế độ 2: Xem dạng lưới thẻ trực quan (Product Grid chuẩn SHD Admin) -->
<div class="admin-product-grid" id="productGridView" style="display:none;">
    <?php foreach ($products as $prod): ?>
        <div class="product-card">
            <div class="product-thumb-wrap">
                <span class="new-tag"><?= e($prod['sku_code']) ?></span>
                <img src="<?= e($prod['thumbnail']) ?>" alt="<?= e($prod['name']) ?>">
            </div>
            <div class="product-body">
                <span class="product-cat"><?= e($prod['category_name']) ?></span>
                <h3 class="product-title"><?= e($prod['name']) ?></h3>
                <div class="product-price-row">
                    <span class="price-current"><?= formatCurrency($prod['sale_price']) ?></span>
                    <span class="price-old"><?= formatCurrency($prod['original_price']) ?></span>
                </div>
                <p style="font-size:0.84rem; color:var(--eb-muted); margin-bottom:12px;">
                    Tồn kho: <strong><?= (int)$prod['total_stock'] ?> đôi</strong> (<?= (int)$prod['variant_count'] ?> cỡ)
                </p>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                    <a href="admin.php?page=product-edit&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-primary btn-sm">Chỉnh sửa</a>
                    <a href="admin.php?page=product-delete&amp;id=<?= (int)$prod['id'] ?>" class="btn btn-outline btn-sm" onclick="return confirm('Xóa mẫu giày này?');">Xóa</a>
                </div>
            </div>
        </div>
    <?php endforeach; ?>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
