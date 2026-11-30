<?php
/**
 * Mẫu hóa đơn kiêm phiếu xuất kho chuẩn SHD Admin mang thương hiệu SHD (views/admin/pages/orders/invoice.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header no-print">
    <div>
        <h1>Phiếu xuất kho &amp; Hóa đơn bán giày SHD</h1>
    </div>
    <div style="display:flex; gap:10px;">
        <button type="button" class="btn btn-accent" onclick="window.print()">In hóa đơn ngay</button>
        <a href="admin.php?page=order-detail&amp;id=<?= (int)$order['id'] ?>" class="btn btn-outline">Quay lại đơn hàng</a>
    </div>
</div>

<div class="invoice-box">
    <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid var(--eb-primary); padding-bottom:20px; margin-bottom:24px;">
        <div>
            <img src="assets/brand/shd-logo.png" alt="Logo SHD" style="height:52px; margin-bottom:8px;">
            <h2 style="color:var(--eb-primary); font-size:1.25rem;">THƯƠNG HIỆU GIÀY THỂ THAO SHD SHOES</h2>
            <p style="font-size:0.88rem; color:var(--eb-muted);">Địa chỉ: <?= e(STORE_ADDRESS) ?></p>
            <p style="font-size:0.88rem; color:var(--eb-muted);">Hotline: <?= e(STORE_HOTLINE) ?> | Email: <?= e(STORE_EMAIL) ?></p>
        </div>
        <div style="text-align:right;">
            <h1 style="color:var(--eb-accent); font-size:1.6rem;">HÓA ĐƠN BÁN HÀNG</h1>
            <p><strong>Mã đơn:</strong> <?= e($order['order_code']) ?></p>
            <p><strong>Ngày lập:</strong> <?= date('d/m/Y H:i', strtotime($order['created_at'])) ?></p>
        </div>
    </div>

    <div style="margin-bottom:24px; background:var(--eb-bg); padding:16px; border-radius:10px;">
        <p><strong>Khách hàng nhận giày:</strong> <?= e($order['customer_name']) ?> - <strong>SĐT:</strong> <?= e($order['customer_phone']) ?></p>
        <p><strong>Địa chỉ giao hàng:</strong> <?= e($order['shipping_address']) ?></p>
        <p><strong>Hình thức thanh toán:</strong> <?= $order['payment_method'] === 'cod' ? 'Thanh toán tiền mặt khi nhận giày (COD)' : 'Chuyển khoản ngân hàng' ?></p>
    </div>

    <table class="shd-table" style="margin-bottom:24px;">
        <thead>
            <tr>
                <th>STT</th>
                <th>Tên mẫu giày SHD</th>
                <th>Màu sắc &amp; Kích cỡ</th>
                <th>Đơn giá</th>
                <th>Số lượng</th>
                <th>Thành tiền</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($order['items'] as $idx => $it): ?>
                <tr>
                    <td><?= $idx + 1 ?></td>
                    <td><strong><?= e($it['product_name']) ?></strong></td>
                    <td><?= e($it['color_name']) ?> - Cỡ <?= (int)$it['size_number'] ?></td>
                    <td><?= formatCurrency($it['unit_price']) ?></td>
                    <td><?= (int)$it['quantity'] ?> đôi</td>
                    <td style="font-weight:700;"><?= formatCurrency($it['line_total']) ?></td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>

    <div style="display:flex; justify-content:space-between; align-items:flex-end;">
        <div style="font-size:0.88rem; color:var(--eb-muted); max-width:420px;">
            <strong>Chính sách bảo hành SHD:</strong> Hỗ trợ đổi kích cỡ trong 30 ngày kể từ ngày nhận hàng và bảo hành keo chỉ trọn đời sản phẩm.
        </div>
        <div style="text-align:right; line-height:1.8;">
            <div>Tạm tính tiền hàng: <strong><?= formatCurrency($order['subtotal_amount']) ?></strong></div>
            <div>Phí vận chuyển: <strong><?= formatCurrency($order['shipping_fee']) ?></strong></div>
            <div>Chiết khấu mã giảm giá: <strong>-<?= formatCurrency($order['discount_amount']) ?></strong></div>
            <div style="font-size:1.3rem; font-weight:800; color:var(--eb-accent);">Tổng thanh toán: <?= formatCurrency($order['total_amount']) ?></div>
        </div>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
