<?php
/**
 * Trang tổng quan tài khoản cá nhân của khách hàng (views/client/profile/dashboard.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container">
        <div class="catalog-layout">
            <aside class="filter-sidebar">
                <h3 style="color:var(--shd-primary); margin-bottom:12px;">Tài khoản SHD</h3>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    <a href="index.php?page=profile" class="btn btn-primary btn-sm">Tổng quan tài khoản</a>
                    <a href="index.php?page=profile-orders" class="btn btn-outline btn-sm">Lịch sử đơn mua giày</a>
                    <a href="index.php?page=profile-settings" class="btn btn-outline btn-sm">Cập nhật hồ sơ &amp; Mật khẩu</a>
                    <?php if (isAdmin()): ?>
                        <a href="admin.php" class="btn btn-accent btn-sm">Vào trang Quản trị SHD Admin</a>
                    <?php endif; ?>
                    <a href="index.php?page=logout" class="btn btn-outline btn-sm" style="color:var(--shd-accent); border-color:var(--shd-accent);">Đăng xuất</a>
                </div>
            </aside>

            <div class="card-box">
                <h2 style="color:var(--shd-primary); margin-bottom:16px;">Xin chào, <?= e($user['full_name']) ?>!</h2>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px; margin-bottom:26px;">
                    <div style="background:var(--shd-surface); padding:16px; border-radius:10px; border:1px solid var(--shd-border);">
                        <span style="font-size:0.82rem; color:var(--shd-muted);">Email đăng nhập</span>
                        <p style="font-weight:700;"><?= e($user['email']) ?></p>
                    </div>
                    <div style="background:var(--shd-surface); padding:16px; border-radius:10px; border:1px solid var(--shd-border);">
                        <span style="font-size:0.82rem; color:var(--shd-muted);">Số điện thoại</span>
                        <p style="font-weight:700;"><?= e($user['phone']) ?></p>
                    </div>
                    <div style="background:var(--shd-surface); padding:16px; border-radius:10px; border:1px solid var(--shd-border);">
                        <span style="font-size:0.82rem; color:var(--shd-muted);">Địa chỉ nhận giày mặc định</span>
                        <p style="font-weight:700;"><?= e($user['address'] ?: 'Chưa cập nhật') ?></p>
                    </div>
                </div>

                <h3 style="color:var(--shd-primary); margin-bottom:12px;">Đơn hàng gần đây của bạn</h3>
                <?php if (empty($recentOrders)): ?>
                    <p style="color:var(--shd-muted);">Bạn chưa có đơn đặt giày nào.</p>
                <?php else: ?>
                    <div class="table-responsive">
                        <table class="shd-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn</th>
                                    <th>Ngày đặt</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Chi tiết</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($recentOrders as $ord): ?>
                                    <?php $st = getOrderStatusInfo($ord['order_status']); ?>
                                    <tr>
                                        <td><strong><?= e($ord['order_code']) ?></strong></td>
                                        <td><?= date('d/m/Y H:i', strtotime($ord['created_at'])) ?></td>
                                        <td style="font-weight:700; color:var(--shd-accent);"><?= formatCurrency($ord['total_amount']) ?></td>
                                        <td><span class="badge <?= e($st['class']) ?>"><?= e($st['label']) ?></span></td>
                                        <td><a href="index.php?page=order-tracking&amp;order_code=<?= urlencode($ord['order_code']) ?>" class="btn btn-outline btn-sm">Xem đơn</a></td>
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
