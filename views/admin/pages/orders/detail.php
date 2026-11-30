<?php
/**
 * Trang xem chi tiết đơn hàng và duyệt trạng thái đơn (views/admin/pages/orders/detail.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
$st = getOrderStatusInfo($order['order_status']);
?>

<div class="admin-page-header">
    <div>
        <h1>Chi tiết đơn hàng: <?= e($order['order_code']) ?></h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Ngày tạo: <?= date('d/m/Y H:i', strtotime($order['created_at'])) ?></p>
    </div>
    <div style="display:flex; gap:10px;">
        <a href="admin.php?page=order-invoice&amp;id=<?= (int)$order['id'] ?>" class="btn btn-accent btn-sm">Xuất hóa đơn SHD Admin</a>
        <a href="admin.php?page=orders" class="btn btn-outline btn-sm">Quay lại danh sách</a>
    </div>
</div>

<div class="dashboard-row" style="grid-template-columns: 1.5fr 1fr;">
    <div class="card-box">
        <h3 style="color:var(--eb-primary); margin-bottom:16px;">Danh sách đôi giày trong đơn hàng</h3>
        <div class="table-responsive">
            <table class="shd-table">
                <thead>
                    <tr>
                        <th>Sản phẩm giày</th>
                        <th>Màu &amp; Kích cỡ</th>
                        <th>Đơn giá</th>
                        <th>SL</th>
                        <th>Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($order['items'] as $item): ?>
                        <tr>
                            <td>
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <img src="<?= e($item['product_thumbnail']) ?>" alt="<?= e($item['product_name']) ?>" style="width:48px; height:48px; object-fit:contain; background:var(--eb-bg); border-radius:6px;">
                                    <strong><?= e($item['product_name']) ?></strong>
                                </div>
                            </td>
                            <td><span class="badge badge-primary"><?= e($item['color_name']) ?> - Cỡ <?= (int)$item['size_number'] ?></span></td>
                            <td><?= formatCurrency($item['unit_price']) ?></td>
                            <td><?= (int)$item['quantity'] ?></td>
                            <td style="font-weight:700; color:var(--eb-accent);"><?= formatCurrency($item['line_total']) ?></td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>

        <div style="margin-top:20px; text-align:right; line-height:1.9;">
            <div>Tạm tính: <strong><?= formatCurrency($order['subtotal_amount']) ?></strong></div>
            <div>Phí vận chuyển: <strong><?= formatCurrency($order['shipping_fee']) ?></strong></div>
            <div>Giảm giá <?= $order['coupon_code'] ? '(' . e($order['coupon_code']) . ')' : '' ?>: <strong>-<?= formatCurrency($order['discount_amount']) ?></strong></div>
            <div style="font-size:1.2rem; font-weight:800; color:var(--eb-accent);">Tổng thanh toán: <?= formatCurrency($order['total_amount']) ?></div>
        </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:20px;">
        <div class="card-box">
            <h3 style="color:var(--eb-primary); margin-bottom:14px;">Thông tin khách nhận giày</h3>
            <p style="margin-bottom:8px;"><strong>Họ tên:</strong> <?= e($order['customer_name']) ?></p>
            <p style="margin-bottom:8px;"><strong>Điện thoại:</strong> <?= e($order['customer_phone']) ?></p>
            <p style="margin-bottom:8px;"><strong>Email:</strong> <?= e($order['customer_email'] ?: 'Không có') ?></p>
            <p style="margin-bottom:8px;"><strong>Địa chỉ giao:</strong> <?= e($order['shipping_address']) ?></p>
            <p><strong>Ghi chú:</strong> <?= e($order['order_note'] ?: 'Không có ghi chú') ?></p>
        </div>

        <div class="card-box">
            <h3 style="color:var(--eb-primary); margin-bottom:14px;">Cập nhật &amp; Duyệt trạng thái đơn</h3>
            <form method="POST" action="admin.php?page=order-detail&amp;id=<?= (int)$order['id'] ?>">
                <div class="form-group">
                    <label>Trạng thái vận chuyển đơn hàng</label>
                    <select name="order_status" class="form-control">
                        <option value="pending" <?= $order['order_status'] === 'pending' ? 'selected' : '' ?>>Chờ xác nhận</option>
                        <option value="confirmed" <?= $order['order_status'] === 'confirmed' ? 'selected' : '' ?>>Đã xác nhận &amp; Đóng gói</option>
                        <option value="shipping" <?= $order['order_status'] === 'shipping' ? 'selected' : '' ?>>Đang giao hàng</option>
                        <option value="completed" <?= $order['order_status'] === 'completed' ? 'selected' : '' ?>>Giao thành công</option>
                        <option value="cancelled" <?= $order['order_status'] === 'cancelled' ? 'selected' : '' ?>>Hủy đơn hàng</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Trạng thái thanh toán</label>
                    <select name="payment_status" class="form-control">
                        <option value="unpaid" <?= $order['payment_status'] === 'unpaid' ? 'selected' : '' ?>>Chưa thanh toán</option>
                        <option value="paid" <?= $order['payment_status'] === 'paid' ? 'selected' : '' ?>>Đã thu đủ tiền</option>
                    </select>
                </div>

                <button type="submit" class="btn btn-accent btn-block">Lưu trạng thái đơn hàng</button>
            </form>
        </div>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
