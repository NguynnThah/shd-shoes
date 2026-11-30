<?php
/**
 * Danh sách đơn đặt hàng trên hệ thống quản trị SHD Admin (views/admin/pages/orders/list.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
$currSt = $_GET['status'] ?? '';
?>

<div class="admin-page-header">
    <div>
        <h1>Quản lý đơn đặt hàng (<?= count($orders) ?> đơn)</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Theo dõi, xác nhận đơn mua giày và xuất phiếu giao hàng chuẩn SHD Admin</p>
    </div>

    <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <a href="admin.php?page=orders" class="btn btn-sm <?= $currSt === '' ? 'btn-primary' : 'btn-outline' ?>">Tất cả</a>
        <a href="admin.php?page=orders&amp;status=pending" class="btn btn-sm <?= $currSt === 'pending' ? 'btn-primary' : 'btn-outline' ?>">Chờ xác nhận</a>
        <a href="admin.php?page=orders&amp;status=confirmed" class="btn btn-sm <?= $currSt === 'confirmed' ? 'btn-primary' : 'btn-outline' ?>">Đã xác nhận</a>
        <a href="admin.php?page=orders&amp;status=shipping" class="btn btn-sm <?= $currSt === 'shipping' ? 'btn-primary' : 'btn-outline' ?>">Đang giao</a>
        <a href="admin.php?page=orders&amp;status=completed" class="btn btn-sm <?= $currSt === 'completed' ? 'btn-primary' : 'btn-outline' ?>">Hoàn thành</a>
        <a href="admin.php?page=orders&amp;status=cancelled" class="btn btn-sm <?= $currSt === 'cancelled' ? 'btn-primary' : 'btn-outline' ?>">Đã hủy</a>
    </div>
</div>

<div class="card-box">
    <div class="table-responsive">
        <table class="shd-table">
            <thead>
                <tr>
                    <th>Mã đơn hàng</th>
                    <th>Khách đặt</th>
                    <th>Địa chỉ nhận giày</th>
                    <th>Tổng tiền</th>
                    <th>Thanh toán</th>
                    <th>Trạng thái đơn</th>
                    <th>Ngày đặt</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($orders as $ord): ?>
                    <?php $st = getOrderStatusInfo($ord['order_status']); ?>
                    <tr>
                        <td><strong><?= e($ord['order_code']) ?></strong></td>
                        <td>
                            <strong><?= e($ord['customer_name']) ?></strong>
                            <div style="font-size:0.82rem; color:var(--eb-muted);"><?= e($ord['customer_phone']) ?></div>
                        </td>
                        <td style="max-width:240px;"><?= e($ord['shipping_address']) ?></td>
                        <td style="font-weight:800; color:var(--eb-accent);"><?= formatCurrency($ord['total_amount']) ?></td>
                        <td>
                            <?= $ord['payment_status'] === 'paid'
                                ? '<span class="badge badge-success">Đã thanh toán</span>'
                                : '<span class="badge badge-warning">Chưa thu (' . strtoupper(e($ord['payment_method'])) . ')</span>' ?>
                        </td>
                        <td><span class="badge <?= e($st['class']) ?>"><?= e($st['label']) ?></span></td>
                        <td><?= date('d/m/Y H:i', strtotime($ord['created_at'])) ?></td>
                        <td>
                            <div style="display:flex; gap:6px;">
                                <a href="admin.php?page=order-detail&amp;id=<?= (int)$ord['id'] ?>" class="btn btn-primary btn-sm">Duyệt đơn</a>
                                <a href="admin.php?page=order-invoice&amp;id=<?= (int)$ord['id'] ?>" class="btn btn-outline btn-sm">In hóa đơn</a>
                            </div>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
