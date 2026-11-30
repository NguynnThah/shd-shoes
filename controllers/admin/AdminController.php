<?php
/**
 * Bộ điều khiển trang tổng quan quản trị SHD Admin theo mẫu quản trị SHD (AdminController.php)
 */

class AdminController
{
    private OrderModel $orderModel;
    private ProductModel $productModel;

    public function __construct()
    {
        $this->orderModel = new OrderModel();
        $this->productModel = new ProductModel();
    }

    /**
     * Hiển thị màn hình tổng quan kinh doanh (KPI, biểu đồ doanh thu, đơn mới, cảnh báo kho size)
     */
    public function dashboard(): void
    {
        $stats = $this->orderModel->getDashboardStats();
        $recentOrders = array_slice($this->orderModel->getAllForAdmin(), 0, 6);
        $lowStockVariants = $this->productModel->getLowStockVariants(6);

        $pageTitle = 'Bảng điều khiển SHD Admin - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/dashboard.php';
    }
}
