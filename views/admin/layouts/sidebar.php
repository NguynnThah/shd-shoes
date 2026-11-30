<?php
/**
 * Thanh điều hướng dọc bên trái của SHD Admin theo mẫu quản trị SHD (views/admin/layouts/sidebar.php)
 */
$admPage = $_GET['page'] ?? 'dashboard';
?>
<aside class="admin-sidebar" id="shdAdminSidebar">
    <div class="admin-sidebar-brand">
        <img src="assets/brand/shd-logo.png" alt="Logo SHD">
        <span>SHD Admin</span>
    </div>

    <ul class="admin-nav">
        <li class="admin-nav-label">Bảng điều khiển</li>
        <li>
            <a href="admin.php?page=dashboard" class="<?= $admPage === 'dashboard' ? 'active' : '' ?>">
                <span>Tổng quan doanh thu</span>
            </a>
        </li>

        <li class="admin-nav-label">Quản lý cửa hàng giày</li>
        <li>
            <a href="admin.php?page=products" class="<?= in_array($admPage, ['products', 'product-edit'], true) ? 'active' : '' ?>">
                <span>Danh sách sản phẩm</span>
            </a>
        </li>
        <li>
            <a href="admin.php?page=product-add" class="<?= $admPage === 'product-add' ? 'active' : '' ?>">
                <span>+ Thêm mẫu giày mới</span>
            </a>
        </li>
        <li>
            <a href="admin.php?page=categories" class="<?= in_array($admPage, ['categories', 'category-form'], true) ? 'active' : '' ?>">
                <span>Danh mục dòng giày</span>
            </a>
        </li>

        <li class="admin-nav-label">Giao dịch &amp; Vận hành</li>
        <li>
            <a href="admin.php?page=orders" class="<?= in_array($admPage, ['orders', 'order-detail', 'order-invoice'], true) ? 'active' : '' ?>">
                <span>Quản lý đơn đặt hàng</span>
            </a>
        </li>
        <li>
            <a href="admin.php?page=coupons" class="<?= $admPage === 'coupons' ? 'active' : '' ?>">
                <span>Mã giảm giá khuyến mãi</span>
            </a>
        </li>
        <li>
            <a href="admin.php?page=users" class="<?= $admPage === 'users' ? 'active' : '' ?>">
                <span>Khách hàng &amp; Thành viên</span>
            </a>
        </li>
    </ul>
</aside>
