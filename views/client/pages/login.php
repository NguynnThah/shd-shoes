<?php
/**
 * Trang đăng nhập tài khoản khách hàng và quản trị viên (views/client/pages/login.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container" style="max-width:480px;">
        <div class="card-box">
            <div style="text-align:center; margin-bottom:22px;">
                <h2 style="color:var(--shd-primary); margin-bottom:6px;">Đăng nhập tài khoản SHD</h2>
                <p style="font-size:0.9rem; color:var(--shd-muted);">Quản lý đơn hàng, lưu địa chỉ giao giày và nhận ưu đãi thành viên</p>
            </div>

            <form method="POST" action="index.php?page=login<?= !empty($_GET['redirect']) ? '&amp;redirect=' . urlencode($_GET['redirect']) : '' ?>">
                <div class="form-group">
                    <label>Địa chỉ Email (*)</label>
                    <input type="email" name="email" class="form-control" placeholder="Ví dụ: admin@shdshoes.vn" required>
                </div>

                <div class="form-group">
                    <label>Mật khẩu (*)</label>
                    <input type="password" name="password" class="form-control" placeholder="Nhập mật khẩu (mặc định mẫu: 123456)" required>
                </div>

                <button type="submit" class="btn btn-accent btn-block" style="margin-top:10px;">Đăng nhập ngay</button>
            </form>

            <div style="margin-top:20px; padding-top:16px; border-top:1px solid var(--shd-border); font-size:0.86rem; color:var(--shd-muted);">
                <p style="margin-bottom:6px;"><strong>Tài khoản dùng thử có sẵn trong SQL:</strong></p>
                <p>- Quản trị viên SHD Admin: <code>admin@shdshoes.vn</code> / Mật khẩu: <code>123456</code></p>
                <p>- Khách hàng mẫu: <code>hoang.nguyen@gmail.com</code> / Mật khẩu: <code>123456</code></p>
            </div>

            <p style="text-align:center; margin-top:18px; font-size:0.92rem;">
                Chưa có tài khoản? <a href="index.php?page=register" style="color:var(--shd-primary); font-weight:700;">Đăng ký thành viên mới</a>
            </p>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
