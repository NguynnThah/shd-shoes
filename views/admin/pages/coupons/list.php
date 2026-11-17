<?php
/**
 * Quản lý mã giảm giá khuyến mãi trên SHD Admin (views/admin/pages/coupons/list.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Quản lý chương trình khuyến mãi &amp; Mã giảm giá</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Tạo mã giảm giá theo phần trăm hoặc số tiền cố định cho khách mua giày SHD</p>
    </div>
</div>

<div class="dashboard-row" style="grid-template-columns: 1fr 1.6fr;">
    <div class="card-box">
        <h3 style="color:var(--eb-primary); margin-bottom:16px;">Tạo mã giảm giá mới</h3>
        <form method="POST" action="admin.php?page=coupons">
            <div class="form-group">
                <label>Mã khuyến mãi (Viết liền in hoa) (*)</label>
                <input type="text" name="code" class="form-control" placeholder="VD: SHDSALE150" required>
            </div>
            <div class="form-group">
                <label>Tên chương trình ưu đãi (*)</label>
                <input type="text" name="title" class="form-control" placeholder="Giảm 150.000₫ cho đơn từ 1.200.000₫" required>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="form-group">
                    <label>Loại giảm</label>
                    <select name="discount_type" class="form-control">
                        <option value="fixed">Số tiền cố định (VNĐ)</option>
                        <option value="percent">Theo phần trăm (%)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Giá trị giảm (*)</label>
                    <input type="number" name="discount_value" class="form-control" value="100000" required>
                </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="form-group">
                    <label>Đơn tối thiểu (VNĐ)</label>
                    <input type="number" name="min_order_amount" class="form-control" value="800000">
                </div>
                <div class="form-group">
                    <label>Hạn sử dụng</label>
                    <input type="date" name="expiry_date" class="form-control" value="<?= date('Y-m-d', strtotime('+90 days')) ?>" required>
                </div>
            </div>
            <button type="submit" class="btn btn-accent btn-block">Phát hành mã giảm giá</button>
        </form>
    </div>

    <div class="card-box">
        <h3 style="color:var(--eb-primary); margin-bottom:16px;">Danh sách mã giảm giá đang có</h3>
        <div class="table-responsive">
            <table class="shd-table">
                <thead>
                    <tr>
                        <th>Mã Code</th>
                        <th>Mức giảm</th>
                        <th>Đơn tối thiểu</th>
                        <th>Đã dùng</th>
                        <th>Hạn dùng</th>
                        <th>Xóa</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($coupons as $cp): ?>
                        <tr>
                            <td><span class="badge badge-danger"><?= e($cp['code']) ?></span><div style="font-size:0.8rem; margin-top:4px;"><?= e($cp['title']) ?></div></td>
                            <td style="font-weight:700; color:var(--eb-primary);">
                                <?= $cp['discount_type'] === 'percent' ? (int)$cp['discount_value'] . '%' : formatCurrency($cp['discount_value']) ?>
                            </td>
                            <td><?= formatCurrency($cp['min_order_amount']) ?></td>
                            <td><?= (int)$cp['used_count'] ?> / <?= (int)$cp['usage_limit'] ?></td>
                            <td><?= date('d/m/Y', strtotime($cp['expiry_date'])) ?></td>
                            <td>
                                <a href="admin.php?page=coupon-delete&amp;id=<?= (int)$cp['id'] ?>" class="btn btn-outline btn-sm" style="color:var(--eb-accent);" onclick="return confirm('Xóa mã giảm giá này?');">Xóa</a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
