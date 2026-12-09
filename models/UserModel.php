<?php
/**
 * Mô hình quản lý tài khoản khách hàng, quản trị viên và tin nhắn liên hệ (UserModel.php)
 */

class UserModel
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * Tìm kiếm tài khoản theo địa chỉ thư điện tử
     */
    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE email = :email LIMIT 1");
        $stmt->execute(['email' => trim($email)]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    /**
     * Tìm kiếm tài khoản theo mã định danh
     */
    public function getById(int $id): ?array
    {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE id = :id LIMIT 1");
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    /**
     * Đăng ký tài khoản khách hàng mới
     */
    public function registerCustomer(array $data): int
    {
        $sql = "INSERT INTO users (full_name, email, phone, password_hash, address, role, status)
                VALUES (:full_name, :email, :phone, :password_hash, :address, 'customer', 1)";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'full_name' => $data['full_name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'password_hash' => password_hash($data['password'], PASSWORD_DEFAULT),
            'address' => $data['address'] ?? ''
        ]);
        return (int)$this->db->lastInsertId();
    }

    /**
     * Cập nhật thông tin hồ sơ cá nhân của người dùng
     */
    public function updateProfile(int $userId, array $data): bool
    {
        $sql = "UPDATE users SET full_name = :full_name, phone = :phone, address = :address WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            'full_name' => $data['full_name'],
            'phone' => $data['phone'],
            'address' => $data['address'],
            'id' => $userId
        ]);
    }

    /**
     * Xác thực mật khẩu an toàn và tự động nâng cấp mã băm sang chuẩn Bcrypt mới nhất
     */
    public function verifyPassword(array $user, string $plainPassword): bool
    {
        $stored = (string)($user['password_hash'] ?? '');
        if ($stored === '') {
            return false;
        }

        if (strpos($stored, 'sha256:') === 0) {
            $expected = substr($stored, 7);
            $actual = hash('sha256', $plainPassword);
            if (hash_equals($expected, $actual)) {
                $this->updatePassword((int)$user['id'], $plainPassword);
                return true;
            }
            return false;
        }

        return password_verify($plainPassword, $stored);
    }

    /**
     * Đổi mật khẩu tài khoản
     */
    public function updatePassword(int $userId, string $newPassword): bool
    {
        $stmt = $this->db->prepare("UPDATE users SET password_hash = :hash WHERE id = :id");
        return $stmt->execute([
            'hash' => password_hash($newPassword, PASSWORD_DEFAULT),
            'id' => $userId
        ]);
    }

    /**
     * Lấy danh sách toàn bộ thành viên cho trang quản trị SHD Admin
     */
    public function getAllForAdmin(): array
    {
        $sql = "SELECT u.*, COUNT(o.id) AS order_count, COALESCE(SUM(o.total_amount), 0) AS total_spent
                FROM users u
                LEFT JOIN orders o ON o.user_id = u.id AND o.order_status != 'cancelled'
                GROUP BY u.id
                ORDER BY u.id DESC";
        return $this->db->query($sql)->fetchAll();
    }

    /**
     * Khóa hoặc mở khóa tài khoản người dùng từ trang quản trị
     */
    public function toggleStatus(int $userId): bool
    {
        $stmt = $this->db->prepare("UPDATE users SET status = IF(status = 1, 0, 1) WHERE id = :id AND role != 'admin'");
        return $stmt->execute(['id' => $userId]);
    }

    /**
     * Lưu tin nhắn liên hệ từ khách hàng gửi tại trang Liên hệ
     */
    public function saveContactMessage(array $data): bool
    {
        $sql = "INSERT INTO contacts (full_name, email, phone, subject, message)
                VALUES (:full_name, :email, :phone, :subject, :message)";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            'full_name' => $data['full_name'],
            'email' => $data['email'],
            'phone' => $data['phone'],
            'subject' => $data['subject'],
            'message' => $data['message']
        ]);
    }
}
