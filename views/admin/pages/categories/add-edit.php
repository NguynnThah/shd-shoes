<?php
/**
 * Biểu mẫu thêm hoặc chỉnh sửa danh mục dòng giày SHD (views/admin/pages/categories/add-edit.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1><?= !empty($category) ? 'Chỉnh sửa danh mục: ' . e($category['name']) : 'Thêm danh mục dòng giày mới' ?></h1>
    </div>
    <a href="admin.php?page=categories" class="btn btn-outline btn-sm">Quay lại danh sách</a>
</div>

<div class="card-box" style="max-width:640px;">
    <form method="POST" action="admin.php?page=category-form">
        <?php if (!empty($category)): ?>
            <input type="hidden" name="id" value="<?= (int)$category['id'] ?>">
        <?php endif; ?>

        <div class="form-group">
            <label>Tên danh mục dòng giày (*)</label>
            <input type="text" name="name" class="form-control" value="<?= e($category['name'] ?? '') ?>" placeholder="VD: Giày chạy bộ SHD Run" required>
        </div>

        <div class="form-group">
            <label>Mô tả danh mục</label>
            <textarea name="description" rows="3" class="form-control"><?= e($category['description'] ?? '') ?></textarea>
        </div>

        <div class="form-group">
            <label>Ảnh đại diện danh mục</label>
            <select name="image" class="form-control">
                <option value="assets/images/shoe-run-blue.svg">Giày chạy bộ SHD Run</option>
                <option value="assets/images/shoe-street-red.svg">Giày thể thao đường phố</option>
                <option value="assets/images/shoe-court-indigo.svg">Giày bóng rổ SHD Court</option>
                <option value="assets/images/shoe-trail-mountain.svg">Giày leo núi SHD Trail</option>
            </select>
        </div>

        <div class="form-group">
            <label>Trạng thái hiển thị</label>
            <select name="status" class="form-control">
                <option value="1" <?= ((int)($category['status'] ?? 1) === 1) ? 'selected' : '' ?>>Hiển thị trên cửa hàng</option>
                <option value="0" <?= ((int)($category['status'] ?? 1) === 0) ? 'selected' : '' ?>>Tạm ẩn</option>
            </select>
        </div>

        <button type="submit" class="btn btn-accent">Lưu danh mục</button>
    </form>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
