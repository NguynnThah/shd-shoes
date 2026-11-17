<?php
/**
 * Quản lý danh sách danh mục dòng giày SHD (views/admin/pages/categories/list.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Quản lý danh mục dòng giày SHD</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Phân nhóm các dòng giày chạy bộ, bóng rổ, đường phố và leo núi</p>
    </div>
    <a href="admin.php?page=category-form" class="btn btn-accent">+ Thêm danh mục mới</a>
</div>

<div class="card-box">
    <div class="table-responsive">
        <table class="shd-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Ảnh đại diện</th>
                    <th>Tên danh mục</th>
                    <th>Đường dẫn (Slug)</th>
                    <th>Số mẫu giày</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($categories as $cat): ?>
                    <tr>
                        <td>#<?= (int)$cat['id'] ?></td>
                        <td><img src="<?= e($cat['image'] ?: 'assets/images/shoe-run-blue.svg') ?>" alt="<?= e($cat['name']) ?>" style="width:48px; height:48px; object-fit:contain;"></td>
                        <td><strong><?= e($cat['name']) ?></strong><div style="font-size:0.82rem; color:var(--eb-muted);"><?= e($cat['description']) ?></div></td>
                        <td><code><?= e($cat['slug']) ?></code></td>
                        <td><span class="badge badge-primary"><?= (int)$cat['product_count'] ?> mẫu</span></td>
                        <td><?= (int)$cat['status'] === 1 ? '<span class="badge badge-success">Hiển thị</span>' : '<span class="badge badge-warning">Đang ẩn</span>' ?></td>
                        <td>
                            <a href="admin.php?page=category-form&amp;id=<?= (int)$cat['id'] ?>" class="btn btn-primary btn-sm">Sửa</a>
                            <a href="admin.php?page=category-delete&amp;id=<?= (int)$cat['id'] ?>" class="btn btn-outline btn-sm" style="color:var(--eb-accent);" onclick="return confirm('Xóa danh mục này?');">Xóa</a>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
