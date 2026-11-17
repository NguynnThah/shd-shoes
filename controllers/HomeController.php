<?php
/**
 * Bộ điều khiển xử lý dữ liệu trang chủ và trang liên hệ SHD Shoes (HomeController.php)
 */

class HomeController
{
    private CategoryModel $categoryModel;
    private ProductModel $productModel;
    private CouponModel $couponModel;
    private UserModel $userModel;

    public function __construct()
    {
        $this->categoryModel = new CategoryModel();
        $this->productModel = new ProductModel();
        $this->couponModel = new CouponModel();
        $this->userModel = new UserModel();
    }

    /**
     * Hiển thị trang chủ bán giày theo bố cục mẫu ND Shoes
     */
    public function index(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();
        $flashSaleProducts = $this->productModel->getHomeProducts('flash_sale', 4);
        $featuredProducts = $this->productModel->getHomeProducts('featured', 8);
        $newProducts = $this->productModel->getHomeProducts('new', 4);
        $activeCoupons = $this->couponModel->getActiveCoupons();

        $pageTitle = 'Trang chủ - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/home.php';
    }

    /**
     * Hiển thị và xử lý biểu mẫu gửi tin nhắn liên hệ
     */
    public function contact(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $fullName = sanitizeInput($_POST['full_name'] ?? '');
            $email = sanitizeInput($_POST['email'] ?? '');
            $phone = sanitizeInput($_POST['phone'] ?? '');
            $subject = sanitizeInput($_POST['subject'] ?? '');
            $message = sanitizeInput($_POST['message'] ?? '');

            if ($fullName === '' || $phone === '' || $message === '') {
                setFlash('warning', 'Vui lòng điền đầy đủ họ tên, số điện thoại và nội dung tin nhắn.');
            } else {
                $this->userModel->saveContactMessage([
                    'full_name' => $fullName,
                    'email' => $email,
                    'phone' => $phone,
                    'subject' => $subject ?: 'Tư vấn chọn cỡ giày SHD',
                    'message' => $message
                ]);
                setFlash('success', 'Cảm ơn bạn đã liên hệ với SHD Shoes. Đội ngũ chăm sóc khách hàng sẽ phản hồi sớm nhất.');
                redirect('index.php?page=contact');
            }
        }

        $pageTitle = 'Liên hệ cửa hàng - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/contact.php';
    }
}
