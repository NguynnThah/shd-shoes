<?php
/**
 * Khung đầu trang giao diện khách hàng SHD Shoes (views/client/layouts/header.php)
 * Thiết kế theo bố cục ND Shoes kết hợp bảng màu logo SHD
 */
$currentPage = $_GET['page'] ?? 'home';
$cartCount = getCartCount();
$cartItemsDrawer = getCartItems();
$cartSubtotalDrawer = getCartSubtotal();
$loggedUser = currentUser();
$flashMsg = getFlash();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($pageTitle ?? APP_NAME) ?></title>
    <link rel="stylesheet" href="assets/css/main.css">
    <link rel="stylesheet" href="assets/css/responsive.css">
</head>
<body>
    <!-- Thanh thông báo đầu trang -->
    <div class="topbar">
        <div class="container topbar-inner">
            <div>Miễn phí vận chuyển toàn quốc cho đơn từ <?= formatCurrency(FREE_SHIPPING_THRESHOLD) ?> | Đổi cỡ giày miễn phí 30 ngày</div>
            <div class="topbar-links">
                <span>Hotline: <strong><?= e(STORE_HOTLINE) ?></strong></span>
                <a href="index.php?page=order-tracking">Tra cứu đơn hàng</a>
                <?php if (isAdmin()): ?>
                    <a href="admin.php" style="color:#FDE2E3; font-weight:700;">Vào trang Quản trị SHD Admin</a>
                <?php endif; ?>
            </div>
        </div>
    </div>

    <!-- Thanh Header chính -->
    <header class="site-header">
        <div class="container header-main">
            <a href="index.php" class="brand-logo" title="Trang chủ SHD Shoes">
                <img src="assets/brand/shd-logo.png" alt="Logo thương hiệu giày SHD">
            </a>

            <div class="header-search">
                <form method="GET" action="index.php">
                    <input type="hidden" name="page" value="products">
                    <input type="text" name="keyword" value="<?= e($_GET['keyword'] ?? '') ?>" placeholder="Tìm giày chạy bộ, bóng rổ, leo núi SHD...">
                    <button type="submit">Tìm kiếm</button>
                </form>
            </div>

            <div class="header-actions">
                <?php if ($loggedUser): ?>
                    <a href="index.php?page=profile" class="header-action-item">
                        <span class="action-text"><?= e($loggedUser['full_name']) ?></span>
                    </a>
                <?php else: ?>
                    <a href="index.php?page=login" class="header-action-item">
                        <span class="action-text">Tài khoản</span>
                    </a>
                <?php endif; ?>

                <button type="button" class="header-action-item" onclick="openShdCartDrawer()">
                    <span class="action-text">Giỏ hàng</span>
                    <span class="cart-badge"><?= $cartCount ?></span>
                </button>

                <button type="button" class="mobile-menu-toggle" id="shdMobileMenuBtn">
                    Menu
                </button>
            </div>
        </div>

        <!-- Thanh điều hướng danh mục chuẩn ND Shoes -->
        <nav class="header-nav" id="shdHeaderNav">
            <div class="container">
                <ul class="nav-list">
                    <li><a href="index.php" class="<?= $currentPage === 'home' ? 'active' : '' ?>">Trang chủ</a></li>
                    <li><a href="index.php?page=products" class="<?= ($currentPage === 'products' && empty($_GET['gender']) && empty($_GET['category_id'])) ? 'active' : '' ?>">Tất cả giày SHD</a></li>
                    <li><a href="index.php?page=products&amp;gender=nam" class="<?= (($_GET['gender'] ?? '') === 'nam') ? 'active' : '' ?>">Giày nam</a></li>
                    <li><a href="index.php?page=products&amp;gender=nu" class="<?= (($_GET['gender'] ?? '') === 'nu') ? 'active' : '' ?>">Giày nữ</a></li>
                    <?php if (!empty($categories)): ?>
                        <?php foreach ($categories as $cat): ?>
                            <li>
                                <a href="index.php?page=products&amp;category_id=<?= (int)$cat['id'] ?>" class="<?= ((int)($_GET['category_id'] ?? 0) === (int)$cat['id']) ? 'active' : '' ?>">
                                    <?= e($cat['name']) ?>
                                </a>
                            </li>
                        <?php endforeach; ?>
                    <?php endif; ?>
                    <li><a href="index.php?page=order-tracking" class="<?= $currentPage === 'order-tracking' ? 'active' : '' ?>">Kiểm tra đơn</a></li>
                    <li><a href="index.php?page=contact" class="<?= $currentPage === 'contact' ? 'active' : '' ?>">Liên hệ</a></li>
                </ul>
            </div>
        </nav>
    </header>

    <!-- Lớp phủ dùng chung an toàn tuyệt đối (Không gây lỗi đen/xám màn hình) -->
    <div class="shd-overlay" id="shdGlobalOverlay"></div>

    <!-- Ngăn kéo giỏ hàng trượt ngang (Mini Cart Drawer) -->
    <aside class="shd-drawer" id="shdCartDrawer" aria-label="Giỏ hàng nhanh">
        <div class="drawer-header">
            <strong>Giỏ hàng SHD (<?= $cartCount ?> đôi)</strong>
            <button type="button" class="btn btn-sm btn-accent" onclick="closeAllShdOverlays()">Đóng</button>
        </div>
        <div class="drawer-body">
            <?php if (empty($cartItemsDrawer)): ?>
                <p style="text-align:center; color:var(--shd-muted); padding:32px 0;">Giỏ hàng của bạn đang trống. Hãy chọn mẫu giày yêu thích nhé!</p>
            <?php else: ?>
                <?php foreach ($cartItemsDrawer as $key => $item): ?>
                    <div style="display:flex; gap:12px; padding-bottom:14px; margin-bottom:14px; border-bottom:1px solid var(--shd-border); align-items:center;">
                        <img src="<?= e($item['thumbnail']) ?>" alt="<?= e($item['name']) ?>" style="width:64px; height:64px; object-fit:contain; background:var(--shd-surface); border-radius:8px; padding:4px;">
                        <div style="flex:1;">
                            <a href="index.php?page=product-detail&amp;id=<?= (int)$item['product_id'] ?>" style="font-weight:700; font-size:0.9rem; display:block;">
                                <?= e($item['name']) ?>
                            </a>
                            <span style="font-size:0.8rem; color:var(--shd-muted);">Màu: <?= e($item['color_name']) ?> | Cỡ: <?= (int)$item['size_number'] ?></span>
                            <div style="font-weight:700; color:var(--shd-accent); font-size:0.9rem;">
                                <?= (int)$item['quantity'] ?> x <?= formatCurrency($item['price']) ?>
                            </div>
                        </div>
                        <a href="index.php?page=cart-remove&amp;key=<?= urlencode($key) ?>" style="color:var(--shd-accent); font-size:0.82rem; font-weight:600;">Xóa</a>
                    </div>
                <?php endforeach; ?>
            <?php endif; ?>
        </div>
        <div class="drawer-footer">
            <div style="display:flex; justify-content:space-between; margin-bottom:14px; font-weight:800; font-size:1.05rem;">
                <span>Tạm tính:</span>
                <span style="color:var(--shd-accent);"><?= formatCurrency($cartSubtotalDrawer) ?></span>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                <a href="index.php?page=cart" class="btn btn-outline">Xem giỏ hàng</a>
                <a href="index.php?page=checkout" class="btn btn-accent">Thanh toán</a>
            </div>
        </div>
    </aside>

    <!-- Cửa sổ bảng quy đổi kích cỡ chân SHD -->
    <div class="shd-modal" id="shdSizeGuideModal">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--shd-border); padding-bottom:12px;">
            <h3 style="color:var(--shd-primary);">Bảng quy đổi kích cỡ giày chuẩn SHD</h3>
            <button type="button" class="btn btn-sm btn-accent" onclick="closeAllShdOverlays()">Đóng</button>
        </div>
        <p style="font-size:0.9rem; color:var(--shd-muted); margin-bottom:14px;">Đo chiều dài từ gót chân đến đầu ngón chân dài nhất (cm) để chọn cỡ giày vừa vặn nhất:</p>
        <div class="table-responsive">
            <table class="shd-table">
                <thead>
                    <tr>
                        <th>Cỡ giày SHD</th>
                        <th>Chiều dài bàn chân (cm)</th>
                        <th>Phân loại phổ biến</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td><strong>Cỡ 36 - 37</strong></td><td>22.5 cm - 23.5 cm</td><td>Giày nữ tiêu chuẩn</td></tr>
                    <tr><td><strong>Cỡ 38 - 39</strong></td><td>24.0 cm - 24.5 cm</td><td>Giày nữ / Nam chân nhỏ</td></tr>
                    <tr><td><strong>Cỡ 40 - 41</strong></td><td>25.0 cm - 26.0 cm</td><td>Giày nam phổ thông</td></tr>
                    <tr><td><strong>Cỡ 42 - 43</strong></td><td>26.5 cm - 27.5 cm</td><td>Giày nam thể thao</td></tr>
                    <tr><td><strong>Cỡ 44</strong></td><td>28.0 cm - 28.5 cm</td><td>Giày nam cỡ lớn</td></tr>
                </tbody>
            </table>
        </div>
    </div>

    <?php if ($flashMsg): ?>
        <div class="container">
            <div class="flash-banner flash-<?= e($flashMsg['type']) ?>">
                <span><?= e($flashMsg['message']) ?></span>
            </div>
        </div>
    <?php endif; ?>
