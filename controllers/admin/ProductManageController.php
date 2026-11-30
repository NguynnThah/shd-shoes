<?php
/**
 * Bộ điều khiển quản lý sản phẩm giày và biến thể kích cỡ 35-45 (ProductManageController.php)
 */

class ProductManageController
{
    private ProductModel $productModel;
    private CategoryModel $categoryModel;

    public function __construct()
    {
        $this->productModel = new ProductModel();
        $this->categoryModel = new CategoryModel();
    }

    /**
     * Danh sách sản phẩm giày (hỗ trợ cả chế độ bảng và chế độ lưới thẻ của hệ thống quản trị)
     */
    public function index(): void
    {
        $products = $this->productModel->getAllForAdmin();
        $pageTitle = 'Quản lý sản phẩm giày - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/products/list.php';
    }

    /**
     * Thêm mới mẫu giày kèm danh sách kích cỡ và số lượng tồn kho
     */
    public function add(): void
    {
        $categories = $this->categoryModel->getAllForAdmin();

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $name = sanitizeInput($_POST['name'] ?? '');
            $skuCode = strtoupper(sanitizeInput($_POST['sku_code'] ?? 'SHD-' . rand(100, 999)));
            $uploadedThumb = !empty($_FILES['thumbnail_file']['name'])
                ? uploadImageFile($_FILES['thumbnail_file'], 'products')
                : null;
            $thumbnail = $uploadedThumb ?: sanitizeInput($_POST['thumbnail'] ?? 'assets/images/shoe-run-blue.svg');

            $variants = [];
            $colorNames = $_POST['variant_color_name'] ?? [];
            $colorHexes = $_POST['variant_color_hex'] ?? [];
            $sizes = $_POST['variant_size'] ?? [];
            $stocks = $_POST['variant_stock'] ?? [];

            foreach ($sizes as $i => $sz) {
                $variants[] = [
                    'color_name' => sanitizeInput($colorNames[$i] ?? 'Xanh chàm SHD'),
                    'color_hex' => sanitizeInput($colorHexes[$i] ?? '#2E3092'),
                    'size_number' => (int)$sz,
                    'stock_qty' => (int)($stocks[$i] ?? 10)
                ];
            }

            $this->productModel->createProductWithVariants([
                'category_id' => (int)($_POST['category_id'] ?? 1),
                'sku_code' => $skuCode,
                'name' => $name,
                'slug' => createSlug($name) . '-' . strtolower($skuCode),
                'gender' => $_POST['gender'] ?? 'unisex',
                'original_price' => (float)($_POST['original_price'] ?? 0),
                'sale_price' => (float)($_POST['sale_price'] ?? 0),
                'short_desc' => sanitizeInput($_POST['short_desc'] ?? ''),
                'description' => trim($_POST['description'] ?? ''),
                'material' => sanitizeInput($_POST['material'] ?? ''),
                'thumbnail' => $thumbnail,
                'is_featured' => isset($_POST['is_featured']) ? 1 : 0,
                'is_flash_sale' => isset($_POST['is_flash_sale']) ? 1 : 0,
                'is_new' => 1,
                'status' => (int)($_POST['status'] ?? 1)
            ], $variants);

            setFlash('success', 'Đã thêm mẫu giày "' . $name . '" kèm các biến thể kích cỡ thành công.');
            redirect('admin.php?page=products');
        }

        $pageTitle = 'Thêm mẫu giày mới - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/products/add.php';
    }

    /**
     * Chỉnh sửa thông tin mẫu giày và cập nhật tồn kho từng cỡ giày
     */
    public function edit(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        $product = $this->productModel->getById($id);
        if (!$product) {
            setFlash('error', 'Không tìm thấy sản phẩm cần chỉnh sửa.');
            redirect('admin.php?page=products');
        }

        $categories = $this->categoryModel->getAllForAdmin();
        $variants = $this->productModel->getVariantsByProductId($id);

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $name = sanitizeInput($_POST['name'] ?? $product['name']);
            $skuCode = strtoupper(sanitizeInput($_POST['sku_code'] ?? $product['sku_code']));
            $uploadedThumb = !empty($_FILES['thumbnail_file']['name'])
                ? uploadImageFile($_FILES['thumbnail_file'], 'products')
                : null;
            $thumbnail = $uploadedThumb ?: sanitizeInput($_POST['thumbnail'] ?? $product['thumbnail']);

            $newVariants = [];
            $colorNames = $_POST['variant_color_name'] ?? [];
            $colorHexes = $_POST['variant_color_hex'] ?? [];
            $sizes = $_POST['variant_size'] ?? [];
            $stocks = $_POST['variant_stock'] ?? [];

            foreach ($sizes as $i => $sz) {
                $newVariants[] = [
                    'color_name' => sanitizeInput($colorNames[$i] ?? 'Xanh chàm SHD'),
                    'color_hex' => sanitizeInput($colorHexes[$i] ?? '#2E3092'),
                    'size_number' => (int)$sz,
                    'stock_qty' => (int)($stocks[$i] ?? 10)
                ];
            }

            $this->productModel->updateProductWithVariants($id, [
                'category_id' => (int)($_POST['category_id'] ?? $product['category_id']),
                'sku_code' => $skuCode,
                'name' => $name,
                'slug' => createSlug($name) . '-' . $id,
                'gender' => $_POST['gender'] ?? $product['gender'],
                'original_price' => (float)($_POST['original_price'] ?? $product['original_price']),
                'sale_price' => (float)($_POST['sale_price'] ?? $product['sale_price']),
                'short_desc' => sanitizeInput($_POST['short_desc'] ?? ''),
                'description' => trim($_POST['description'] ?? ''),
                'material' => sanitizeInput($_POST['material'] ?? ''),
                'thumbnail' => $thumbnail,
                'is_featured' => isset($_POST['is_featured']) ? 1 : 0,
                'is_flash_sale' => isset($_POST['is_flash_sale']) ? 1 : 0,
                'status' => (int)($_POST['status'] ?? 1)
            ], $newVariants);

            setFlash('success', 'Đã cập nhật mẫu giày "' . $name . '" và tồn kho kích cỡ thành công.');
            redirect('admin.php?page=products');
        }

        $pageTitle = 'Chỉnh sửa sản phẩm giày - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/products/edit.php';
    }

    /**
     * Xóa mẫu giày khỏi hệ thống
     */
    public function delete(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        if ($id > 0) {
            $this->productModel->delete($id);
            setFlash('success', 'Đã xóa sản phẩm giày khỏi hệ thống.');
        }
        redirect('admin.php?page=products');
    }
}
