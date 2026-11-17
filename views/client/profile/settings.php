<?php
/**
 * Trang cập nhật hồ sơ cá nhân và đổi mật khẩu của khách hàng (views/client/profile/settings.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container">
        <div class="catalog-layout">
            <aside class="filter-sidebar">
                <h3 style="color:var(--shd-primary); margin-bottom:12px;">Tài khoản SHD</h3>
                <div style="display:flex; flex-direction:column; gap:8px;">
                    <a href="index.php?page=profile" class="btn btn-outline btn-sm">Tổng quan tài khoản</a>
                    <a href="index.php?page=profile-orders" class="btn btn-outline btn-sm">Lịch sử đơn mua giày</a>
                    <a href="index.php?page=profile-settings" class="btn btn-primary btn-sm">Cập nhật hồ sơ &amp; Mật khẩu</a>
                    <a href="index.php?page=logout" class="btn btn-outline btn-sm" style="color:var(--shd-accent); border-color:var(--shd-accent);">Đăng xuất</a>
                </div>
            </aside>

            <div style="display:flex; flex-direction:column; gap:24px;">
                <div class="card-box">
                    <h3 style="color:var(--shd-primary); margin-bottom:16px;">Cập nhật thông tin nhận hàng</h3>
                    <form method="POST" action="index.php?page=profile-settings">
                        <input type="hidden" name="action_type" value="profile">
                        <div class="form-group">
                            <label>Họ và tên</label>
                            <input type="text" name="full_name" class="form-control" value="<?= e($user['full_name']) ?>" required>
                        </div>
                        <div class="form-group">
                            <label>Số điện thoại</label>
                            <input type="text" name="phone" class="form-control" value="<?= e($user['phone']) ?>" required>
                        </div>
                        <div class="form-group">
                            <label>Địa chỉ nhận giày mặc định</label>
                            <input type="text" name="address" class="form-control" value="<?= e($user['address']) ?>">
                        </div>
                        <button type="submit" class="btn btn-primary">Lưu thông tin</button>
                    </form>
                </div>

                <div class="card-box">
                    <h3 style="color:var(--shd-primary); margin-bottom:16px;">Đổi mật khẩu bảo mật</h3>
                    <form method="POST" action="index.php?page=profile-settings">
                        <input type="hidden" name="action_type" value="password">
                        <div class="form-group">
                            <label>Mật khẩu mới (tối thiểu 6 ký tự)</label>
                            <input type="password" name="new_password" class="form-control" required>
                        </div>
                        <button type="submit" class="btn btn-accent">Cập nhật mật khẩu</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
