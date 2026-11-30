<?php
/**
 * Màn hình tổng quan kinh doanh chuẩn mẫu quản trị SHD (views/admin/pages/dashboard.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Bảng điều khiển kinh doanh SHD Shoes</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Theo dõi số liệu doanh thu, đơn hàng và tồn kho kích cỡ giày theo thời gian thực</p>
    </div>
    <div style="display:flex; gap:10px;">
        <a href="admin.php?page=product-add" class="btn btn-accent">+ Thêm mẫu giày mới</a>
        <a href="admin.php?page=orders" class="btn btn-primary">Xử lý đơn hàng</a>
    </div>
</div>

<!-- Hàng 1: 4 Thẻ chỉ số KPI chính chuẩn SHD Admin -->
<div class="kpi-grid">
    <div class="kpi-card">
        <div class="kpi-info">
            <span>Tổng doanh thu thực tế</span>
            <strong><?= formatCurrency($stats['total_revenue']) ?></strong>
        </div>
        <div class="kpi-icon kpi-blue">₫</div>
    </div>

    <div class="kpi-card">
        <div class="kpi-info">
            <span>Tổng đơn đặt hàng</span>
            <strong><?= (int)$stats['total_orders'] ?> đơn</strong>
        </div>
        <div class="kpi-icon kpi-red"><?= (int)$stats['pending_orders'] ?></div>
    </div>

    <div class="kpi-card">
        <div class="kpi-info">
            <span>Tổng mẫu giày SHD</span>
            <strong><?= (int)$stats['total_products'] ?> mẫu</strong>
        </div>
        <div class="kpi-icon kpi-green">SHD</div>
    </div>

    <div class="kpi-card">
        <div class="kpi-info">
            <span>Khách hàng thành viên</span>
            <strong><?= (int)$stats['total_customers'] ?> người</strong>
        </div>
        <div class="kpi-icon kpi-amber">VIP</div>
    </div>
</div>

<!-- Hàng 2: Biểu đồ doanh thu và Cảnh báo tồn kho cỡ giày -->
<div class="dashboard-row">
    <div class="card-box">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
            <h3 style="color:var(--eb-primary);">Biểu đồ tăng trưởng doanh số theo dòng giày</h3>
            <span class="badge badge-primary">Năm <?= date('Y') ?></span>
        </div>

        <div class="chart-bars">
            <div class="chart-bar-col">
                <div class="chart-bar-fill" style="height: 85%;" title="Giày chạy bộ SHD Run: 85%"></div>
                <span class="chart-bar-label">Chạy bộ</span>
            </div>
            <div class="chart-bar-col">
                <div class="chart-bar-fill" style="height: 72%;" title="Giày đường phố: 72%"></div>
                <span class="chart-bar-label">Đường phố</span>
            </div>
            <div class="chart-bar-col">
                <div class="chart-bar-fill" style="height: 64%;" title="Giày bóng rổ: 64%"></div>
                <span class="chart-bar-label">Bóng rổ</span>
            </div>
            <div class="chart-bar-col">
                <div class="chart-bar-fill" style="height: 58%;" title="Giày leo núi: 58%"></div>
                <span class="chart-bar-label">Leo núi</span>
            </div>
            <div class="chart-bar-col">
                <div class="chart-bar-fill" style="height: 92%; background:var(--eb-accent);" title="Flash Sale: 92%"></div>
                <span class="chart-bar-label">Khuyến mãi</span>
            </div>
        </div>
    </div>

    <div class="card-box">
        <h3 style="color:var(--eb-primary); margin-bottom:14px;">Cảnh báo cỡ giày sắp hết kho</h3>
        <?php if (empty($lowStockVariants)): ?>
            <p style="color:var(--eb-muted);">Tất cả các cỡ giày đều đang dồi dào trong kho.</p>
        <?php else: ?>
            <div style="display:flex; flex-direction:column; gap:10px;">
                <?php foreach ($lowStockVariants as $lv): ?>
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; background:var(--eb-bg); border-radius:8px; font-size:0.88rem;">
                        <div>
                            <strong><?= e($lv['product_name']) ?></strong>
                            <div style="color:var(--eb-muted); font-size:0.8rem;">Màu: <?= e($lv['color_name']) ?> | Cỡ: <?= (int)$lv['size_number'] ?></div>
                        </div>
                        <span class="badge badge-danger">Còn <?= (int)$lv['stock_qty'] ?> đôi</span>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </div>
</div>

<!-- Hàng 3: Danh sách đơn hàng mới nhất -->
<div class="card-box">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <h3 style="color:var(--eb-primary);">Đơn đặt hàng mới nhất cần xử lý</h3>
        <a href="admin.php?page=orders" class="btn btn-outline btn-sm">Xem toàn bộ đơn hàng</a>
    </div>

    <div class="table-responsive">
        <table class="shd-table">
            <thead>
                <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Số điện thoại</th>
                    <th>Tổng tiền</th>
                    <th>Thanh toán</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($recentOrders as $ord): ?>
                    <?php $st = getOrderStatusInfo($ord['order_status']); ?>
                    <tr>
                        <td><strong><?= e($ord['order_code']) ?></strong></td>
                        <td><?= e($ord['customer_name']) ?></td>
                        <td><?= e($ord['customer_phone']) ?></td>
                        <td style="font-weight:700; color:var(--eb-accent);"><?= formatCurrency($ord['total_amount']) ?></td>
                        <td><?= $ord['payment_status'] === 'paid' ? '<span class="badge badge-success">Đã thu tiền</span>' : '<span class="badge badge-warning">Chưa thu</span>' ?></td>
                        <td><span class="badge <?= e($st['class']) ?>"><?= e($st['label']) ?></span></td>
                        <td>
                            <a href="admin.php?page=order-detail&amp;id=<?= (int)$ord['id'] ?>" class="btn btn-primary btn-sm">Chi tiết</a>
                            <a href="admin.php?page=order-invoice&amp;id=<?= (int)$ord['id'] ?>" class="btn btn-outline btn-sm">Hóa đơn</a>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
