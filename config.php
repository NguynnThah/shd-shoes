<?php
/**
 * Tệp khởi tạo cấu hình trung tâm của hệ thống website bán giày SHD
 * Nạp biến môi trường từ tệp .env, khởi tạo phiên làm việc và kiểm tra kết nối SQL bắt buộc
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

date_default_timezone_set('Asia/Ho_Chi_Minh');

define('ROOT_PATH', __DIR__);

/**
 * Hàm đọc tệp .env và nạp vào biến môi trường của hệ thống
 */
function loadEnvFile(string $filePath): array
{
    $envVars = [];
    if (!file_exists($filePath)) {
        return $envVars;
    }

    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) {
            continue;
        }
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $key = trim($parts[0]);
            $value = trim($parts[1]);
            $value = trim($value, "\"'");
            $envVars[$key] = $value;
            $_ENV[$key] = $value;
        }
    }
    return $envVars;
}

$env = loadEnvFile(ROOT_PATH . '/.env');

// Định nghĩa các hằng số cấu hình cơ sở dữ liệu và cửa hàng SHD
define('APP_NAME', $env['APP_NAME'] ?? 'SHD Shoes - Đỉnh cao giày thể thao');
define('APP_DEBUG', ($env['APP_DEBUG'] ?? 'true') === 'true');
define('DB_HOST', $env['DB_HOST'] ?? '127.0.0.1');
define('DB_PORT', $env['DB_PORT'] ?? '3306');
define('DB_NAME', $env['DB_NAME'] ?? 'shd_shoes');
define('DB_USER', $env['DB_USER'] ?? 'root');
define('DB_PASS', $env['DB_PASS'] ?? '');
define('DB_CHARSET', $env['DB_CHARSET'] ?? 'utf8mb4');

define('STORE_HOTLINE', $env['STORE_HOTLINE'] ?? '1900 6868');
define('STORE_EMAIL', $env['STORE_EMAIL'] ?? 'cskh@shdshoes.vn');
define('STORE_ADDRESS', $env['STORE_ADDRESS'] ?? '128 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh');
define('FREE_SHIPPING_THRESHOLD', (float)($env['FREE_SHIPPING_THRESHOLD'] ?? 500000));
define('DEFAULT_SHIPPING_FEE', (float)($env['DEFAULT_SHIPPING_FEE'] ?? 30000));

// Nạp các tệp bổ trợ cốt lõi
require_once ROOT_PATH . '/includes/functions.php';
require_once ROOT_PATH . '/includes/auth_middleware.php';
require_once ROOT_PATH . '/models/Database.php';

// Xử lý yêu cầu tự động khởi tạo cơ sở dữ liệu từ màn hình thông báo lỗi SQL (nếu người dùng bấm nút)
if (isset($_POST['shd_auto_import_sql']) && $_POST['shd_auto_import_sql'] === '1') {
    $importResult = Database::autoImportSqlFile(ROOT_PATH . '/database/shd_shoes.sql');
    if ($importResult['success']) {
        header('Location: ' . strtok($_SERVER['REQUEST_URI'], '?'));
        exit;
    } else {
        $dbAutoImportError = $importResult['message'];
    }
}

// Chốt chặn bắt buộc: Kiểm tra kết nối SQL và sự tồn tại của các bảng dữ liệu trước khi cho phép hiển thị website
$dbStatus = Database::verifyReadyState();
if (!$dbStatus['connected'] || !$dbStatus['tables_ready']) {
    http_response_code(503);
    if (defined('SHD_IS_API') && SHD_IS_API) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'ok' => false,
            'error' => $dbStatus['message'] ?? 'Chưa kết nối được cơ sở dữ liệu MySQL.'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }
    require_once ROOT_PATH . '/views/errors/db-error.php';
    exit;
}
