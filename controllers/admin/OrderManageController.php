<?php
/**
 * Bộ điều khiển quản lý đơn đặt hàng, duyệt đơn và xuất hóa đơn SHD Admin (OrderManageController.php)
 */

class OrderManageController
{
    private OrderModel $orderModel;

    public function __construct()
    {
        $this->orderModel = new OrderModel();
    }

    /**
     * Danh sách toàn bộ đơn đặt hàng từ khách
     */
    public function index(): void
    {
        $statusFilter = sanitizeInput($_GET['status'] ?? '');
        $orders = $this->orderModel->getAllForAdmin($statusFilter);

        $pageTitle = 'Quản lý đơn đặt hàng - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/orders/list.php';
    }

    /**
     * Xem chi tiết đơn hàng và cập nhật trạng thái xử lý đơn
     */
    public function detail(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        $order = $this->orderModel->getById($id);
        if (!$order) {
            setFlash('error', 'Không tìm thấy đơn hàng yêu cầu.');
            redirect('admin.php?page=orders');
        }

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $orderStatus = $_POST['order_status'] ?? $order['order_status'];
            $paymentStatus = $_POST['payment_status'] ?? $order['payment_status'];

            $this->orderModel->updateStatus($id, $orderStatus, $paymentStatus);
            setFlash('success', 'Đã cập nhật trạng thái đơn hàng ' . $order['order_code'] . ' thành công.');
            redirect('admin.php?page=order-detail&id=' . $id);
        }

        $pageTitle = 'Chi tiết đơn hàng ' . $order['order_code'] . ' - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/orders/detail.php';
    }

    /**
     * Xuất mẫu hóa đơn bán hàng chuẩn SHD Admin để in ấn
     */
    public function invoice(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        $order = $this->orderModel->getById($id);
        if (!$order) {
            redirect('admin.php?page=orders');
        }

        $pageTitle = 'Hóa đơn ' . $order['order_code'] . ' - SHD Shoes';
        require ROOT_PATH . '/views/admin/pages/orders/invoice.php';
    }
}
