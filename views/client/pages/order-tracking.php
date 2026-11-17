<?php
/**
 * Trang tra cứu hành trình và trạng thái đơn hàng SHD (views/client/pages/order-tracking.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container" style="max-width:860px;">
        <div class="card-box">
            <h2 style="color:var(--shd-primary); margin-bottom:8px;">Tra cứu trạng thái đơn hàng SHD</h2>
            <p style="color:var(--shd-muted); font-size:0.92rem; margin-bottom:20px;">
                Nhập mã đơn hàng (ví dụ: <code>SHD-20261101</code>) để xem chi tiết các đôi giày đã đặt và tiến độ giao hàng.
            </p>

            <form method="GET" action="index.php" style="display:grid; grid-template-columns:1fr 1fr auto; gap:12px; margin-bottom:24px;">
                <input type="hidden" name="page" value="order-tracking">
                <input type="text" name="order_code" value="<?= e($orderCode) ?>" class="form-control" placeholder="Mã đơn hàng (VD: SHD-20261101)" required>
                <input type="text" name="phone" value="<?= e($phone) ?>" class="form-control" placeholder="Số điện thoại người nhận (tùy chọn)">
                <button type="submit" class="btn btn-accent">Tra cứu ngay</button>
            </form>

            <?php if ($foundOrder): ?>
                <?php $stInfo = getOrderStatusInfo($foundOrder['order_status']); ?>
                <div style="border-top:2px solid var(--shd-border); padding-top:22px;">
                    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
                        <div>
                            <h3 style="color:var(--shd-primary);">Đơn hàng: <?= e($foundOrder['order_code']) ?></h3>
                            <span style="font-size:0.88rem; color:var(--shd-muted);">Ngày đặt: <?= date('d/m/Y H:i', strtotime($foundOrder['created_at'])) ?></span>
                        </div>
                        <div>
                            <span class="badge <?= e($stInfo['class']) ?>" style="font-size:0.9rem; padding:6px 14px;">
                                <?= e($stInfo['label']) ?>
                            </span>
                        </div>
                    </div>

                    <div style="background:var(--shd-surface); padding:16px; border-radius:10px; margin-bottom:18px; font-size:0.92rem;">
                        <p><strong>Người nhận:</strong> <?= e($foundOrder['customer_name']) ?> - <strong>SĐT:</strong> <?= e($foundOrder['customer_phone']) ?></p>
                        <p><strong>Địa chỉ nhận giày:</strong> <?= e($foundOrder['shipping_address']) ?></p>
                        <p><strong>Phương thức thanh toán:</strong> <?= $foundOrder['payment_method'] === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản ngân hàng' ?></p>
                    </div>

                    <div class="table-responsive">
                        <table class="shd-table">
                            <thead>
                                <tr>
                                    <th>Đôi giày đã đặt</th>
                                    <th>Màu sắc &amp; Cỡ giày</th>
                                    <th>Số lượng</th>
                                    <th>Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($foundOrder['items'] as $it): ?>
                                    <tr>
                                        <td><strong><?= e($it['product_name']) ?></strong></td>
                                        <td><?= e($it['color_name']) ?> - Cỡ <?= (int)$it['size_number'] ?></td>
                                        <td><?= (int)$it['quantity'] ?></td>
                                        <td style="font-weight:700; color:var(--shd-accent);"><?= formatCurrency($it['line_total']) ?></td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>

                    <div style="text-align:right; margin-top:16px; font-size:1.15rem; font-weight:800;">
                        Tổng thanh toán: <span style="color:var(--shd-accent);"><?= formatCurrency($foundOrder['total_amount']) ?></span>
                    </div>
                </div>
            <?php endif; ?>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
