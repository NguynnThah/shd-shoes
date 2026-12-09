<?php
/**
 * Cổng vào chính của hệ thống Quản trị viên SHD Admin trên Hosting (PHP + MySQL)
 * Bảo vệ bằng đăng nhập quản trị, đồng bộ 100% giao diện admin.html và kết nối trực tiếp MySQL
 */

require_once __DIR__ . '/config.php';
require_once ROOT_PATH . '/models/UserModel.php';
require_once ROOT_PATH . '/includes/store_bootstrap.php';

// Xử lý đăng xuất quản trị viên
if (isset($_GET['action']) && $_GET['action'] === 'logout') {
    unset($_SESSION['shd_user']);
    redirect('admin.php');
}

// Xử lý đăng nhập quản trị viên
$loginError = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['shd_admin_login'])) {
    $email = sanitizeInput($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    $userModel = new UserModel();
    $user = $userModel->findByEmail($email);

    if (!$user || !$userModel->verifyPassword($user, $password)) {
        $loginError = 'Email hoặc mật khẩu quản trị viên không chính xác.';
    } elseif ($user['role'] !== 'admin') {
        $loginError = 'Tài khoản này không có quyền truy cập vào khu vực quản trị SHD Admin.';
    } elseif ((int)$user['status'] === 0) {
        $loginError = 'Tài khoản quản trị này hiện đang bị tạm khóa.';
    } else {
        $_SESSION['shd_user'] = [
            'id' => (int)$user['id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
            'phone' => $user['phone'],
            'address' => $user['address'],
            'role' => $user['role']
        ];
        redirect('admin.php');
    }
}

// Nếu chưa đăng nhập Admin -> Hiển thị trang đăng nhập bảo mật chuẩn nhận diện SHD
if (!isAdmin()) {
    require ROOT_PATH . '/views/admin/pages/login.php';
    exit;
}

// Đã đăng nhập Admin -> Nạp toàn bộ dữ liệu thực tế từ MySQL (21 mẫu / 333 đôi, ảnh tiêu đề, đơn hàng)
$pdo = Database::getConnection();
$adminUser = currentUser();
$bootstrapJson = json_encode([
    'products' => shdFetchProductsFromDb($pdo, false),
    'siteImages' => shdFetchSiteImagesFromDb($pdo),
    'orders' => shdFetchOrdersFromDb($pdo)
], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SHD Admin - Quản Trị Danh Mục &amp; Kiểm Kho Giày SHD</title>
    <link rel="stylesheet" href="assets/css/main.css?v=20261209">
    <link rel="stylesheet" href="assets/css/admin.css?v=20261209">
    <link rel="stylesheet" href="assets/css/responsive.css?v=20261209">
</head>
<body class="admin-body">
    <div class="admin-wrapper">
        <!-- Thanh điều hướng dọc bên trái -->
        <aside class="admin-sidebar" id="shdAdminSidebar">
            <div class="admin-sidebar-brand">
                <img src="assets/brand/shd-logo.png" alt="Logo SHD">
                <span>SHD Admin</span>
            </div>

            <ul class="admin-nav" id="adminSidebarNav">
                <li class="admin-nav-label">1. Ghi chú &amp; Tổng quan</li>
                <li>
                    <a href="javascript:void(0)" class="active" data-admin-tab="tabNotes">
                        <span>Ghi chú danh mục &amp; Mã</span>
                    </a>
                </li>

                <li class="admin-nav-label">2. Quản lý tồn kho</li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabInventory">
                        <span>Danh mục giày | Tồn kho</span>
                    </a>
                </li>

                <li class="admin-nav-label">3. Đối chiếu &amp; Hình ảnh Web</li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabSiteImages">
                        <span>Cập nhật Hình ảnh Web</span>
                    </a>
                </li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabPhotoCheck">
                        <span>Ảnh đối chiếu</span>
                    </a>
                </li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabSoleCheck">
                        <span>Mẫu đế</span>
                    </a>
                </li>

                <li class="admin-nav-label">4. Vận hành bán hàng</li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabOrders">
                        <span>Đơn đặt hàng &amp; Hóa đơn</span>
                    </a>
                </li>
            </ul>
        </aside>

        <!-- Vùng nội dung chính bên phải -->
        <div class="admin-main">
            <header class="admin-topbar">
                <div style="display:flex; align-items:center; gap:14px;">
                    <button type="button" class="btn btn-sm btn-outline" id="shdAdminToggleBtn">Menu</button>
                    <strong style="color:var(--shd-primary); font-size:1.02rem;">Hệ thống Quản trị &amp; Kiểm kho SHD Shoes</strong>
                </div>

                <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                    <span class="badge badge-success">Đang kết nối MySQL</span>
                    <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.switchTab('tabSiteImages')">
                        Quản lý Hình ảnh Web
                    </button>
                    <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.resetOriginalData()">
                        Khôi phục kho gốc
                    </button>
                    <a href="index.php" class="btn btn-sm btn-outline" target="_blank">Xem trang Khách hàng</a>
                    <a href="admin.php?action=logout" class="btn btn-sm btn-accent">Đăng xuất</a>
                </div>
            </header>

            <main class="admin-content">
                <!-- 4 Thẻ chỉ số KPI tổng quan thực tế từ MySQL -->
                <div class="kpi-grid" id="adminKpiSummary"></div>

                <!-- TAB 1: GHI CHÚ DANH MỤC -->
                <section id="tabNotes" class="admin-tab-panel">
                    <div class="admin-page-header">
                        <div>
                            <h1>GHI CHÚ DANH MỤC</h1>
                            <p style="color:var(--eb-muted);">Chất liệu · mã đế · hướng dẫn kiểm hàng · Xin chào <?= e($adminUser['full_name'] ?? 'Admin') ?></p>
                        </div>
                        <button type="button" class="btn btn-primary btn-sm" onclick="SHDAdminApp.switchTab('tabInventory')">
                            Mở bảng Tồn kho 21 mẫu &rarr;
                        </button>
                    </div>

                    <div class="dashboard-row" style="grid-template-columns: 1fr 1.2fr;">
                        <div class="card-box">
                            <h3 style="color:var(--eb-primary); margin-bottom:14px;">1. Quy tắc cấu trúc danh mục &amp; sản phẩm</h3>
                            <div class="table-responsive">
                                <table class="shd-table" id="tableCatalogNotes"></table>
                            </div>
                        </div>

                        <div style="display:flex; flex-direction:column; gap:20px;">
                            <div class="card-box">
                                <h3 style="color:var(--eb-primary); margin-bottom:12px;">2. Bảng mã chất liệu</h3>
                                <div class="table-responsive">
                                    <table class="shd-table" id="tableMaterialCodes"></table>
                                </div>
                            </div>

                            <div class="card-box">
                                <h3 style="color:var(--eb-primary); margin-bottom:12px;">3. Bảng mã đế</h3>
                                <div class="table-responsive">
                                    <table class="shd-table" id="tableSoleCodes"></table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="card-box">
                        <h3 style="color:var(--eb-primary); margin-bottom:12px;">4. Quy trình &amp; Hướng dẫn khi kiểm hàng</h3>
                        <div class="table-responsive">
                            <table class="shd-table" id="tableInspectionRules"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 2: DANH MỤC GIÀY | TỒN KHO -->
                <section id="tabInventory" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>DANH MỤC GIÀY | TỒN KHO</h1>
                            <p style="color:var(--eb-muted);" id="inventorySubTitle">Sneaker · 21 mẫu · 333 đôi</p>
                        </div>
                        <div style="display:flex; gap:10px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-accent btn-sm" onclick="SHDAdminApp.openAddProductModal()">
                                + Thêm mẫu giày mới
                            </button>
                        </div>
                    </div>

                    <div class="card-box" style="margin-bottom:20px; padding:14px 20px; background:var(--shd-tint-blue);">
                        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; font-size:0.92rem; font-weight:700; color:var(--eb-primary);" id="inventorySummaryStrip"></div>
                    </div>

                    <div class="card-box" style="margin-bottom:20px; padding:16px 20px;">
                        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap:12px;">
                            <input type="text" id="admFilterKeyword" class="form-control" placeholder="Tìm theo tên mã giày...">
                            <select id="admFilterMaterial" class="form-control">
                                <option value="">Tất cả chất liệu</option>
                                <option value="PUG">PUG - PU bóng</option>
                                <option value="PUT">PUT - PU vân</option>
                                <option value="PUS">PUS - PU kim tuyến</option>
                                <option value="PVC">PVC - Nhựa PVC</option>
                            </select>
                            <select id="admFilterSole" class="form-control">
                                <option value="">Tất cả mã đế</option>
                                <option value="MN">MN - Đế trắng nguyên khối</option>
                                <option value="DG">DG - Đế ghép khuôn DG</option>
                                <option value="CL">CL - Đế ghép khuôn CL</option>
                                <option value="LW">LW - Đế thấp thời trang</option>
                            </select>
                            <select id="admFilterStyle" class="form-control">
                                <option value="">Tất cả phong cách</option>
                                <option value="Thể thao">Thể thao</option>
                                <option value="Thời trang">Thời trang</option>
                            </select>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableInventoryMatrix"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 3: CẬP NHẬT HÌNH ẢNH TRÊN WEB -->
                <section id="tabSiteImages" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>QUẢN LÝ &amp; CẬP NHẬT HÌNH ẢNH TRÊN WEBSITE</h1>
                            <p style="color:var(--eb-muted);">Tải ảnh trực tiếp lên hosting để cập nhật ảnh tiêu đề lớn, 4 ảnh Bộ sưu tập và album nhiều ảnh cho từng mẫu giày</p>
                        </div>
                        <button type="button" class="btn btn-accent btn-sm" onclick="SHDAdminApp.openAddProductModal()">
                            + Thêm sản phẩm mới
                        </button>
                    </div>

                    <div class="card-box" style="margin-bottom:24px;">
                        <h3 style="color:var(--eb-primary); margin-bottom:6px;">1. Cập nhật Ảnh tiêu đề &amp; Ảnh Bộ sưu tập trang chủ</h3>
                        <p style="font-size:0.86rem; color:var(--eb-muted); margin-bottom:16px;">Ảnh mới tải lên sẽ lưu ngay trên hosting và đồng bộ lập tức sang trang khách hàng:</p>
                        <div class="table-responsive">
                            <table class="shd-table" id="tableSiteBannersManager"></table>
                        </div>
                    </div>

                    <div class="card-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px;">
                            <div>
                                <h3 style="color:var(--eb-primary); margin-bottom:4px;">2. Cập nhật Album nhiều hình ảnh cho từng Sản phẩm giày</h3>
                                <p style="font-size:0.86rem; color:var(--eb-muted);">Mỗi mẫu giày có thể tải nhiều ảnh thật để khách hàng bấm chuyển xem chi tiết trên trang mua sắm</p>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="shd-table" id="tableProductMultiImageManager"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 4: ẢNH ĐỐI CHIẾU -->
                <section id="tabPhotoCheck" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>ẢNH ĐỐI CHIẾU | 21 SẢN PHẨM</h1>
                            <p style="color:var(--eb-muted);">Hình sản phẩm thực tế, tra theo tên giày · Kiểm tra màu thân, màu đế và đánh dấu kiểm hàng</p>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tablePhotoReference"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 5: MẪU ĐẾ -->
                <section id="tabSoleCheck" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>MẪU ĐẾ | 4 MÃ</h1>
                            <p style="color:var(--eb-muted);">Đối chiếu khuôn đế theo ảnh thực tế</p>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableSoleMoldReference"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 6: ĐƠN ĐẶT HÀNG & HÓA ĐƠN -->
                <section id="tabOrders" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Quản lý đơn đặt hàng từ khách</h1>
                            <p style="color:var(--eb-muted);">Theo dõi đơn hàng lưu trực tiếp trong MySQL từ trang bán hàng và cập nhật trạng thái giao</p>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableAdminOrders"></table>
                        </div>
                    </div>
                </section>
            </main>

            <footer style="padding:18px 28px; border-top:1px solid var(--eb-border); background:#FFFFFF; font-size:0.86rem; color:var(--eb-muted); text-align:center;" class="no-print">
                &copy; <?= date('Y') ?> Hệ thống quản trị thương mại điện tử &amp; kiểm kho SHD Shoes.
            </footer>
        </div>
    </div>

    <div class="shd-overlay" id="adminGlobalOverlay"></div>

    <div class="shd-modal" id="adminEditModal" style="max-width:740px;">
        <div id="adminEditModalBody"></div>
    </div>

    <!-- Kích hoạt chế độ kết nối trực tiếp MySQL qua api.php -->
    <script>
        window.SHD_APP_MODE = 'php';
        window.SHD_API_URL = 'api.php';
        window.SHD_INITIAL_BOOTSTRAP = <?= $bootstrapJson ?>;
    </script>
    <script src="assets/js/shd-store-data.js?v=20261209"></script>
    <script src="assets/js/shd-admin-app.js?v=20261209"></script>
</body>
</html>
