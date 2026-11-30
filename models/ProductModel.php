<?php
/**
 * Mô hình truy vấn sản phẩm giày và biến thể kích cỡ 35-45 / màu sắc (ProductModel.php)
 */

class ProductModel
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Lấy danh sách sản phẩm cho trang chủ theo tiêu chí (flash_sale, featured, new)
     */
    public function getHomeProducts(string $type = 'featured', int $limit = 8): array
    {
        $condition = "p.status = 1";
        if ($type === 'flash_sale') {
            $condition .= " AND p.is_flash_sale = 1";
        } elseif ($type === 'featured') {
            $condition .= " AND p.is_featured = 1";
        } elseif ($type === 'new') {
            $condition .= " AND p.is_new = 1";
        }

        $sql = "SELECT p.*, c.name AS category_name,
                       COALESCE(SUM(v.stock_qty), 0) AS total_stock
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                LEFT JOIN product_variants v ON v.product_id = p.id
                WHERE {$condition}
                GROUP BY p.id
                ORDER BY p.id ASC
                LIMIT :limit";
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Lọc và tìm kiếm danh sách sản phẩm đa tiêu chí (danh mục, giới tính, kích cỡ, khoảng giá, từ khóa)
     */
    public function filterProducts(array $filters = []): array
    {
        $where = ["p.status = 1"];
        $params = [];

        if (!empty($filters['category_id'])) {
            $where[] = "p.category_id = :category_id";
            $params['category_id'] = (int)$filters['category_id'];
        }

        if (!empty($filters['gender']) && in_array($filters['gender'], ['nam', 'nu', 'unisex'], true)) {
            $where[] = "(p.gender = :gender OR p.gender = 'unisex')";
            $params['gender'] = $filters['gender'];
        }

        if (!empty($filters['keyword'])) {
            $where[] = "(p.name LIKE :kw OR p.sku_code LIKE :kw2)";
            $params['kw'] = '%' . $filters['keyword'] . '%';
            $params['kw2'] = '%' . $filters['keyword'] . '%';
        }

        if (!empty($filters['max_price']) && (float)$filters['max_price'] > 0) {
            $where[] = "p.sale_price <= :max_price";
            $params['max_price'] = (float)$filters['max_price'];
        }

        if (!empty($filters['size'])) {
            $where[] = "EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.size_number = :size AND pv.stock_qty > 0)";
            $params['size'] = (int)$filters['size'];
        }

        $orderBy = "p.id DESC";
        $sort = $filters['sort'] ?? 'newest';
        if ($sort === 'price_asc') {
            $orderBy = "p.sale_price ASC";
        } elseif ($sort === 'price_desc') {
            $orderBy = "p.sale_price DESC";
        } elseif ($sort === 'popular') {
            $orderBy = "p.views DESC";
        }

        $whereClause = implode(' AND ', $where);
        $sql = "SELECT p.*, c.name AS category_name,
                       COALESCE(SUM(v.stock_qty), 0) AS total_stock
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                LEFT JOIN product_variants v ON v.product_id = p.id
                WHERE {$whereClause}
                GROUP BY p.id
                ORDER BY {$orderBy}";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    /**
     * Lấy chi tiết một mẫu giày kèm danh mục
     */
    public function getById(int $id): ?array
    {
        $sql = "SELECT p.*, c.name AS category_name, c.slug AS category_slug
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                WHERE p.id = :id LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);
        $product = $stmt->fetch();
        return $product ?: null;
    }

    /**
     * Lấy toàn bộ danh sách biến thể kích cỡ và màu sắc của một mẫu giày
     */
    public function getVariantsByProductId(int $productId): array
    {
        $stmt = $this->db->prepare("SELECT * FROM product_variants WHERE product_id = :pid ORDER BY size_number ASC, id ASC");
        $stmt->execute(['pid' => $productId]);
        return $stmt->fetchAll();
    }

    /**
     * Lấy thông tin chi tiết một biến thể cụ thể kèm thông tin sản phẩm gốc
     */
    public function getVariantWithProduct(int $variantId): ?array
    {
        $sql = "SELECT v.*, p.name AS product_name, p.sale_price, p.original_price, p.thumbnail, p.sku_code
                FROM product_variants v
                INNER JOIN products p ON p.id = v.product_id
                WHERE v.id = :vid LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['vid' => $variantId]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * Lấy các sản phẩm cùng danh mục để gợi ý ở trang chi tiết
     */
    public function getRelatedProducts(int $categoryId, int $excludeId, int $limit = 4): array
    {
        $sql = "SELECT p.*, c.name AS category_name
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                WHERE p.category_id = :cid AND p.id != :exid AND p.status = 1
                ORDER BY p.id DESC LIMIT :lim";
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':cid', $categoryId, PDO::PARAM_INT);
        $stmt->bindValue(':exid', $excludeId, PDO::PARAM_INT);
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Lấy toàn bộ sản phẩm kèm tổng tồn kho và tổng đã bán cho trang quản trị SHD Admin
     */
    public function getAllForAdmin(): array
    {
        $sql = "SELECT p.*, c.name AS category_name,
                       COALESCE(SUM(v.stock_qty), 0) AS total_stock,
                       COALESCE(SUM(v.sold_qty), 0) AS total_sold,
                       COUNT(v.id) AS variant_count
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                LEFT JOIN product_variants v ON v.product_id = p.id
                GROUP BY p.id
                ORDER BY p.id DESC";
        return $this->db->query($sql)->fetchAll();
    }

    /**
     * Lấy danh sách các biến thể cỡ giày sắp hết hàng (tồn kho <= 5) để cảnh báo trên Dashboard
     */
    public function getLowStockVariants(int $threshold = 6): array
    {
        $sql = "SELECT v.*, p.name AS product_name, p.thumbnail, p.sku_code
                FROM product_variants v
                INNER JOIN products p ON p.id = v.product_id
                WHERE v.stock_qty <= :threshold
                ORDER BY v.stock_qty ASC
                LIMIT 8";
        $stmt = $this->db->prepare($sql);
        $stmt->bindValue(':threshold', $threshold, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Thêm mới mẫu giày và lưu toàn bộ biến thể kích cỡ/màu sắc
     */
    public function createProductWithVariants(array $productData, array $variants): int
    {
        $this->db->beginTransaction();
        try {
            $sql = "INSERT INTO products (category_id, sku_code, name, slug, gender, original_price, sale_price, short_desc, description, material, thumbnail, is_featured, is_flash_sale, is_new, status)
                    VALUES (:category_id, :sku_code, :name, :slug, :gender, :original_price, :sale_price, :short_desc, :description, :material, :thumbnail, :is_featured, :is_flash_sale, :is_new, :status)";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                'category_id' => (int)$productData['category_id'],
                'sku_code' => $productData['sku_code'],
                'name' => $productData['name'],
                'slug' => $productData['slug'],
                'gender' => $productData['gender'] ?? 'unisex',
                'original_price' => (float)$productData['original_price'],
                'sale_price' => (float)$productData['sale_price'],
                'short_desc' => $productData['short_desc'] ?? '',
                'description' => $productData['description'] ?? '',
                'material' => $productData['material'] ?? '',
                'thumbnail' => $productData['thumbnail'] ?? 'assets/images/shoe-run-blue.svg',
                'is_featured' => (int)($productData['is_featured'] ?? 0),
                'is_flash_sale' => (int)($productData['is_flash_sale'] ?? 0),
                'is_new' => (int)($productData['is_new'] ?? 1),
                'status' => (int)($productData['status'] ?? 1)
            ]);

            $productId = (int)$this->db->lastInsertId();
            $this->saveVariantsForProduct($productId, $productData['sku_code'], $variants);

            $this->db->commit();
            return $productId;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Cập nhật thông tin mẫu giày và danh sách biến thể kích cỡ
     */
    public function updateProductWithVariants(int $id, array $productData, array $variants): bool
    {
        $this->db->beginTransaction();
        try {
            $sql = "UPDATE products
                    SET category_id = :category_id, sku_code = :sku_code, name = :name, slug = :slug,
                        gender = :gender, original_price = :original_price, sale_price = :sale_price,
                        short_desc = :short_desc, description = :description, material = :material,
                        thumbnail = :thumbnail, is_featured = :is_featured, is_flash_sale = :is_flash_sale,
                        status = :status
                    WHERE id = :id";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                'category_id' => (int)$productData['category_id'],
                'sku_code' => $productData['sku_code'],
                'name' => $productData['name'],
                'slug' => $productData['slug'],
                'gender' => $productData['gender'] ?? 'unisex',
                'original_price' => (float)$productData['original_price'],
                'sale_price' => (float)$productData['sale_price'],
                'short_desc' => $productData['short_desc'] ?? '',
                'description' => $productData['description'] ?? '',
                'material' => $productData['material'] ?? '',
                'thumbnail' => $productData['thumbnail'],
                'is_featured' => (int)($productData['is_featured'] ?? 0),
                'is_flash_sale' => (int)($productData['is_flash_sale'] ?? 0),
                'status' => (int)($productData['status'] ?? 1),
                'id' => $id
            ]);

            if (!empty($variants)) {
                $delStmt = $this->db->prepare("DELETE FROM product_variants WHERE product_id = :pid");
                $delStmt->execute(['pid' => $id]);
                $this->saveVariantsForProduct($id, $productData['sku_code'], $variants);
            }

            $this->db->commit();
            return true;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Lưu danh sách các biến thể kích cỡ và màu sắc của sản phẩm
     */
    private function saveVariantsForProduct(int $productId, string $baseSku, array $variants): void
    {
        $stmt = $this->db->prepare(
            "INSERT INTO product_variants (product_id, variant_sku, color_name, color_hex, size_number, stock_qty)
             VALUES (:product_id, :variant_sku, :color_name, :color_hex, :size_number, :stock_qty)"
        );

        foreach ($variants as $idx => $v) {
            $size = (int)($v['size_number'] ?? 40);
            $colorName = trim($v['color_name'] ?? 'Tiêu chuẩn SHD');
            $variantSku = strtoupper($baseSku . '-' . $size . '-' . ($idx + 1));
            $stmt->execute([
                'product_id' => $productId,
                'variant_sku' => $variantSku,
                'color_name' => $colorName,
                'color_hex' => $v['color_hex'] ?? '#2E3092',
                'size_number' => $size,
                'stock_qty' => max(0, (int)($v['stock_qty'] ?? 10))
            ]);
        }
    }

    /**
     * Xóa mẫu giày khỏi cơ sở dữ liệu
     */
    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM products WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
