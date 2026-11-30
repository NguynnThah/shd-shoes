<?php
/**
 * Mô hình truy vấn và quản lý danh mục dòng giày SHD (CategoryModel.php)
 */

class CategoryModel
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Lấy danh sách danh mục đang hiển thị kèm số lượng mẫu giày trong từng danh mục
     */
    public function getAllActiveWithCount(): array
    {
        $sql = "SELECT c.*, COUNT(p.id) AS product_count
                FROM categories c
                LEFT JOIN products p ON p.category_id = c.id AND p.status = 1
                WHERE c.status = 1
                GROUP BY c.id
                ORDER BY c.id ASC";
        return $this->db->query($sql)->fetchAll();
    }

    /**
     * Lấy toàn bộ danh mục phục vụ trang quản trị SHD Admin
     */
    public function getAllForAdmin(): array
    {
        $sql = "SELECT c.*, COUNT(p.id) AS product_count
                FROM categories c
                LEFT JOIN products p ON p.category_id = c.id
                GROUP BY c.id
                ORDER BY c.id DESC";
        return $this->db->query($sql)->fetchAll();
    }

    /**
     * Lấy thông tin chi tiết một danh mục theo mã định danh
     */
    public function getById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM categories WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * Thêm mới danh mục dòng giày
     */
    public function create(array $data): bool
    {
        $sql = "INSERT INTO categories (name, slug, description, image, status)
                VALUES (:name, :slug, :description, :image, :status)";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? '',
            'image' => $data['image'] ?? 'assets/images/shoe-run-blue.svg',
            'status' => (int)($data['status'] ?? 1)
        ]);
    }

    /**
     * Cập nhật thông tin danh mục giày
     */
    public function update(int $id, array $data): bool
    {
        $sql = "UPDATE categories
                SET name = :name, slug = :slug, description = :description, image = :image, status = :status
                WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            'name' => $data['name'],
            'slug' => $data['slug'],
            'description' => $data['description'] ?? '',
            'image' => $data['image'] ?? 'assets/images/shoe-run-blue.svg',
            'status' => (int)($data['status'] ?? 1),
            'id' => $id
        ]);
    }

    /**
     * Xóa danh mục sản phẩm
     */
    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM categories WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
