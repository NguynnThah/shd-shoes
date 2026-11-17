<?php
/**
 * Quản lý danh sách khách hàng và thành viên trên eBazar Admin (views/admin/pages/users/list.php)
 */
require ROOT_PATH . '/views/admin/layouts/header.php';
?>

<div class="admin-page-header">
    <div>
        <h1>Quản lý khách hàng &amp; Tài khoản thành viên</h1>
        <p style="color:var(--eb-muted); font-size:0.92rem;">Theo dõi lịch sử chi tiêu và quản lý trạng thái hoạt động của từng tài khoản</p>
    </div>
</div>

<div class="card-box">
    <div class="table-responsive">
        <table class="shd-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Họ và tên</th>
                    <th>Email &amp; Điện thoại</th>
                    <th>Địa chỉ</th>
                    <th>Vai trò</th>
                    <th>Số đơn đã mua</th>
                    <th>Tổng chi tiêu</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($users as $u): ?>
                    <tr>
                        <td>#<?= (int)$u['id'] ?></td>
                        <td><strong><?= e($u['full_name']) ?></strong></td>
                        <td>
                            <div><?= e($u['email']) ?></div>
                            <span style="font-size:0.82rem; color:var(--eb-muted);"><?= e($u['phone']) ?></span>
                        </td>
                        <td><?= e($u['address'] ?: 'Chưa cập nhật') ?></td>
                        <td>
                            <?= $u['role'] === 'admin'
                                ? '<span class="badge badge-danger">Quản trị viên</span>'
                                : '<span class="badge badge-primary">Khách hàng</span>' ?>
                        </td>
                        <td><?= (int)$u['order_count'] ?> đơn</td>
                        <td style="font-weight:700; color:var(--eb-accent);"><?= formatCurrency($u['total_spent']) ?></td>
                        <td>
                            <?= (int)$u['status'] === 1
                                ? '<span class="badge badge-success">Hoạt động</span>'
                                : '<span class="badge badge-warning">Đã khóa</span>' ?>
                        </td>
                        <td>
                            <?php if ($u['role'] !== 'admin'): ?>
                                <a href="admin.php?page=user-toggle&amp;id=<?= (int)$u['id'] ?>" class="btn btn-outline btn-sm">
                                    <?= (int)$u['status'] === 1 ? 'Khóa TK' : 'Mở khóa' ?>
                                </a>
                            <?php else: ?>
                                <span style="font-size:0.8rem; color:var(--eb-muted);">Mặc định</span>
                            <?php endif; ?>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php require ROOT_PATH . '/views/admin/layouts/footer.php'; ?>
