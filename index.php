<?php
/**
 * Cổng vào trung tâm của giao diện khách hàng SHD Shoes (index.php)
 * Điều hướng yêu cầu đến các bộ điều khiển tương ứng theo mô hình MVC
 */

require_once __DIR__ . '/config.php';

require_once ROOT_PATH . '/models/CategoryModel.php';
require_once ROOT_PATH . '/models/ProductModel.php';
require_once ROOT_PATH . '/models/OrderModel.php';
require_once ROOT_PATH . '/models/CouponModel.php';
require_once ROOT_PATH . '/models/UserModel.php';

require_once ROOT_PATH . '/controllers/HomeController.php';
require_once ROOT_PATH . '/controllers/ProductController.php';
require_once ROOT_PATH . '/controllers/CartController.php';
require_once ROOT_PATH . '/controllers/AuthController.php';
require_once ROOT_PATH . '/controllers/UserController.php';

$page = $_GET['page'] ?? 'home';

switch ($page) {
    case 'home':
        (new HomeController())->index();
        break;

    case 'products':
        (new ProductController())->index();
        break;

    case 'product-detail':
        (new ProductController())->detail();
        break;

    case 'cart':
        (new CartController())->index();
        break;

    case 'cart-add':
        (new CartController())->add();
        break;

    case 'cart-update':
        (new CartController())->update();
        break;

    case 'cart-remove':
        (new CartController())->remove();
        break;

    case 'cart-coupon':
        (new CartController())->applyCoupon();
        break;

    case 'checkout':
        (new CartController())->checkout();
        break;

    case 'order-tracking':
        (new UserController())->orderTracking();
        break;

    case 'login':
        (new AuthController())->login();
        break;

    case 'register':
        (new AuthController())->register();
        break;

    case 'logout':
        (new AuthController())->logout();
        break;

    case 'contact':
        (new HomeController())->contact();
        break;

    case 'profile':
        (new UserController())->dashboard();
        break;

    case 'profile-orders':
        (new UserController())->orders();
        break;

    case 'profile-settings':
        (new UserController())->settings();
        break;

    default:
        (new HomeController())->index();
        break;
}
