<?php
/**
 * Bộ điều khiển quản lý mã giảm giá khuyến mãi bên trang quản trị (CouponManageController.php)
 */

class CouponManageController
{
    private CouponModel $couponModel;

    public function __construct()
    {
        $this->couponModel = new CouponModel();
    }

    /**
     * Danh sách mã giảm giá và biểu mẫu tạo mã mới
     */
    public function index(): void
    {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $code = strtoupper(sanitizeInput($_POST['code'] ?? ''));
            $title = sanitizeInput($_POST['title'] ?? '');
            $discountType = $_POST['discount_type'] ?? 'fixed';
            $discountValue = (float)($_POST['discount_value'] ?? 0);
            $minOrder = (float)($_POST['min_order_amount'] ?? 0);
            $usageLimit = (int)($_POST['usage_limit'] ?? 100);
            $expiryDate = $_POST['expiry_date'] ?? date('Y-m-d', strtotime('+30 days'));

            if ($code !== '' && $discountValue > 0) {
                $this->couponModel->create([
                    'code' => $code,
                    'title' => $title ?: 'Mã ưu đãi SHD ' . $code,
                    'discount_type' => $discountType,
                    'discount_value' => $discountValue,
                    'min_order_amount' => $minOrder,
                    'usage_limit' => $usageLimit,
                    'expiry_date' => $expiryDate,
                    'status' => 1
                ]);
                setFlash('success', 'Đã tạo mã giảm giá ' . $code . ' thành công.');
                redirect('admin.php?page=coupons');
            }
        }

        $coupons = $this->couponModel->getAllForAdmin();
        $pageTitle = 'Quản lý mã giảm giá - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/coupons/list.php';
    }

    /**
     * Xóa mã giảm giá
     */
    public function delete(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        if ($id > 0) {
            $this->couponModel->delete($id);
            setFlash('success', 'Đã xóa mã giảm giá.');
        }
        redirect('admin.php?page=coupons');
    }
}
