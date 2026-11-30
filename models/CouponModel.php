<?php
/**
 * Mô hình kiểm tra và quản lý mã giảm giá khuyến mãi (CouponModel.php)
 */

class CouponModel
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Kiểm tra mã giảm giá khách nhập và tính số tiền được giảm
     */
    public function validateAndCalculate(string $code, float $subtotal): array
    {
        $cleanCode = strtoupper(trim($code));
        $stmt = $this->db->prepare("SELECT * FROM coupons WHERE code = :code AND status = 1 LIMIT 1");
        $stmt->execute(['code' => $cleanCode]);
        $coupon = $stmt->fetch();

        if (!$coupon) {
            return ['valid' => false, 'discount' => 0, 'message' => 'Mã giảm giá không tồn tại hoặc đã ngừng áp dụng.'];
        }

        if (strtotime($coupon['expiry_date']) < strtotime(date('Y-m-d'))) {
            return ['valid' => false, 'discount' => 0, 'message' => 'Mã giảm giá này đã hết hạn sử dụng.'];
        }

        if ((int)$coupon['used_count'] >= (int)$coupon['usage_limit']) {
            return ['valid' => false, 'discount' => 0, 'message' => 'Mã giảm giá đã hết lượt sử dụng.'];
        }

        if ($subtotal < (float)$coupon['min_order_amount']) {
            return [
                'valid' => false,
                'discount' => 0,
                'message' => 'Đơn hàng cần đạt tối thiểu ' . formatCurrency($coupon['min_order_amount']) . ' để dùng mã này.'
            ];
        }

        $discount = 0;
        if ($coupon['discount_type'] === 'percent') {
            $discount = round($subtotal * ((float)$coupon['discount_value'] / 100));
        } else {
            $discount = (float)$coupon['discount_value'];
        }

        $discount = min($discount, $subtotal);

        return [
            'valid' => true,
            'code' => $coupon['code'],
            'discount' => $discount,
            'coupon' => $coupon,
            'message' => 'Áp dụng mã ' . $coupon['code'] . ' thành công: Giảm ' . formatCurrency($discount)
        ];
    }

    /**
     * Lấy danh sách mã giảm giá đang hoạt động để hiển thị ngoài trang chủ/giỏ hàng
     */
    public function getActiveCoupons(): array
    {
        return $this->db->query("SELECT * FROM coupons WHERE status = 1 ORDER BY id ASC")->fetchAll();
    }

    /**
     * Lấy toàn bộ mã giảm giá cho trang quản trị SHD Admin
     */
    public function getAllForAdmin(): array
    {
        return $this->db->query("SELECT * FROM coupons ORDER BY id DESC")->fetchAll();
    }

    /**
     * Tạo mới mã giảm giá từ trang quản trị
     */
    public function create(array $data): bool
    {
        $sql = "INSERT INTO coupons (code, title, discount_type, discount_value, min_order_amount, usage_limit, expiry_date, status)
                VALUES (:code, :title, :discount_type, :discount_value, :min_order_amount, :usage_limit, :expiry_date, :status)";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            'code' => strtoupper(trim($data['code'])),
            'title' => $data['title'],
            'discount_type' => $data['discount_type'] ?? 'fixed',
            'discount_value' => (float)$data['discount_value'],
            'min_order_amount' => (float)($data['min_order_amount'] ?? 0),
            'usage_limit' => (int)($data['usage_limit'] ?? 100),
            'expiry_date' => $data['expiry_date'],
            'status' => (int)($data['status'] ?? 1)
        ]);
    }

    /**
     * Xóa mã giảm giá
     */
    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM coupons WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
