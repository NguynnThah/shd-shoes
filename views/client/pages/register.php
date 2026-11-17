<?php
/**
 * Trang đăng ký tài khoản khách hàng mới (views/client/pages/register.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container" style="max-width:540px;">
        <div class="card-box">
            <div style="text-align:center; margin-bottom:22px;">
                <h2 style="color:var(--shd-primary); margin-bottom:6px;">Đăng ký thành viên SHD Shoes</h2>
                <p style="font-size:0.9rem; color:var(--shd-muted);">Trở thành thành viên SHD để theo dõi đơn mua giày và nhận mã giảm giá</p>
            </div>

            <form method="POST" action="index.php?page=register" data-validate="true">
                <div class="form-group">
                    <label>Họ và tên đầy đủ (*)</label>
                    <input type="text" name="full_name" class="form-control" placeholder="Nhập họ và tên của bạn" required>
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div class="form-group">
                        <label>Địa chỉ Email (*)</label>
                        <input type="email" name="email" class="form-control" placeholder="email@domain.com" required>
                    </div>
                    <div class="form-group">
                        <label>Số điện thoại (*)</label>
                        <input type="text" name="phone" class="form-control" placeholder="0901234567" required>
                    </div>
                </div>

                <div class="form-group">
                    <label>Địa chỉ nhận giày mặc định</label>
                    <input type="text" name="address" class="form-control" placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố">
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                    <div class="form-group">
                        <label>Mật khẩu (*)</label>
                        <input type="password" name="password" class="form-control" placeholder="Tối thiểu 6 ký tự" required>
                    </div>
                    <div class="form-group">
                        <label>Nhập lại mật khẩu (*)</label>
                        <input type="password" name="confirm_password" class="form-control" placeholder="Xác nhận mật khẩu" required>
                    </div>
                </div>

                <button type="submit" class="btn btn-accent btn-block" style="margin-top:8px;">Tạo tài khoản mới</button>
            </form>

            <p style="text-align:center; margin-top:18px; font-size:0.92rem;">
                Đã có tài khoản? <a href="index.php?page=login" style="color:var(--shd-primary); font-weight:700;">Đăng nhập ngay</a>
            </p>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
