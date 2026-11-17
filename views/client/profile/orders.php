<?php
/**
 * Trang danh sách lịch sử các đơn hàng đã mua của khách hàng (views/client/profile/orders.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container">
        <div class="catalog-layout">
            <aside class="filter-sidebar">
                <h3 style="color:var(--shd-primary); margin-bottom:12px;">Tài khoản SHD</h3>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    <a href="index.php?page=profile" class="btn btn-outline btn-sm">Tổng quan tài khoản</a>
                    <a href="index.php?page=profile-orders" class="btn btn-primary btn-sm">Lịch sử đơn mua giày</a>
                    <a href="index.php?page=profile-settings" class="btn btn-outline btn-sm">Cập nhật hồ sơ &amp; Mật khẩu</a>
                    <a href="index.php?page=logout" class="btn btn-outline btn-sm" style="color:var(--shd-accent); border-color:var(--shd-accent);">Đăng xuất</a>
                </div>
            </aside>

            <div class="card-box">
                <h2 style="color:var(--shd-primary); margin-bottom:16px;">Lịch sử đơn hàng đã mua</h2>
                <?php if (empty($orders)): ?>
                    <p style="color:var(--shd-muted);">Bạn chưa có đơn hàng nào. <a href="index.php?page=products" style="color:var(--shd-accent); font-weight:700;">Mua sắm ngay</a></p>
                <?php else: ?>
                    <div class="table-responsive">
                        <table class="shd-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn hàng</th>
                                    <th>Ngày đặt</th>
                                    <th>Địa chỉ giao</th>
                                    <th>Tổng thanh toán</th>
                                    <th>Trạng thái</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($orders as $ord): ?>
                                    <?php $st = getOrderStatusInfo($ord['order_status']); ?>
                                    <tr>
                                        <td><strong><?= e($ord['order_code']) ?></strong></td>
                                        <td><?= date('d/m/Y H:i', strtotime($ord['created_at'])) ?></td>
                                        <td><?= e($ord['shipping_address']) ?></td>
                                        <td style="font-weight:700; color:var(--shd-accent);"><?= formatCurrency($ord['total_amount']) ?></td>
                                        <td><span class="badge <?= e($st['class']) ?>"><?= e($st['label']) ?></span></td>
                                        <td>
                                            <a href="index.php?page=order-tracking&amp;order_code=<?= urlencode($ord['order_code']) ?>" class="btn btn-primary btn-sm">Chi tiết</a>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
