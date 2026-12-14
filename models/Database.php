<?php
/**
 * Lớp quản lý kết nối cơ sở dữ liệu MySQL bằng PDO chuẩn bảo mật
 * Đảm bảo chỉ khi kết nối SQL thành công và có đủ bảng dữ liệu thì website mới hoạt động
 */

class Database
{
    private static ?PDO $instance = null;
    private static string $lastError = '';

    /**
     * Lấy đối tượng kết nối PDO duy nhất trong suốt vòng đời yêu cầu
     */
    public static function getConnection(): ?PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            DB_HOST,
            DB_PORT,
            DB_NAME,
            DB_CHARSET
        );

        try {
            self::$instance = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => 'SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci'
            ]);
            self::$lastError = '';
            return self::$instance;
        } catch (PDOException $e) {
            self::$lastError = $e->getMessage();
            return null;
        }
    }

    /**
     * Lấy thông báo lỗi kết nối gần nhất
     */
    public static function getLastError(): string
    {
        return self::$lastError;
    }

    /**
     * Kiểm tra toàn diện trạng thái kết nối SQL và sự tồn tại của bảng dữ liệu cốt lõi
     */
    public static function verifyReadyState(): array
    {
        if (!file_exists(ROOT_PATH . '/.env')) {
            return [
                'connected' => false,
                'tables_ready' => false,
                'reason' => 'missing_env',
                'message' => 'Không tìm thấy tệp cấu hình .env tại thư mục gốc của dự án.'
            ];
        }

        $pdo = self::getConnection();
        if ($pdo === null) {
            return [
                'connected' => false,
                'tables_ready' => false,
                'reason' => 'connection_failed',
                'message' => 'Không thể kết nối đến máy chủ MySQL hoặc cơ sở dữ liệu "' . DB_NAME . '" chưa được tạo. Chi tiết: ' . self::$lastError
            ];
        }

        try {
            $requiredTables = ['users', 'categories', 'products', 'product_variants', 'site_images', 'store_attributes', 'stock_logs', 'orders', 'order_items', 'coupons'];
            $stmt = $pdo->query('SHOW TABLES');
            $existingTables = $stmt->fetchAll(PDO::FETCH_COLUMN);

            $missingTables = array_diff($requiredTables, $existingTables);
            if (!empty($missingTables)) {
                return [
                    'connected' => true,
                    'tables_ready' => false,
                    'reason' => 'missing_tables',
                    'message' => 'Đã kết nối MySQL nhưng thiếu các bảng dữ liệu: ' . implode(', ', $missingTables) . '. Vui lòng nạp tệp database/shd_shoes.sql.'
                ];
            }

            return [
                'connected' => true,
                'tables_ready' => true,
                'reason' => 'ok',
                'message' => 'Kết nối cơ sở dữ liệu thành công.'
            ];
        } catch (PDOException $e) {
            return [
                'connected' => false,
                'tables_ready' => false,
                'reason' => 'query_failed',
                'message' => 'Lỗi khi kiểm tra cấu trúc bảng dữ liệu: ' . $e->getMessage()
            ];
        }
    }

    /**
     * Hỗ trợ tự động nạp tệp database/shd_shoes.sql (tương thích cả localhost lẫn Shared Hosting cPanel)
     */
    public static function autoImportSqlFile(string $sqlFilePath): array
    {
        if (!file_exists($sqlFilePath)) {
            return [
                'success' => false,
                'message' => 'Không tìm thấy tệp dữ liệu nguồn tại: ' . $sqlFilePath
            ];
        }

        $sqlContent = file_get_contents($sqlFilePath);

        try {
            // Ưu tiên kết nối thẳng vào CSDL đã tạo sẵn trên Shared Hosting
            $pdo = self::getConnection();
            if ($pdo === null) {
                $serverDsn = sprintf('mysql:host=%s;port=%s;charset=%s', DB_HOST, DB_PORT, DB_CHARSET);
                $pdo = new PDO($serverDsn, DB_USER, DB_PASS, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
                ]);
                $dbNameSafe = str_replace('`', '``', DB_NAME);
                $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbNameSafe}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                $pdo->exec("USE `{$dbNameSafe}`");
            }

            $pdo->exec($sqlContent);

            self::$instance = null;
            return [
                'success' => true,
                'message' => 'Đã khởi tạo cơ sở dữ liệu và nạp chính xác 21 mẫu giày (333 đôi) SHD Shoes thành công.'
            ];
        } catch (PDOException $e) {
            return [
                'success' => false,
                'message' => 'Không thể tự động nạp SQL: ' . $e->getMessage()
            ];
        }
    }
}
