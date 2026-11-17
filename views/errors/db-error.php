<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Yêu cầu kết nối cơ sở dữ liệu SQL - SHD Shoes</title>
    <style>
        :root {
            --shd-primary: #2E3092;
            --shd-secondary: #232DB0;
            --shd-accent: #ED1B23;
            --shd-surface: #F8F9FC;
            --shd-text: #0F172A;
            --shd-muted: #475569;
        }
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background: linear-gradient(135deg, #EEF0FA 0%, #F8F9FC 55%, #FDE2E3 100%);
            color: var(--shd-text);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            line-height: 1.6;
        }
        .db-gate-card {
            background: #FFFFFF;
            max-width: 720px;
            width: 100%;
            border-radius: 16px;
            box-shadow: 0 20px 45px -15px rgba(46, 48, 146, 0.18);
            border: 1px solid #E2E8F0;
            overflow: hidden;
        }
        .db-gate-header {
            background: var(--shd-primary);
            color: #FFFFFF;
            padding: 28px 32px;
            display: flex;
            align-items: center;
            gap: 20px;
            border-bottom: 4px solid var(--shd-accent);
        }
        .db-gate-logo {
            background: #FFFFFF;
            padding: 8px 14px;
            border-radius: 10px;
            height: 58px;
            width: auto;
            object-fit: contain;
        }
        .db-gate-title h1 {
            font-size: 1.35rem;
            font-weight: 700;
            margin-bottom: 4px;
        }
        .db-gate-title p {
            font-size: 0.92rem;
            opacity: 0.9;
        }
        .db-gate-body {
            padding: 32px;
        }
        .alert-box {
            background: #FDE2E3;
            border-left: 4px solid var(--shd-accent);
            color: #991B1B;
            padding: 16px 20px;
            border-radius: 8px;
            margin-bottom: 24px;
            font-size: 0.95rem;
        }
        .alert-box strong {
            display: block;
            margin-bottom: 4px;
            color: var(--shd-accent);
        }
        .config-summary {
            background: var(--shd-surface);
            border: 1px solid #E2E8F0;
            border-radius: 10px;
            padding: 18px 20px;
            margin-bottom: 24px;
        }
        .config-summary h2 {
            font-size: 1rem;
            color: var(--shd-primary);
            margin-bottom: 12px;
        }
        .config-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 12px;
            font-size: 0.9rem;
        }
        .config-item span {
            display: block;
            color: var(--shd-muted);
            font-size: 0.8rem;
        }
        .config-item code {
            font-weight: 700;
            color: var(--shd-text);
        }
        .steps-list {
            margin-bottom: 28px;
            padding-left: 20px;
            color: var(--shd-muted);
            font-size: 0.95rem;
        }
        .steps-list li {
            margin-bottom: 8px;
        }
        .steps-list code {
            background: #EEF0FA;
            color: var(--shd-primary);
            padding: 2px 6px;
            border-radius: 4px;
            font-weight: 600;
        }
        .action-row {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 12px 22px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 0.95rem;
            cursor: pointer;
            text-decoration: none;
            border: none;
            transition: all 0.2s ease;
        }
        .btn-accent {
            background: var(--shd-accent);
            color: #FFFFFF;
        }
        .btn-accent:hover {
            background: #C81018;
        }
        .btn-primary {
            background: var(--shd-primary);
            color: #FFFFFF;
        }
        .btn-primary:hover {
            background: #1E2068;
        }
        @media (max-width: 600px) {
            .db-gate-header {
                flex-direction: column;
                text-align: center;
                padding: 20px;
            }
            .db-gate-body {
                padding: 20px;
            }
            .btn {
                width: 100%;
            }
        }
    </style>
</head>
<body>
    <div class="db-gate-card">
        <div class="db-gate-header">
            <img src="assets/brand/shd-logo.png" alt="Logo SHD" class="db-gate-logo">
            <div class="db-gate-title">
                <h1>Hệ thống yêu cầu kết nối cơ sở dữ liệu SQL</h1>
                <p>Website bán giày SHD chỉ hiển thị khi đã kết nối thành công với MySQL</p>
            </div>
        </div>
        <div class="db-gate-body">
            <div class="alert-box">
                <strong>Trạng thái kiểm tra kết nối hiện tại:</strong>
                <?= htmlspecialchars($dbStatus['message'] ?? 'Chưa kết nối được cơ sở dữ liệu SQL.', ENT_QUOTES, 'UTF-8') ?>
                <?php if (!empty($dbAutoImportError)): ?>
                    <br><br><strong>Chi tiết khi tự động nạp SQL:</strong> <?= htmlspecialchars($dbAutoImportError, ENT_QUOTES, 'UTF-8') ?>
                <?php endif; ?>
            </div>

            <div class="config-summary">
                <h2>Thông số cấu hình đang đọc từ tệp .env</h2>
                <div class="config-grid">
                    <div class="config-item">
                        <span>Máy chủ (DB_HOST)</span>
                        <code><?= htmlspecialchars(DB_HOST . ':' . DB_PORT, ENT_QUOTES, 'UTF-8') ?></code>
                    </div>
                    <div class="config-item">
                        <span>Tên CSDL (DB_NAME)</span>
                        <code><?= htmlspecialchars(DB_NAME, ENT_QUOTES, 'UTF-8') ?></code>
                    </div>
                    <div class="config-item">
                        <span>Tài khoản (DB_USER)</span>
                        <code><?= htmlspecialchars(DB_USER, ENT_QUOTES, 'UTF-8') ?></code>
                    </div>
                    <div class="config-item">
                        <span>Bảng mã (CHARSET)</span>
                        <code><?= htmlspecialchars(DB_CHARSET, ENT_QUOTES, 'UTF-8') ?></code>
                    </div>
                </div>
            </div>

            <ol class="steps-list">
                <li>Hãy khởi động dịch vụ <code>MySQL / MariaDB</code> trên máy của bạn (qua XAMPP, Laragon hoặc WAMP).</li>
                <li>Kiểm tra lại thông tin tài khoản và mật khẩu kết nối trong tệp <code>.env</code> ở thư mục gốc.</li>
                <li>Nhấn nút <strong>Tự động tạo cơ sở dữ liệu và nạp dữ liệu mẫu SHD</strong> bên dưới, hoặc nhập thủ công tệp <code>database/shd_shoes.sql</code> vào phpMyAdmin.</li>
            </ol>

            <div class="action-row">
                <form method="POST" action="">
                    <input type="hidden" name="shd_auto_import_sql" value="1">
                    <button type="submit" class="btn btn-accent">
                        Tự động tạo CSDL &amp; nạp dữ liệu mẫu SHD ngay
                    </button>
                </form>
                <a href="index.php" class="btn btn-primary">Kiểm tra lại kết nối SQL</a>
            </div>
        </div>
    </div>
</body>
</html>
