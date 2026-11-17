<?php
/**
 * Tập hợp các hàm tiện ích dùng chung cho toàn bộ hệ thống website bán giày SHD
 */

/**
 * Làm sạch chuỗi hiển thị ra giao diện HTML để chống tấn công XSS
 */
function e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

/**
 * Làm sạch dữ liệu đầu vào từ người dùng gửi lên
 */
function sanitizeInput(?string $value): string
{
    return trim(strip_tags((string)$value));
}

/**
 * Định dạng số tiền sang chuẩn tiền tệ Việt Nam Đồng (ví dụ: 1.290.000₫)
 */
function formatCurrency($amount): string
{
    $number = is_numeric($amount) ? (float)$amount : 0;
    return number_format($number, 0, ',', '.') . '₫';
}

/**
 * Tính phần trăm giảm giá giữa giá gốc và giá khuyến mãi
 */
function calculateDiscountPercent($originalPrice, $salePrice): int
{
    $orig = (float)$originalPrice;
    $sale = (float)$salePrice;
    if ($orig <= 0 || $sale <= 0 || $sale >= $orig) {
        return 0;
    }
    return (int)round((($orig - $sale) / $orig) * 100);
}

/**
 * Chuyển đổi chuỗi tiếng Việt có dấu thành đường dẫn thân thiện (slug)
 */
function createSlug(string $str): string
{
    $str = mb_strtolower(trim($str), 'UTF-8');
    $vietnameseMap = [
        'a' => 'á|à|ả|ã|ạ|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ',
        'd' => 'đ',
        'e' => 'é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ',
        'i' => 'í|ì|ỉ|ĩ|ị',
        'o' => 'ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ',
        'u' => 'ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự',
        'y' => 'ý|ỳ|ỷ|ỹ|ỵ',
    ];
    foreach ($vietnameseMap as $nonAccent => $regex) {
        $str = preg_replace("/($regex)/u", $nonAccent, $str);
    }
    $str = preg_replace('/[^a-z0-9\s-]/', '', $str);
    $str = preg_replace('/[\s-]+/', '-', $str);
    return trim($str, '-');
}

/**
 * Lưu thông báo tạm thời vào phiên làm việc (Flash message)
 */
function setFlash(string $type, string $message): void
{
    $_SESSION['shd_flash'] = [
        'type' => $type,
        'message' => $message
    ];
}

/**
 * Lấy và xóa thông báo tạm thời từ phiên làm việc
 */
function getFlash(): ?array
{
    if (!empty($_SESSION['shd_flash'])) {
        $flash = $_SESSION['shd_flash'];
        unset($_SESSION['shd_flash']);
        return $flash;
    }
    return null;
}

/**
 * Lấy danh sách các đôi giày đang có trong giỏ hàng
 */
function getCartItems(): array
{
    if (!isset($_SESSION['shd_cart']) || !is_array($_SESSION['shd_cart'])) {
        $_SESSION['shd_cart'] = [];
    }
    return $_SESSION['shd_cart'];
}

/**
 * Đếm tổng số đôi giày đang có trong giỏ hàng
 */
function getCartCount(): int
{
    $total = 0;
    foreach (getCartItems() as $item) {
        $total += (int)($item['quantity'] ?? 0);
    }
    return $total;
}

/**
 * Tính tổng tiền tạm tính của giỏ hàng hiện tại
 */
function getCartSubtotal(): float
{
    $subtotal = 0;
    foreach (getCartItems() as $item) {
        $subtotal += (float)($item['price'] ?? 0) * (int)($item['quantity'] ?? 0);
    }
    return $subtotal;
}

/**
 * Trả về nhãn tên tiếng Việt và lớp màu hiển thị cho từng trạng thái đơn hàng
 */
function getOrderStatusInfo(string $status): array
{
    $map = [
        'pending' => ['label' => 'Chờ xác nhận', 'class' => 'badge-warning'],
        'confirmed' => ['label' => 'Đã xác nhận', 'class' => 'badge-info'],
        'shipping' => ['label' => 'Đang giao hàng', 'class' => 'badge-primary'],
        'completed' => ['label' => 'Giao thành công', 'class' => 'badge-success'],
        'cancelled' => ['label' => 'Đã hủy đơn', 'class' => 'badge-danger'],
    ];
    return $map[$status] ?? ['label' => 'Chờ xác nhận', 'class' => 'badge-warning'];
}

/**
 * Xử lý tải lên tệp hình ảnh sản phẩm hoặc ảnh đại diện an toàn
 */
function uploadImageFile(array $file, string $subFolder = 'products'): ?string
{
    if (empty($file['name']) || $file['error'] !== UPLOAD_ERR_OK) {
        return null;
    }

    $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'svg'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExts, true)) {
        return null;
    }

    $targetDir = ROOT_PATH . '/assets/uploads/' . trim($subFolder, '/');
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0775, true);
    }

    $newFileName = 'shd-' . date('YmdHis') . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
    $targetPath = $targetDir . '/' . $newFileName;

    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        return 'assets/uploads/' . trim($subFolder, '/') . '/' . $newFileName;
    }
    return null;
}

/**
 * Chuyển hướng trang an toàn và kết thúc thực thi
 */
function redirect(string $url): void
{
    header('Location: ' . $url);
    exit;
}
