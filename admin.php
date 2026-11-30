<?php
/**
 * Cổng vào trung tâm của hệ thống quản trị viên SHD Admin theo mẫu quản trị SHD (admin.php)
 * Kiểm tra quyền quản trị viên nghiêm ngặt trước khi cho phép thao tác dữ liệu
 */

require_once __DIR__ . '/config.php';

// Chốt chặn bảo mật: Bắt buộc phải đăng nhập bằng tài khoản Admin
requireAdminAccess();

require_once ROOT_PATH . '/models/CategoryModel.php';
require_once ROOT_PATH . '/models/ProductModel.php';
require_once ROOT_PATH . '/models/OrderModel.php';
require_once ROOT_PATH . '/models/CouponModel.php';
require_once ROOT_PATH . '/models/UserModel.php';

require_once ROOT_PATH . '/controllers/admin/AdminController.php';
require_once ROOT_PATH . '/controllers/admin/ProductManageController.php';
require_once ROOT_PATH . '/controllers/admin/CategoryManageController.php';
require_once ROOT_PATH . '/controllers/admin/OrderManageController.php';
require_once ROOT_PATH . '/controllers/admin/CouponManageController.php';
require_once ROOT_PATH . '/controllers/admin/UserManageController.php';

$page = $_GET['page'] ?? 'dashboard';

switch ($page) {
    case 'dashboard':
        (new AdminController())->dashboard();
        break;

    case 'products':
        (new ProductManageController())->index();
        break;

    case 'product-add':
        (new ProductManageController())->add();
        break;

    case 'product-edit':
        (new ProductManageController())->edit();
        break;

    case 'product-delete':
        (new ProductManageController())->delete();
        break;

    case 'categories':
        (new CategoryManageController())->index();
        break;

    case 'category-form':
        (new CategoryManageController())->saveForm();
        break;

    case 'category-delete':
        (new CategoryManageController())->delete();
        break;

    case 'orders':
        (new OrderManageController())->index();
        break;

    case 'order-detail':
        (new OrderManageController())->detail();
        break;

    case 'order-invoice':
        (new OrderManageController())->invoice();
        break;

    case 'coupons':
        (new CouponManageController())->index();
        break;

    case 'coupon-delete':
        (new CouponManageController())->delete();
        break;

    case 'users':
        (new UserManageController())->index();
        break;

    case 'user-toggle':
        (new UserManageController())->toggle();
        break;

    default:
        (new AdminController())->dashboard();
        break;
}
