<?php
/**
 * Bộ điều khiển xử lý đăng nhập, đăng ký và đăng xuất tài khoản (AuthController.php)
 */

class AuthController
{
    private CategoryModel $categoryModel;
    private UserModel $userModel;

    public function __construct()
    {
        $this->categoryModel = new CategoryModel();
        $this->userModel = new UserModel();
    }

    /**
     * Đăng nhập tài khoản khách hàng hoặc quản trị viên
     */
    public function login(): void
    {
        if (isLoggedIn()) {
            redirect(isAdmin() ? 'admin.php' : 'index.php?page=profile');
        }

        $categories = $this->categoryModel->getAllActiveWithCount();

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $email = sanitizeInput($_POST['email'] ?? '');
            $password = $_POST['password'] ?? '';

            $user = $this->userModel->findByEmail($email);
            if (!$user || !password_verify($password, $user['password_hash'])) {
                setFlash('error', 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại.');
            } elseif ((int)$user['status'] === 0) {
                setFlash('error', 'Tài khoản của bạn hiện đang bị tạm khóa. Vui lòng liên hệ tổng đài hỗ trợ.');
            } else {
                $_SESSION['shd_user'] = [
                    'id' => (int)$user['id'],
                    'full_name' => $user['full_name'],
                    'email' => $user['email'],
                    'phone' => $user['phone'],
                    'address' => $user['address'],
                    'role' => $user['role']
                ];

                setFlash('success', 'Xin chào ' . $user['full_name'] . ', bạn đã đăng nhập thành công.');
                if ($user['role'] === 'admin' || (($_GET['redirect'] ?? '') === 'admin')) {
                    redirect('admin.php');
                }
                redirect('index.php');
            }
        }

        $pageTitle = 'Đăng nhập tài khoản - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/login.php';
    }

    /**
     * Đăng ký tài khoản thành viên mới
     */
    public function register(): void
    {
        if (isLoggedIn()) {
            redirect('index.php?page=profile');
        }

        $categories = $this->categoryModel->getAllActiveWithCount();

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $fullName = sanitizeInput($_POST['full_name'] ?? '');
            $email = sanitizeInput($_POST['email'] ?? '');
            $phone = sanitizeInput($_POST['phone'] ?? '');
            $address = sanitizeInput($_POST['address'] ?? '');
            $password = $_POST['password'] ?? '';
            $confirmPassword = $_POST['confirm_password'] ?? '';

            if ($fullName === '' || $email === '' || $phone === '' || strlen($password) < 6) {
                setFlash('error', 'Vui lòng điền đầy đủ thông tin và mật khẩu tối thiểu 6 ký tự.');
            } elseif ($password !== $confirmPassword) {
                setFlash('error', 'Mật khẩu xác nhận không khớp.');
            } elseif ($this->userModel->findByEmail($email)) {
                setFlash('error', 'Địa chỉ email này đã được đăng ký. Vui lòng dùng email khác.');
            } else {
                $userId = $this->userModel->registerCustomer([
                    'full_name' => $fullName,
                    'email' => $email,
                    'phone' => $phone,
                    'address' => $address,
                    'password' => $password
                ]);

                $_SESSION['shd_user'] = [
                    'id' => $userId,
                    'full_name' => $fullName,
                    'email' => $email,
                    'phone' => $phone,
                    'address' => $address,
                    'role' => 'customer'
                ];

                setFlash('success', 'Đăng ký tài khoản SHD thành công! Chào mừng ' . $fullName . '.');
                redirect('index.php?page=profile');
            }
        }

        $pageTitle = 'Đăng ký thành viên - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/register.php';
    }

    /**
     * Đăng xuất khỏi hệ thống
     */
    public function logout(): void
    {
        unset($_SESSION['shd_user']);
        setFlash('success', 'Bạn đã đăng xuất khỏi hệ thống.');
        redirect('index.php?page=login');
    }
}
