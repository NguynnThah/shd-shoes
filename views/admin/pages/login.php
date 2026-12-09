<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Đăng nhập Quản trị viên - SHD Admin</title>
    <link rel="stylesheet" href="assets/css/main.css?v=20261209">
    <link rel="stylesheet" href="assets/css/responsive.css?v=20261209">
    <style>
        body.login-shell {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            background: radial-gradient(circle at 80% 20%, #2B35B8 0%, #1E2270 50%, #111439 100%);
        }
        .admin-login-card {
            width: 100%;
            max-width: 440px;
            background: #FFFFFF;
            border-radius: 22px;
            padding: 36px 32px;
            box-shadow: 0 28px 60px -15px rgba(0, 0, 0, 0.35);
            border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .login-brand {
            text-align: center;
            margin-bottom: 26px;
        }
        .login-brand img {
            height: 64px;
            margin: 0 auto 14px;
        }
        .login-brand h1 {
            font-size: 1.4rem;
            color: var(--shd-primary);
            margin-bottom: 4px;
        }
        .login-brand p {
            font-size: 0.88rem;
            color: var(--shd-muted);
        }
        .login-alert {
            background: var(--shd-tint-red);
            color: #991B1B;
            border-left: 4px solid var(--shd-accent);
            padding: 12px 14px;
            border-radius: 10px;
            font-size: 0.86rem;
            font-weight: 600;
            margin-bottom: 18px;
        }
        .login-hint {
            margin-top: 20px;
            padding-top: 16px;
            border-top: 1px solid var(--shd-border);
            font-size: 0.82rem;
            color: var(--shd-muted);
            text-align: center;
        }
    </style>
</head>
<body class="login-shell">
    <div class="admin-login-card">
        <div class="login-brand">
            <img src="assets/brand/shd-logo.png" alt="Logo SHD">
            <h1>Đăng nhập SHD Admin</h1>
            <p>Khu vực quản trị danh mục, hình ảnh và kho giày SHD</p>
        </div>

        <?php if (!empty($loginError)): ?>
            <div class="login-alert"><?= e($loginError) ?></div>
        <?php endif; ?>

        <form method="POST" action="admin.php">
            <input type="hidden" name="shd_admin_login" value="1">
            <div class="form-group">
                <label for="adminEmail">Email quản trị viên</label>
                <input type="email" id="adminEmail" name="email" class="form-control" value="<?= e($_POST['email'] ?? 'admin@shdshoes.vn') ?>" placeholder="admin@shdshoes.vn" required>
            </div>
            <div class="form-group">
                <label for="adminPassword">Mật khẩu</label>
                <input type="password" id="adminPassword" name="password" class="form-control" placeholder="Nhập mật khẩu quản trị" required>
            </div>
            <button type="submit" class="btn btn-accent btn-block" style="margin-top: 8px;">
                Đăng nhập hệ thống quản trị
            </button>
        </form>

        <div class="login-hint">
            <p style="margin-bottom: 10px;">Tài khoản mặc định sau khi nạp SQL: <code>admin@shdshoes.vn</code> / <code>123456</code></p>
            <a href="index.php" style="color: var(--shd-primary); font-weight: 700;">&larr; Quay về trang bán hàng SHD</a>
        </div>
    </div>
</body>
</html>
