<?php
/**
 * Bộ điều khiển xử lý lọc, tìm kiếm và xem chi tiết đôi giày SHD (ProductController.php)
 */

class ProductController
{
    private CategoryModel $categoryModel;
    private ProductModel $productModel;

    public function __construct()
    {
        $this->categoryModel = new CategoryModel();
        $this->productModel = new ProductModel();
    }

    /**
     * Trang danh sách sản phẩm giày có lọc đa tiêu chí (danh mục, kích cỡ, giới tính, giá, từ khóa)
     */
    public function index(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();

        $filters = [
            'category_id' => isset($_GET['category_id']) ? (int)$_GET['category_id'] : 0,
            'gender' => sanitizeInput($_GET['gender'] ?? ''),
            'size' => isset($_GET['size']) ? (int)$_GET['size'] : 0,
            'max_price' => isset($_GET['max_price']) ? (float)$_GET['max_price'] : 0,
            'keyword' => sanitizeInput($_GET['keyword'] ?? ''),
            'sort' => sanitizeInput($_GET['sort'] ?? 'newest')
        ];

        $products = $this->productModel->filterProducts($filters);
        $pageTitle = 'Danh sách giày thể thao & thời trang SHD';
        require ROOT_PATH . '/views/client/pages/products.php';
    }

    /**
     * Trang chi tiết đôi giày kèm chọn biến thể kích cỡ (35-45) và màu sắc
     */
    public function detail(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

        $product = $this->productModel->getById($id);
        if (!$product) {
            setFlash('warning', 'Không tìm thấy mẫu giày bạn yêu cầu.');
            redirect('index.php?page=products');
        }

        $variants = $this->productModel->getVariantsByProductId($id);
        $relatedProducts = $this->productModel->getRelatedProducts((int)$product['category_id'], $id, 4);

        $pageTitle = $product['name'] . ' - SHD Shoes';
        require ROOT_PATH . '/views/client/pages/product-detail.php';
    }
}
