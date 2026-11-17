<?php
/**
 * Bộ điều khiển quản lý danh sách thành viên và khách hàng (UserManageController.php)
 */

class UserManageController
{
    private UserModel $userModel;

    public function __construct()
    {
        $this->userModel = new UserModel();
    }

    /**
     * Hiển thị danh sách khách hàng và quản trị viên kèm thống kê mua sắm
     */
    public function index(): void
    {
        $users = $this->userModel->getAllForAdmin();
        $pageTitle = 'Quản lý khách hàng & thành viên - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/users/list.php';
    }

    /**
     * Khóa hoặc mở khóa tài khoản khách hàng
     */
    public function toggle(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        if ($id > 0) {
            $this->userModel->toggleStatus($id);
            setFlash('success', 'Đã cập nhật trạng thái hoạt động của tài khoản.');
        }
        redirect('admin.php?page=users');
    }
}
