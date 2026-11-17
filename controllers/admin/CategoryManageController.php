<?php
/**
 * Bộ điều khiển quản lý danh mục dòng giày SHD (CategoryManageController.php)
 */

class CategoryManageController
{
    private CategoryModel $categoryModel;

    public function __construct()
    {
        $this->categoryModel = new CategoryModel();
    }

    /**
     * Hiển thị danh sách danh mục giày
     */
    public function index(): void
    {
        $categories = $this->categoryModel->getAllForAdmin();
        $pageTitle = 'Quản lý danh mục giày - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/categories/list.php';
    }

    /**
     * Hiển thị và xử lý biểu mẫu thêm/sửa danh mục
     */
    public function saveForm(): void
    {
        $id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
        $category = $id > 0 ? $this->categoryModel->getById($id) : null;

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $name = sanitizeInput($_POST['name'] ?? '');
            $description = sanitizeInput($_POST['description'] ?? '');
            $image = sanitizeInput($_POST['image'] ?? 'assets/images/shoe-run-blue.svg');
            $status = (int)($_POST['status'] ?? 1);

            $payload = [
                'name' => $name,
                'slug' => createSlug($name),
                'description' => $description,
                'image' => $image,
                'status' => $status
            ];

            if ($id > 0) {
                $this->categoryModel->update($id, $payload);
                setFlash('success', 'Đã cập nhật danh mục "' . $name . '" thành công.');
            } else {
                $this->categoryModel->create($payload);
                setFlash('success', 'Đã thêm danh mục "' . $name . '" mới thành công.');
            }
            redirect('admin.php?page=categories');
        }

        $pageTitle = ($id > 0 ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới') . ' - SHD Admin';
        require ROOT_PATH . '/views/admin/pages/categories/add-edit.php';
    }

    /**
     * Xóa danh mục giày
     */
    public function delete(): void
    {
        $id = (int)($_GET['id'] ?? 0);
        if ($id > 0) {
            $this->categoryModel->delete($id);
            setFlash('success', 'Đã xóa danh mục sản phẩm.');
        }
        redirect('admin.php?page=categories');
    }
}
