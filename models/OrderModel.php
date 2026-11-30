<?php
/**
 * Mô hình xử lý đơn đặt hàng, trừ tồn kho an toàn và thống kê doanh thu (OrderModel.php)
 */

class OrderModel
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Tạo đơn hàng mới và trừ tồn kho theo từng cỡ giày trong một giao dịch an toàn (Transaction)
     */
    public function createOrder(array $orderData, array $cartItems): string
    {
        $this->db->beginTransaction();
        try {
            $orderCode = 'SHD-' . date('ymd') . strtoupper(substr(bin2hex(random_bytes(2)), 0, 4));

            $sql = "INSERT INTO orders (
                        order_code, user_id, customer_name, customer_phone, customer_email,
                        shipping_address, order_note, subtotal_amount, shipping_fee,
                        discount_amount, coupon_code, total_amount, payment_method,
                        payment_status, order_status
                    ) VALUES (
                        :order_code, :user_id, :customer_name, :customer_phone, :customer_email,
                        :shipping_address, :order_note, :subtotal_amount, :shipping_fee,
                        :discount_amount, :coupon_code, :total_amount, :payment_method,
                        'unpaid', 'pending'
                    )";

            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                'order_code' => $orderCode,
                'user_id' => $orderData['user_id'] ?? null,
                'customer_name' => $orderData['customer_name'],
                'customer_phone' => $orderData['customer_phone'],
                'customer_email' => $orderData['customer_email'] ?? '',
                'shipping_address' => $orderData['shipping_address'],
                'order_note' => $orderData['order_note'] ?? '',
                'subtotal_amount' => (float)$orderData['subtotal_amount'],
                'shipping_fee' => (float)$orderData['shipping_fee'],
                'discount_amount' => (float)$orderData['discount_amount'],
                'coupon_code' => $orderData['coupon_code'] ?? null,
                'total_amount' => (float)$orderData['total_amount'],
                'payment_method' => $orderData['payment_method'] ?? 'cod'
            ]);

            $orderId = (int)$this->db->lastInsertId();

            $itemStmt = $this->db->prepare(
                "INSERT INTO order_items (
                    order_id, product_id, variant_id, product_name, product_thumbnail,
                    color_name, size_number, unit_price, quantity, line_total
                ) VALUES (
                    :order_id, :product_id, :variant_id, :product_name, :product_thumbnail,
                    :color_name, :size_number, :unit_price, :quantity, :line_total
                )"
            );

            $stockStmt = $this->db->prepare(
                "UPDATE product_variants
                 SET stock_qty = GREATEST(0, stock_qty - :qty), sold_qty = sold_qty + :qty2
                 WHERE id = :vid"
            );

            foreach ($cartItems as $item) {
                $qty = max(1, (int)$item['quantity']);
                $price = (float)$item['price'];
                $itemStmt->execute([
                    'order_id' => $orderId,
                    'product_id' => (int)$item['product_id'],
                    'variant_id' => !empty($item['variant_id']) ? (int)$item['variant_id'] : null,
                    'product_name' => $item['name'],
                    'product_thumbnail' => $item['thumbnail'],
                    'color_name' => $item['color_name'] ?? 'Tiêu chuẩn SHD',
                    'size_number' => (int)($item['size_number'] ?? 40),
                    'unit_price' => $price,
                    'quantity' => $qty,
                    'line_total' => $price * $qty
                ]);

                if (!empty($item['variant_id'])) {
                    $stockStmt->execute([
                        'qty' => $qty,
                        'qty2' => $qty,
                        'vid' => (int)$item['variant_id']
                    ]);
                }
            }

            if (!empty($orderData['coupon_code'])) {
                $cpStmt = $this->db->prepare("UPDATE coupons SET used_count = used_count + 1 WHERE code = :code");
                $cpStmt->execute(['code' => $orderData['coupon_code']]);
            }

            $this->db->commit();
            return $orderCode;
        } catch (Exception $e) {
            $this->db->rollBack();
            throw $e;
        }
    }

    /**
     * Tra cứu đơn hàng bằng mã đơn hoặc số điện thoại
     */
    public function findByCodeOrPhone(string $orderCode, string $phone = ''): ?array
    {
        $sql = "SELECT * FROM orders WHERE order_code = :code";
        $params = ['code' => trim($orderCode)];
        if ($phone !== '') {
            $sql .= " AND customer_phone = :phone";
            $params['phone'] = trim($phone);
        }
        $sql .= " LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $order = $stmt->fetch();
        if (!$order) {
            return null;
        }
        $order['items'] = $this->getOrderItems((int)$order['id']);
        return $order;
    }

    /**
     * Lấy chi tiết đơn hàng theo ID
     */
    public function getById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM orders WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $order = $stmt->fetch();
        if (!$order) {
            return null;
        }
        $order['items'] = $this->getOrderItems($id);
        return $order;
    }

    /**
     * Lấy danh sách đôi giày trong một đơn hàng
     */
    public function getOrderItems(int $orderId): array
    {
        $stmt = $this->db->prepare("SELECT * FROM order_items WHERE order_id = :oid ORDER BY id ASC");
        $stmt->execute(['oid' => $orderId]);
        return $stmt->fetchAll();
    }

    /**
     * Lấy lịch sử đơn hàng của một khách hàng cụ thể
     */
    public function getOrdersByUserId(int $userId): array
    {
        $stmt = $this->db->prepare("SELECT * FROM orders WHERE user_id = :uid ORDER BY id DESC");
        $stmt->execute(['uid' => $userId]);
        return $stmt->fetchAll();
    }

    /**
     * Lấy danh sách toàn bộ đơn hàng cho trang quản trị SHD Admin (có lọc theo trạng thái)
     */
    public function getAllForAdmin(string $statusFilter = ''): array
    {
        if ($statusFilter !== '' && in_array($statusFilter, ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'], true)) {
            $stmt = $this->db->prepare("SELECT * FROM orders WHERE order_status = :st ORDER BY id DESC");
            $stmt->execute(['st' => $statusFilter]);
            return $stmt->fetchAll();
        }
        return $this->db->query("SELECT * FROM orders ORDER BY id DESC")->fetchAll();
    }

    /**
     * Cập nhật trạng thái đơn hàng và trạng thái thanh toán từ trang quản trị
     */
    public function updateStatus(int $id, string $orderStatus, string $paymentStatus): bool
    {
        $stmt = $this->db->prepare(
            "UPDATE orders SET order_status = :ost, payment_status = :pst WHERE id = :id"
        );
        return $stmt->execute([
            'ost' => $orderStatus,
            'pst' => $paymentStatus,
            'id' => $id
        ]);
    }

    /**
     * Thống kê tổng quan cho Dashboard SHD Admin
     */
    public function getDashboardStats(): array
    {
        $totalRevenue = (float)$this->db->query("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE order_status != 'cancelled'")->fetchColumn();
        $totalOrders = (int)$this->db->query("SELECT COUNT(*) FROM orders")->fetchColumn();
        $pendingOrders = (int)$this->db->query("SELECT COUNT(*) FROM orders WHERE order_status = 'pending'")->fetchColumn();
        $totalProducts = (int)$this->db->query("SELECT COUNT(*) FROM products")->fetchColumn();
        $totalCustomers = (int)$this->db->query("SELECT COUNT(*) FROM users WHERE role = 'customer'")->fetchColumn();

        return [
            'total_revenue' => $totalRevenue,
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'total_products' => $totalProducts,
            'total_customers' => $totalCustomers
        ];
    }
}
