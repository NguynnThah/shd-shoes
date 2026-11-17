<?php
/**
 * Bộ điều khiển quản lý trang cá nhân của khách hàng và tra cứu đơn hàng (UserController.php)
 */

class UserController
{
    private CategoryModel $categoryModel;
    private OrderModel $orderModel;
    private UserModel $userModel;

    public function __construct()
    {
        $this->categoryModel = new CategoryModel();
        $this->orderModel = new OrderModel();
        $this->userModel = new UserModel();
    }

    /**
     * Trang tổng quan tài khoản khách hàng
     */
    public function dashboard(): void
    {
        requireClientLogin();
        $categories = $this->categoryModel->getAllActiveWithCount();
        $user = $this->userModel->getById((int)currentUser()['id']);
        $recentOrders = $this->orderModel->getOrdersByUserId((int)$user['id']);

        $pageTitle = 'Tài khoản của tôi - ' . APP_NAME;
        require ROOT_PATH . '/views/client/profile/dashboard.php';
    }

    /**
     * Trang lịch sử các đơn hàng đã đặt
     */
    public function orders(): void
    {
        requireClientLogin();
        $categories = $this->categoryModel->getAllActiveWithCount();
        $user = currentUser();
        $orders = $this->orderModel->getOrdersByUserId((int)$user['id']);

        $pageTitle = 'Lịch sử đơn hàng - ' . APP_NAME;
        require ROOT_PATH . '/views/client/profile/orders.php';
    }

    /**
     * Trang cập nhật thông tin cá nhân và đổi mật khẩu
     */
    public function settings(): void
    {
        requireClientLogin();
        $categories = $this->categoryModel->getAllActiveWithCount();
        $userId = (int)currentUser()['id'];

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $actionType = $_POST['action_type'] ?? 'profile';
            if ($actionType === 'profile') {
                $fullName = sanitizeInput($_POST['full_name'] ?? '');
                $phone = sanitizeInput($_POST['phone'] ?? '');
                $address = sanitizeInput($_POST['address'] ?? '');

                $this->userModel->updateProfile($userId, [
                    'full_name' => $fullName,
                    'phone' => $phone,
                    'address' => $address
                ]);

                $_SESSION['shd_user']['full_name'] = $fullName;
                $_SESSION['shd_user']['phone'] = $phone;
                $_SESSION['shd_user']['address'] = $address;
                setFlash('success', 'Đã cập nhật thông tin cá nhân thành công.');
            } elseif ($actionType === 'password') {
                $newPass = $_POST['new_password'] ?? '';
                if (strlen($newPass) < 6) {
                    setFlash('error', 'Mật khẩu mới cần có ít nhất 6 ký tự.');
                } else {
                    $this->userModel->updatePassword($userId, $newPass);
                    setFlash('success', 'Đã đổi mật khẩu thành công.');
                }
            }
            redirect('index.php?page=profile-settings');
        }

        $user = $this->userModel->getById($userId);
        $pageTitle = 'Cài đặt tài khoản - ' . APP_NAME;
        require ROOT_PATH . '/views/client/profile/settings.php';
    }

    /**
     * Trang tra cứu trạng thái đơn hàng dành cho mọi khách hàng
     */
    public function orderTracking(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();
        $orderCode = sanitizeInput($_GET['order_code'] ?? $_POST['order_code'] ?? '');
        $phone = sanitizeInput($_GET['phone'] ?? $_POST['phone'] ?? '');
        $foundOrder = null;

        if ($orderCode !== '') {
            $foundOrder = $this->orderModel->findByCodeOrPhone($orderCode, $phone);
            if (!$foundOrder) {
                setFlash('warning', 'Không tìm thấy đơn hàng với mã "' . $orderCode . '". Vui lòng kiểm tra lại.');
            }
        }

        $pageTitle = 'Tra cứu đơn hàng - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/order-tracking.php';
    }
}
