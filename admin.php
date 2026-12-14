<?php
/**
 * Cổng vào chính của hệ thống Quản trị viên SHD Admin trên Hosting (PHP + MySQL)
 * Bảo vệ bằng đăng nhập quản trị PHP Session, đồng bộ 100% giao diện nâng cấp của admin.html và kết nối trực tiếp MySQL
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

// Đã đăng nhập Admin -> Nạp toàn bộ dữ liệu thực tế từ MySQL
$pdo = Database::getConnection();
$adminUser = currentUser();
$bootstrapJson = json_encode([
    'products' => shdFetchProductsFromDb($pdo, false),
    'siteImages' => shdFetchSiteImagesFromDb($pdo),
    'orders' => shdFetchOrdersFromDb($pdo),
    'attributes' => shdFetchAttributesFromDb($pdo),
    'stockLogs' => shdFetchStockLogsFromDb($pdo)
], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP);
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="robots" content="noindex, nofollow">
    <title>SHD Admin - Hệ thống quản trị bán hàng &amp; tồn kho giày SHD</title>
    <link rel="stylesheet" href="assets/css/main.css?v=20261214d">
    <link rel="stylesheet" href="assets/css/admin.css?v=20261214d">
    <link rel="stylesheet" href="assets/css/responsive.css?v=20261214d">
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
                <li class="admin-nav-label">1. Quản lý sản phẩm &amp; kho</li>
                <li>
                    <a href="javascript:void(0)" class="active" data-admin-tab="tabInventory">
                        <span>Danh mục giày | Tồn kho</span>
                    </a>
                </li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabAttributes">
                        <span>Cấu hình thuộc tính</span>
                    </a>
                </li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabStockHistory">
                        <span>Lịch sử xuất nhập kho</span>
                    </a>
                </li>

                <li class="admin-nav-label">2. Vận hành bán hàng</li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabOrders">
                        <span>Đơn đặt hàng &amp; Hóa đơn</span>
                    </a>
                </li>

                <li class="admin-nav-label">3. Đối chiếu &amp; Hình ảnh Web</li>
                <li>
                    <a href="javascript:void(0)" data-admin-tab="tabSiteImages">
                        <span>Cập nhật hình ảnh web</span>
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
            </ul>
        </aside>

        <!-- Vùng nội dung chính bên phải -->
        <div class="admin-main">
            <header class="admin-topbar">
                <div style="display:flex; align-items:center; gap:12px;">
                    <button type="button" class="btn btn-sm btn-outline" id="shdAdminToggleBtn">Menu</button>
                    <strong style="color:var(--shd-primary); font-size:1.02rem;">Hệ thống quản trị bán hàng &amp; kiểm kho SHD Shoes</strong>
                    <span class="badge badge-success" title="Dữ liệu lưu trữ trực tiếp trên cơ sở dữ liệu MySQL">Đang kết nối MySQL</span>
                </div>

                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span style="font-size:0.84rem; color:var(--eb-muted);">Xin chào, <strong><?= e($adminUser['full_name'] ?? 'Admin') ?></strong></span>
                    <button type="button" class="btn btn-sm btn-handbook" onclick="SHDAdminApp.openHandbookModal()">
                        Sổ tay mã hàng (?)
                    </button>
                    <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.switchTab('tabSiteImages')">
                        Quản lý hình ảnh web
                    </button>
                    <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.resetOriginalData()">
                        Khôi phục kho gốc
                    </button>
                    <a href="index.php" class="btn btn-sm btn-accent">Xem trang khách hàng</a>
                    <a href="admin.php?action=logout" class="btn btn-sm btn-outline">Đăng xuất</a>
                </div>
            </header>

            <main class="admin-content">
                <!-- 4 Thẻ chỉ số KPI tổng quan tự động tính toán -->
                <div class="kpi-grid" id="adminKpiSummary"></div>

                <!-- TAB 1: DANH MỤC GIÀY | TỒN KHO 3 CHỈ SỐ THEO SIZE -->
                <section id="tabInventory" class="admin-tab-panel">
                    <div class="admin-page-header">
                        <div>
                            <h1>Danh mục giày | Tồn kho theo size</h1>
                            <p style="color:var(--eb-muted);" id="inventorySubTitle">Tự động cập nhật theo số mẫu và dải size thực tế</p>
                        </div>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-outline btn-sm" onclick="SHDAdminApp.exportInventoryCsv()">
                                Xuất Excel
                            </button>
                            <button type="button" class="btn btn-outline btn-sm" onclick="SHDAdminApp.downloadImportTemplateCsv()">
                                File mẫu nhập
                            </button>
                            <label class="btn btn-primary btn-sm" style="cursor:pointer;">
                                Nhập Excel / CSV
                                <input type="file" accept=".csv,.tsv,.txt" style="display:none;" onchange="SHDAdminApp.handleBulkImportFile(this)">
                            </label>
                            <button type="button" class="btn btn-accent btn-sm" onclick="SHDAdminApp.openAddProductModal()">
                                + Thêm mẫu giày mới
                            </button>
                        </div>
                    </div>

                    <div class="card-box" style="margin-bottom:16px; padding:14px 20px; background:var(--shd-tint-blue);">
                        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; font-size:0.92rem; font-weight:700; color:var(--eb-primary);" id="inventorySummaryStrip"></div>
                    </div>

                    <div class="card-box" style="margin-bottom:16px; padding:16px 20px;">
                        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(155px, 1fr)); gap:10px;">
                            <input type="text" id="admFilterKeyword" class="form-control" placeholder="Tìm mã giày, tên bán, màu...">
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
                            <select id="admFilterDisplayStatus" class="form-control">
                                <option value="">Tất cả trạng thái</option>
                                <option value="active">Đang bán</option>
                                <option value="hidden">Tạm ẩn</option>
                                <option value="discontinued">Ngừng bán</option>
                            </select>
                            <select id="admFilterMarketingTag" class="form-control">
                                <option value="">Tất cả nhãn tiếp thị</option>
                                <option value="new">Mới về</option>
                                <option value="bestseller">Bán chạy</option>
                                <option value="sale">Sale</option>
                            </select>
                            <select id="admFilterArchiveView" class="form-control">
                                <option value="active">Mẫu đang quản lý</option>
                                <option value="archived">Kho lưu trữ</option>
                                <option value="all">Tất cả kể cả lưu trữ</option>
                            </select>
                            <select id="admFilterSort" class="form-control">
                                <option value="default">Sắp xếp: Mặc định</option>
                                <option value="newest">Mới thêm gần đây</option>
                                <option value="stock_asc">Tồn khả dụng ít nhất</option>
                                <option value="stock_desc">Tồn khả dụng nhiều nhất</option>
                                <option value="price_asc">Giá bán thấp đến cao</option>
                                <option value="price_desc">Giá bán cao đến thấp</option>
                            </select>
                        </div>
                    </div>

                    <div class="stock-legend-bar">
                        <span><strong>Cách đọc từng ô Size:</strong> Số lớn màu đậm = <strong>Khả dụng bán</strong> (= Vật lý − Giữ chỗ)</span>
                        <span><strong>VL</strong> = Tồn vật lý trong kho</span>
                        <span><strong style="color:#B45309;">G</strong> = Đang giữ chỗ cho đơn chưa giao</span>
                        <span><span class="legend-dot" style="background:#FEF3C7; border:1px solid #F59E0B;"></span>Sắp hết (≤ 3 đôi)</span>
                        <span><span class="legend-dot" style="background:#FEE2E2; border:1px solid #EF4444;"></span>Hết khả dụng bán</span>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableInventoryMatrix"></table>
                        </div>
                        <div class="admin-pagination-bar" id="adminInventoryPagination"></div>
                    </div>
                </section>

                <!-- TAB CẤU HÌNH THUỘC TÍNH ĐỘNG -->
                <section id="tabAttributes" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Cấu hình thuộc tính động</h1>
                            <p style="color:var(--eb-muted);">Tự do thêm hoặc bớt cỡ giày (Size), phong cách, bảng màu, mã chất liệu và mã khuôn đế lưu trực tiếp vào MySQL</p>
                        </div>
                        <button type="button" class="btn btn-primary btn-sm" onclick="SHDAdminApp.switchTab('tabInventory')">
                            &larr; Quay lại bảng tồn kho
                        </button>
                    </div>
                    <div id="attributesConfigContainer"></div>
                </section>

                <!-- TAB 2: LỊCH SỬ XUẤT NHẬP KHO -->
                <section id="tabStockHistory" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Lịch sử xuất nhập kho</h1>
                            <p style="color:var(--eb-muted);">Theo dõi mọi biến động tăng giảm kho thủ công và tự động từ đơn hàng</p>
                        </div>
                        <button type="button" class="btn btn-primary btn-sm" onclick="SHDAdminApp.switchTab('tabInventory')">
                            &larr; Quay lại bảng tồn kho
                        </button>
                    </div>

                    <div class="card-box" style="margin-bottom:16px; padding:14px 20px;">
                        <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:12px;">
                            <input type="text" id="admLogFilterKeyword" class="form-control" placeholder="Tìm theo mã giày, mã đơn hàng hoặc ghi chú...">
                            <select id="admLogFilterReason" class="form-control">
                                <option value="">Tất cả lý do biến động</option>
                                <option value="Nhập hàng mới">Nhập hàng mới</option>
                                <option value="Kiểm kê lệch">Kiểm kê lệch</option>
                                <option value="Hàng lỗi">Hàng lỗi</option>
                                <option value="Đơn hàng mới (giữ chỗ)">Đơn hàng mới (giữ chỗ)</option>
                                <option value="Xuất kho giao vận chuyển">Xuất kho giao vận chuyển</option>
                                <option value="Hủy đơn - Giải phóng giữ chỗ">Hủy đơn - Giải phóng giữ chỗ</option>
                                <option value="Hoàn kho đơn hủy/trả">Hoàn kho đơn hủy/trả</option>
                            </select>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableStockHistory"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 3: VÒNG ĐỜI ĐƠN HÀNG & HÓA ĐƠN -->
                <section id="tabOrders" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Đơn đặt hàng &amp; Hóa đơn</h1>
                            <p style="color:var(--eb-muted);">Theo dõi đơn hàng lưu trực tiếp trong MySQL và cập nhật vòng đời giao vận</p>
                        </div>
                        <button type="button" class="btn btn-accent btn-sm" onclick="SHDAdminApp.openCreateTestOrderModal()">
                            + Tạo đơn mới / Đơn test kho
                        </button>
                    </div>

                    <div class="card-box" style="margin-bottom:16px; padding:14px 20px;">
                        <div style="display:grid; grid-template-columns: 1.5fr 1fr; gap:12px;">
                            <input type="text" id="admOrderFilterKeyword" class="form-control" placeholder="Tìm theo mã đơn, tên khách, số điện thoại hoặc mã vận đơn...">
                            <select id="admOrderFilterStatus" class="form-control">
                                <option value="">Tất cả trạng thái đơn hàng</option>
                                <option value="pending">Chờ xác nhận</option>
                                <option value="confirmed">Đã xác nhận &amp; Đóng gói</option>
                                <option value="shipping">Đang giao vận chuyển</option>
                                <option value="completed">Giao thành công</option>
                                <option value="cancelled">Đã hủy</option>
                                <option value="returned">Hoàn trả</option>
                            </select>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableAdminOrders"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 4: CẬP NHẬT HÌNH ẢNH WEB -->
                <section id="tabSiteImages" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Quản lý &amp; cập nhật hình ảnh trên website</h1>
                            <p style="color:var(--eb-muted);">Tải ảnh thật lên thư mục hosting cho ảnh tiêu đề lớn, 4 ảnh bộ sưu tập và album từng mẫu giày</p>
                        </div>
                        <button type="button" class="btn btn-accent btn-sm" onclick="SHDAdminApp.openAddProductModal()">
                            + Thêm sản phẩm mới
                        </button>
                    </div>

                    <div class="card-box" style="margin-bottom:24px;">
                        <h3 style="color:var(--eb-primary); margin-bottom:6px;">1. Cập nhật ảnh tiêu đề &amp; ảnh bộ sưu tập trang chủ</h3>
                        <p style="font-size:0.86rem; color:var(--eb-muted); margin-bottom:16px;">Ảnh tải lên sẽ được lưu trực tiếp trong thư mục <code>assets/uploads/banners/</code> trên hosting:</p>
                        <div class="table-responsive">
                            <table class="shd-table" id="tableSiteBannersManager"></table>
                        </div>
                    </div>

                    <div class="card-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:14px;">
                            <div>
                                <h3 style="color:var(--eb-primary); margin-bottom:4px;">2. Cập nhật album nhiều hình ảnh cho từng sản phẩm giày</h3>
                                <p style="font-size:0.86rem; color:var(--eb-muted);">Ảnh tải lên sẽ lưu trong <code>assets/uploads/products/</code> và tự động đồng bộ sang trang mua hàng</p>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="shd-table" id="tableProductMultiImageManager"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 5: ẢNH ĐỐI CHIẾU -->
                <section id="tabPhotoCheck" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Ảnh đối chiếu sản phẩm</h1>
                            <p style="color:var(--eb-muted);">Hình sản phẩm thực tế, tra theo tên giày · Kiểm tra màu thân, màu đế và đánh dấu kiểm hàng</p>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tablePhotoReference"></table>
                        </div>
                    </div>
                </section>

                <!-- TAB 6: MẪU ĐẾ -->
                <section id="tabSoleCheck" class="admin-tab-panel" style="display:none;">
                    <div class="admin-page-header">
                        <div>
                            <h1>Đối chiếu mẫu đế giày</h1>
                            <p style="color:var(--eb-muted);">Đối chiếu 4 mã khuôn đế MN, DG, CL, LW theo ảnh thực tế</p>
                        </div>
                    </div>

                    <div class="card-box">
                        <div class="table-responsive">
                            <table class="shd-table" id="tableSoleMoldReference"></table>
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
    <script src="assets/js/shd-store-data.js?v=20261214d"></script>

    <!-- Lớp DataService đồng bộ với admin.html (chế độ PHP tự động gọi api.php) -->
    <script>
        class DataService {
            constructor(store) {
                this.store = store;
            }
            async loadData() {
                return {
                    products: this.store.getProducts(),
                    orders: this.store.getOrders(),
                    siteImages: this.store.getSiteImages(),
                    stockLogs: this.store.getStockLogs(),
                    attributes: this.store.getAttributes()
                };
            }
            async saveAttributes(attributes) {
                const res = await this.store.callApi('save_attributes', { jsonBody: { attributes: attributes } });
                if (res.attributes) this.store.saveAttributes(res.attributes);
                if (res.products) this.store.saveProducts(res.products);
                return res.attributes;
            }
            async saveProduct(payload, isNew) {
                const action = isNew ? 'add_product' : 'update_product';
                const res = await this.store.callApi(action, { jsonBody: payload });
                if (res.products) this.store.saveProducts(res.products);
                if (res.stockLogs) this.store.saveStockLogs(res.stockLogs);
                return res.products;
            }
            async cloneProduct(productId, actor) {
                const products = this.store.getProducts();
                const src = products.find(function (x) { return x.id === Number(productId); });
                if (!src) throw new Error('Không tìm thấy sản phẩm.');
                const zeroSizes = {};
                this.store.getSizes().forEach(function (sz) { zeroSizes[sz] = 0; });
                return this.saveProduct({
                    name: src.name + ' (Bản sao)',
                    clientName: (src.clientName || src.name) + ' - Phiên bản mới',
                    style: src.style,
                    material: src.material,
                    sole: src.sole,
                    bodyColor: src.bodyColor,
                    mainSole: src.mainSole,
                    subSole: src.subSole,
                    price: src.price,
                    originalPrice: src.originalPrice,
                    costPrice: src.costPrice,
                    displayStatus: 'hidden',
                    marketingTag: 'new',
                    sizes: zeroSizes,
                    gallery: this.store.getProductGallery(src),
                    note: src.note || '',
                    actor: actor || 'Quản trị viên'
                }, true);
            }
            async setProductArchived(productId, isArchived) {
                const res = await this.store.callApi('archive_product', {
                    jsonBody: { id: productId, isArchived: Boolean(isArchived) }
                });
                if (res.products) this.store.saveProducts(res.products);
                return res.products;
            }
            async bulkImportProducts(rows, actor) {
                const res = await this.store.callApi('bulk_import_products', {
                    jsonBody: { rows: rows, actor: actor }
                });
                if (res.products) this.store.saveProducts(res.products);
                if (res.stockLogs) this.store.saveStockLogs(res.stockLogs);
                return { addedCount: rows.length, updatedCount: 0 };
            }
            async updateStock(params) {
                const res = await this.store.callApi('adjust_stock', { jsonBody: params });
                if (res.products) this.store.saveProducts(res.products);
                if (res.stockLogs) this.store.saveStockLogs(res.stockLogs);
                return res;
            }
            async createOrder(orderPayload) {
                const res = await this.store.callApi('place_order', { jsonBody: orderPayload });
                const fresh = await this.store.callApi('bootstrap_admin');
                if (fresh.products) this.store.saveProducts(fresh.products);
                if (fresh.orders) this.store.saveOrders(fresh.orders);
                if (fresh.stockLogs) this.store.saveStockLogs(fresh.stockLogs);
                return res.order;
            }
            async updateOrderStatus(orderCode, nextStatus, meta) {
                const res = await this.store.callApi('update_order_status', {
                    jsonBody: { orderCode: orderCode, status: nextStatus, actor: (meta && meta.actor) || 'Quản trị viên' }
                });
                if (res.products) this.store.saveProducts(res.products);
                if (res.orders) this.store.saveOrders(res.orders);
                if (res.stockLogs) this.store.saveStockLogs(res.stockLogs);
                return res.orders;
            }
            async updateOrderMeta(orderCode, patch) {
                const res = await this.store.callApi('update_order_meta', {
                    jsonBody: { orderCode: orderCode, patch: patch }
                });
                if (res.orders) this.store.saveOrders(res.orders);
                return res.orders;
            }
            async updateWebBanner(bannerKey, imageUrl) {
                const res = await this.store.callApi('save_site_image', {
                    jsonBody: { imageKey: bannerKey, url: imageUrl }
                });
                this.store.saveSiteImages(res.siteImages);
                return res.siteImages;
            }
            async updateProductGallery(productId, gallery) {
                const res = await this.store.callApi('update_product', {
                    jsonBody: { id: productId, gallery: gallery }
                });
                this.store.saveProducts(res.products);
                return res.products;
            }
            async toggleProductChecked(productId, checked) {
                await this.store.callApi('toggle_check', {
                    jsonBody: { id: productId, checked: Boolean(checked) }
                });
                const products = this.store.getProducts();
                const p = products.find(function (item) { return item.id === productId; });
                if (p) {
                    p.checked = Boolean(checked);
                    this.store.saveProducts(products);
                }
                return products;
            }
            async resetAllData() {
                const res = await this.store.callApi('reset_inventory', { jsonBody: {} });
                if (res.products) this.store.saveProducts(res.products);
                if (res.siteImages) this.store.saveSiteImages(res.siteImages);
                if (res.orders) this.store.saveOrders(res.orders);
                if (res.attributes) this.store.saveAttributes(res.attributes);
                if (res.stockLogs) this.store.saveStockLogs(res.stockLogs);
                return res;
            }
        }
        window.SHDDataService = new DataService(window.SHDStore);
    </script>

    <script src="assets/js/shd-admin-app.js?v=20261214d"></script>
</body>
</html>
