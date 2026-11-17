<?php
/**
 * Biểu mẫu thêm mẫu giày mới kèm ma trận kích cỡ 36-44 và màu sắc (views/admin/pages/products/add.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Thêm mẫu giày SHD mới</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Thiết lập thông tin chung và số lượng tồn kho cho từng kích cỡ giày</p>
    </div>
    <a href="admin.php?page=products" class="btn btn-outline btn-sm">Quay lại danh sách</a>
</div>

<form method="POST" action="admin.php?page=product-add" enctype="multipart/form-data">
    <div class="dashboard-row" style="grid-template-columns: 1.4fr 1fr;">
        <div class="card-box">
            <h3 style="color:var(--eb-primary); margin-bottom:16px;">Thông tin cơ bản của đôi giày</h3>

            <div style="display:grid; grid-template-columns: 2fr 1fr; gap:14px;">
                <div class="form-group">
                    <label>Tên mẫu giày SHD (*)</label>
                    <input type="text" name="name" class="form-control" placeholder="VD: Giày chạy bộ SHD Mountain Pro V3" required>
                </div>
                <div class="form-group">
                    <label>Mã dòng giày (SKU) (*)</label>
                    <input type="text" name="sku_code" class="form-control" value="SHD-NEW-<?= rand(10, 99) ?>" required>
                </div>
            </div>

            <div class="form-group">
                <label>Mô tả ngắn gọn</label>
                <input type="text" name="short_desc" class="form-control" placeholder="Điểm nổi bật của đôi giày trong 1-2 câu...">
            </div>

            <div class="form-group">
                <label>Chất liệu cấu tạo</label>
                <input type="text" name="material" class="form-control" value="Vải dệt thoáng khí kết hợp đế cao su đàn hồi SHD-Boost">
            </div>

            <div class="form-group">
                <label>Bài viết mô tả chi tiết</label>
                <textarea name="description" rows="4" class="form-control" placeholder="Mô tả công nghệ đế giày, độ êm và hướng dẫn bảo quản..."></textarea>
            </div>

            <!-- Ma trận nhập biến thể kích cỡ giày 36-44 -->
            <div style="display:flex; justify-content:space-between; align-items:center; margin:24px 0 12px;">
                <h3 style="color:var(--eb-primary);">Danh sách biến thể Màu sắc &amp; Kích cỡ (Size 36 - 44)</h3>
                <button type="button" id="btnAddVariantRow" class="btn btn-outline btn-sm">+ Thêm cỡ giày</button>
            </div>

            <div id="variantMatrixContainer">
                <?php foreach ([39, 40, 41, 42] as $defaultSize): ?>
                    <div class="variant-matrix-row">
                        <input type="text" name="variant_color_name[]" class="form-control" value="Xanh chàm SHD" required>
                        <input type="color" name="variant_color_hex[]" class="form-control" value="#2E3092" style="height:42px; padding:4px;">
                        <select name="variant_size[]" class="form-control">
                            <?php for ($sz = 36; $sz <= 44; $sz++): ?>
                                <option value="<?= $sz ?>" <?= $sz === $defaultSize ? 'selected' : '' ?>>Cỡ <?= $sz ?></option>
                            <?php endfor; ?>
                        </select>
                        <input type="number" name="variant_stock[]" class="form-control" value="15" min="0" required>
                        <button type="button" class="btn btn-sm btn-accent js-remove-variant">Xóa</button>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>

        <div class="card-box">
            <h3 style="color:var(--eb-primary); margin-bottom:16px;">Giá bán, Danh mục &amp; Hình ảnh</h3>

            <div class="form-group">
                <label>Thuộc danh mục dòng giày (*)</label>
                <select name="category_id" class="form-control" required>
                    <?php foreach ($categories as $cat): ?>
                        <option value="<?= (int)$cat['id'] ?>"><?= e($cat['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>

            <div class="form-group">
                <label>Giới tính phù hợp</label>
                <select name="gender" class="form-control">
                    <option value="unisex">Cả Nam &amp; Nữ (Unisex)</option>
                    <option value="nam">Giày thể thao Nam</option>
                    <option value="nu">Giày thể thao Nữ</option>
                </select>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="form-group">
                    <label>Giá niêm yết gốc (VNĐ)</label>
                    <input type="number" name="original_price" class="form-control" value="1690000" required>
                </div>
                <div class="form-group">
                    <label>Giá bán khuyến mãi (VNĐ)</label>
                    <input type="number" name="sale_price" class="form-control" value="1290000" required>
                </div>
            </div>

            <div class="form-group">
                <label>Chọn ảnh mẫu có sẵn của SHD</label>
                <select name="thumbnail" class="form-control">
                    <option value="assets/images/shoe-run-blue.svg">Giày chạy bộ Xanh chàm SHD</option>
                    <option value="assets/images/shoe-street-red.svg">Giày đường phố Đỏ thể thao SHD</option>
                    <option value="assets/images/shoe-court-indigo.svg">Giày bóng rổ Xanh Coban</option>
                    <option value="assets/images/shoe-trail-mountain.svg">Giày leo núi SHD Trail</option>
                    <option value="assets/images/shoe-aero-white.svg">Giày nữ Trắng xanh SHD</option>
                    <option value="assets/images/shoe-classic-white.svg">Giày thời trang Trắng cổ điển</option>
                </select>
            </div>

            <div class="form-group">
                <label>Hoặc tải ảnh mới từ máy tính</label>
                <input type="file" name="thumbnail_file" class="form-control" accept="image/*">
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; margin:16px 0;">
                <label><input type="checkbox" name="is_featured" value="1" checked> Hiển thị ở mục Sản phẩm nổi bật</label>
                <label><input type="checkbox" name="is_flash_sale" value="1"> Đưa vào khung Giờ vàng Flash Sale</label>
            </div>

            <div class="form-group">
                <label>Trạng thái kinh doanh</label>
                <select name="status" class="form-control">
                    <option value="1">Đang mở bán</option>
                    <option value="0">Tạm ẩn</option>
                </select>
            </div>

            <button type="submit" class="btn btn-accent btn-block">Lưu mẫu giày mới vào SQL</button>
        </div>
    </div>
</form>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
