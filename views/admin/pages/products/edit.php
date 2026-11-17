<?php
/**
 * Biểu mẫu chỉnh sửa thông tin mẫu giày và cập nhật tồn kho kích cỡ (views/admin/pages/products/edit.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Chỉnh sửa sản phẩm: <?= e($product['name']) ?></h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Cập nhật giá bán, thông tin mô tả và số lượng tồn kho của từng cỡ giày</p>
    </div>
    <a href="admin.php?page=products" class="btn btn-outline btn-sm">Quay lại danh sách</a>
</div>

<form method="POST" action="admin.php?page=product-edit&amp;id=<?= (int)$product['id'] ?>" enctype="multipart/form-data">
    <div class="dashboard-row" style="grid-template-columns: 1.4fr 1fr;">
        <div class="card-box">
            <h3 style="color:var(--eb-primary); margin-bottom:16px;">Thông tin chi tiết mẫu giày</h3>

            <div style="display:grid; grid-template-columns: 2fr 1fr; gap:14px;">
                <div class="form-group">
                    <label>Tên mẫu giày SHD (*)</label>
                    <input type="text" name="name" class="form-control" value="<?= e($product['name']) ?>" required>
                </div>
                <div class="form-group">
                    <label>Mã SKU (*)</label>
                    <input type="text" name="sku_code" class="form-control" value="<?= e($product['sku_code']) ?>" required>
                </div>
            </div>

            <div class="form-group">
                <label>Mô tả ngắn gọn</label>
                <input type="text" name="short_desc" class="form-control" value="<?= e($product['short_desc']) ?>">
            </div>

            <div class="form-group">
                <label>Chất liệu cấu tạo</label>
                <input type="text" name="material" class="form-control" value="<?= e($product['material']) ?>">
            </div>

            <div class="form-group">
                <label>Mô tả chi tiết</label>
                <textarea name="description" rows="4" class="form-control"><?= e($product['description']) ?></textarea>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center; margin:24px 0 12px;">
                <h3 style="color:var(--eb-primary);">Biến thể Màu sắc &amp; Tồn kho theo kích cỡ</h3>
                <button type="button" id="btnAddVariantRow" class="btn btn-outline btn-sm">+ Thêm cỡ giày</button>
            </div>

            <div id="variantMatrixContainer">
                <?php foreach ($variants as $v): ?>
                    <div class="variant-matrix-row">
                        <input type="text" name="variant_color_name[]" class="form-control" value="<?= e($v['color_name']) ?>" required>
                        <input type="color" name="variant_color_hex[]" class="form-control" value="<?= e($v['color_hex']) ?>" style="height:42px; padding:4px;">
                        <select name="variant_size[]" class="form-control">
                            <?php for ($sz = 36; $sz <= 44; $sz++): ?>
                                <option value="<?= $sz ?>" <?= (int)$v['size_number'] === $sz ? 'selected' : '' ?>>Cỡ <?= $sz ?></option>
                            <?php endfor; ?>
                        </select>
                        <input type="number" name="variant_stock[]" class="form-control" value="<?= (int)$v['stock_qty'] ?>" min="0" required>
                        <button type="button" class="btn btn-sm btn-accent js-remove-variant">Xóa</button>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>

        <div class="card-box">
            <h3 style="color:var(--eb-primary); margin-bottom:16px;">Thiết lập giá bán &amp; Hiển thị</h3>

            <div class="form-group">
                <label>Danh mục dòng giày</label>
                <select name="category_id" class="form-control">
                    <?php foreach ($categories as $cat): ?>
                        <option value="<?= (int)$cat['id'] ?>" <?= (int)$product['category_id'] === (int)$cat['id'] ? 'selected' : '' ?>>
                            <?= e($cat['name']) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>

            <div class="form-group">
                <label>Giới tính</label>
                <select name="gender" class="form-control">
                    <option value="unisex" <?= $product['gender'] === 'unisex' ? 'selected' : '' ?>>Unisex (Nam &amp; Nữ)</option>
                    <option value="nam" <?= $product['gender'] === 'nam' ? 'selected' : '' ?>>Giày Nam</option>
                    <option value="nu" <?= $product['gender'] === 'nu' ? 'selected' : '' ?>>Giày Nữ</option>
                </select>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="form-group">
                    <label>Giá gốc (VNĐ)</label>
                    <input type="number" name="original_price" class="form-control" value="<?= (float)$product['original_price'] ?>" required>
                </div>
                <div class="form-group">
                    <label>Giá khuyến mãi (VNĐ)</label>
                    <input type="number" name="sale_price" class="form-control" value="<?= (float)$product['sale_price'] ?>" required>
                </div>
            </div>

            <div class="form-group">
                <label>Đường dẫn ảnh hiện tại</label>
                <input type="text" name="thumbnail" class="form-control" value="<?= e($product['thumbnail']) ?>">
            </div>

            <div class="form-group">
                <label>Hoặc tải ảnh mới thay thế</label>
                <input type="file" name="thumbnail_file" class="form-control" accept="image/*">
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; margin:16px 0;">
                <label><input type="checkbox" name="is_featured" value="1" <?= (int)$product['is_featured'] === 1 ? 'checked' : '' ?>> Sản phẩm nổi bật</label>
                <label><input type="checkbox" name="is_flash_sale" value="1" <?= (int)$product['is_flash_sale'] === 1 ? 'checked' : '' ?>> Khuyến mãi Flash Sale</label>
            </div>

            <div class="form-group">
                <label>Trạng thái hiển thị</label>
                <select name="status" class="form-control">
                    <option value="1" <?= (int)$product['status'] === 1 ? 'selected' : '' ?>>Đang mở bán</option>
                    <option value="0" <?= (int)$product['status'] === 0 ? 'selected' : '' ?>>Tạm ẩn</option>
                </select>
            </div>

            <button type="submit" class="btn btn-accent btn-block">Cập nhật thay đổi</button>
        </div>
    </div>
</form>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
