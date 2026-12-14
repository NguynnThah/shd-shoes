/**
 * Ứng dụng quản trị thương mại điện tử & kiểm kho SHD Admin (assets/js/shd-admin-app.js)
 * Tương tác 100% thông qua lớp DataService (window.SHDDataService) để sẵn sàng chuyển đổi sang Firebase/Supabase/PHP API.
 * Tính năng:
 * 1. Màn hình khóa đăng nhập quản trị (lưu sessionStorage).
 * 2. 4 thẻ KPI tự động tính toán (Doanh thu giao thành công, Đơn chờ xử lý, Tổng giá trị tồn kho, Cảnh báo size <= 3 đôi + Nhập kho nhanh).
 * 3. Nút Sổ tay mã hàng (?) gom toàn bộ quy tắc chất liệu PUG/PUT/PUS/PVC, mã đế MN/DG/CL/LW và quy trình kiểm hàng.
 * 4. Danh mục giày nâng cấp: Giá bán lẻ, Giá gốc (% giảm), Giá vốn (lợi nhuận), Trạng thái hiển thị, Nhãn tiếp thị, Tồn kho 3 chỉ số theo size 36-44 (Vật lý / Giữ chỗ / Khả dụng).
 * 5. Chỉnh sửa nhanh tồn kho (+ / -) bắt buộc chọn lý do biến động và ghi vào tab Lịch sử xuất nhập kho.
 * 6. Vòng đời đơn hàng chuẩn (Chờ xác nhận -> Đã xác nhận & Đóng gói -> Đang giao vận chuyển -> Giao thành công / Đã hủy / Hoàn trả), mã vận đơn, đơn vị vận chuyển, phương thức & trạng thái thanh toán, tự động giữ chỗ / trừ kho / hoàn kho.
 * 7. Giữ nguyên đầy đủ: Cập nhật Hình ảnh Web (Hero + 4 banner + album nhiều ảnh), Ảnh đối chiếu và 4 Mẫu đế.
 */

(function (window, document) {
    'use strict';

    const SESSION_AUTH_KEY = 'shd_admin_session_auth_v1';
    const ALLOWED_ADMIN_EMAILS = ['admin@shdshoes.vn'];
    // Lưu mã băm SHA-256 thay vì mật khẩu dạng văn bản thuần
    const ADMIN_PASSWORD_HASHES = [
        '37b805d6274a89bac6f8c36c297768530f4c7159ab7f4572598c3175c0a0b6e3',
        '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
    ];
    let failedLoginAttempts = 0;
    let loginLockUntil = 0;

    const appState = {
        products: [],
        orders: [],
        siteImages: {},
        stockLogs: []
    };

    const filterState = {
        keyword: '',
        material: '',
        sole: '',
        style: '',
        displayStatus: '',
        marketingTag: ''
    };

    const orderFilterState = {
        status: '',
        keyword: ''
    };

    const logFilterState = {
        reason: '',
        keyword: ''
    };

    // Danh sách nhiều ảnh tạm thời trong Modal Thêm/Sửa sản phẩm
    let modalGalleryDraft = [];

    function getDS() {
        if (window.SHDDataService) return window.SHDDataService;
        throw new Error('Không tìm thấy lớp DataService (window.SHDDataService).');
    }

    function escapeHtml(str) {
        return String(str === undefined || str === null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function closeAdminModal() {
        const ov = document.getElementById('adminGlobalOverlay');
        const md = document.getElementById('adminEditModal');
        if (ov) ov.classList.remove('is-open');
        if (md) {
            md.classList.remove('is-open');
            md.classList.remove('is-wide');
        }
    }

    function openAdminModal(isWide) {
        const ov = document.getElementById('adminGlobalOverlay');
        const md = document.getElementById('adminEditModal');
        if (ov) ov.classList.add('is-open');
        if (md) {
            md.classList.toggle('is-wide', Boolean(isWide));
            md.classList.add('is-open');
        }
    }

    function switchTab(tabId) {
        document.querySelectorAll('.admin-tab-panel').forEach(function (panel) {
            panel.style.display = (panel.id === tabId) ? 'block' : 'none';
        });
        document.querySelectorAll('#adminSidebarNav [data-admin-tab]').forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('data-admin-tab') === tabId);
        });
        const sidebar = document.getElementById('shdAdminSidebar');
        if (sidebar && window.innerWidth <= 992) {
            sidebar.classList.remove('is-open');
        }
    }

    /* =========================================================================
       BẢO MẬT CƠ BẢN: MÀN HÌNH KHÓA ĐĂNG NHẬP QUẢN TRỊ (SESSION STORAGE)
       ========================================================================= */

    function initAdminLockScreen() {
        const lockEl = document.getElementById('adminLockScreen');
        if (!lockEl) return;

        // Ở chế độ PHP Hosting (admin.php), PHP đã xác thực bằng Session thật -> bỏ qua khóa JS
        if (window.SHDStore && window.SHDStore.IS_PHP_MODE) {
            lockEl.classList.add('is-hidden');
            return;
        }

        const unlocked = sessionStorage.getItem(SESSION_AUTH_KEY) === 'authenticated';
        lockEl.classList.toggle('is-hidden', unlocked);

        const form = document.getElementById('adminLockForm');
        if (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                unlockAdmin();
            });
        }
    }

    async function sha256Hex(text) {
        if (window.crypto && window.crypto.subtle && window.TextEncoder) {
            const bytes = new TextEncoder().encode(text);
            const buf = await window.crypto.subtle.digest('SHA-256', bytes);
            return Array.from(new Uint8Array(buf)).map(function (b) {
                return b.toString(16).padStart(2, '0');
            }).join('');
        }
        // Fallback SHA-256 thuần JS khi mở file:// cục bộ không có crypto.subtle
        function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
        const ascii = unescape(encodeURIComponent(text));
        const maxWord = Math.pow(2, 32);
        const words = [];
        const bitLen = ascii.length * 8;
        let hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
        const k = [
            0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
            0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
            0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
            0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
            0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
            0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
            0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
            0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
        ];
        const msg = ascii + '\x80';
        let padded = msg;
        while (padded.length % 64 - 56) padded += '\x00';
        for (let i = 0; i < padded.length; i++) {
            words[i >> 2] |= padded.charCodeAt(i) << ((3 - i) % 4) * 8;
        }
        words[words.length] = (bitLen / maxWord) | 0;
        words[words.length] = bitLen | 0;
        for (let j = 0; j < words.length;) {
            const w = words.slice(j, j += 16);
            const oldHash = hash.slice(0);
            for (let i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = hash[0], e = hash[4];
                const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash = [(temp1 + temp2) | 0].concat(hash);
                hash[4] = (hash[4] + temp1) | 0;
                hash.pop();
            }
            for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
        }
        return hash.map(function (h) { return ((h >>> 0).toString(16)).padStart(8, '0'); }).join('');
    }

    async function unlockAdmin() {
        const userInput = document.getElementById('lockAdminUser');
        const passInput = document.getElementById('lockAdminPassword');
        const errBox = document.getElementById('lockAdminError');
        const userVal = userInput ? userInput.value.trim().toLowerCase() : '';
        const passVal = passInput ? passInput.value.trim() : '';

        const now = Date.now();
        if (loginLockUntil > now) {
            const sec = Math.ceil((loginLockUntil - now) / 1000);
            if (errBox) {
                errBox.textContent = 'Bạn nhập sai quá nhiều lần. Vui lòng thử lại sau ' + sec + ' giây.';
                errBox.style.display = 'block';
            }
            return;
        }

        const hash = await sha256Hex(passVal);
        const isEmailOk = ALLOWED_ADMIN_EMAILS.indexOf(userVal) !== -1;
        const isPassOk = hash !== '' && ADMIN_PASSWORD_HASHES.indexOf(hash) !== -1;

        if (!isEmailOk || !isPassOk) {
            failedLoginAttempts++;
            if (failedLoginAttempts >= 5) {
                loginLockUntil = Date.now() + 30000;
                failedLoginAttempts = 0;
            }
            if (errBox) {
                errBox.textContent = 'Email hoặc mật khẩu quản trị không chính xác.';
                errBox.style.display = 'block';
            }
            return;
        }

        failedLoginAttempts = 0;
        loginLockUntil = 0;
        if (errBox) errBox.style.display = 'none';
        sessionStorage.setItem(SESSION_AUTH_KEY, 'authenticated');
        sessionStorage.setItem('shd_admin_actor', userVal);

        const lockEl = document.getElementById('adminLockScreen');
        if (lockEl) lockEl.classList.add('is-hidden');
        if (passInput) passInput.value = '';
    }

    function lockAdminSession() {
        if (window.SHDStore && window.SHDStore.IS_PHP_MODE) {
            window.location.href = 'admin.php?action=logout';
            return;
        }
        sessionStorage.removeItem(SESSION_AUTH_KEY);
        const lockEl = document.getElementById('adminLockScreen');
        if (lockEl) lockEl.classList.remove('is-hidden');
    }

    function getCurrentActor() {
        return sessionStorage.getItem('shd_admin_actor') || 'Quản trị viên SHD';
    }

    /* =========================================================================
       TÍNH TOÁN & HIỂN THỊ 4 THẺ KPI TỔNG QUAN + CẢNH BÁO SIZE SẮP HẾT
       ========================================================================= */

    function collectLowStockItems() {
        const lowList = [];
        appState.products.forEach(function (p) {
            if (p.displayStatus === 'discontinued') return;
            for (let sz = 36; sz <= 44; sz++) {
                const info = window.SHDStore.getSizeStockBreakdown(p, sz);
                if (info.physical > 0 && info.available <= 3) {
                    lowList.push({
                        productId: p.id,
                        productName: p.name,
                        clientName: p.clientName || p.name,
                        size: sz,
                        physical: info.physical,
                        reserved: info.reserved,
                        available: info.available
                    });
                }
            }
        });
        lowList.sort(function (a, b) { return a.available - b.available; });
        return lowList;
    }

    function renderKpiSummary() {
        const products = appState.products;
        const orders = appState.orders;

        // 1. Doanh thu từ các đơn đã Giao thành công
        const completedOrders = orders.filter(function (o) { return o.status === 'completed'; });
        const completedRevenue = completedOrders.reduce(function (sum, o) {
            return sum + Number(o.totalAmount || 0);
        }, 0);

        // 2. Số đơn chờ xử lý (Chờ xác nhận + Đã xác nhận & Đóng gói)
        const pendingOrders = orders.filter(function (o) {
            return o.status === 'pending' || o.status === 'confirmed';
        });
        const pendingValue = pendingOrders.reduce(function (sum, o) {
            return sum + Number(o.totalAmount || 0);
        }, 0);

        // 3. Tổng giá trị tồn kho (Tồn vật lý * Giá vốn) & tổng số đôi
        let totalPhysical = 0;
        let totalReserved = 0;
        let totalAvailable = 0;
        let totalInventoryCostValue = 0;
        let totalInventoryRetailValue = 0;

        products.forEach(function (p) {
            const phys = window.SHDStore.getProductTotalStock(p);
            const resv = window.SHDStore.getProductReservedTotal(p);
            const avail = window.SHDStore.getProductAvailableTotal(p);
            totalPhysical += phys;
            totalReserved += resv;
            totalAvailable += avail;
            totalInventoryCostValue += phys * Number(p.costPrice || 0);
            totalInventoryRetailValue += phys * Number(p.price || 0);
        });

        // 4. Cảnh báo các size sắp hết hàng (<= 3 đôi)
        const lowStockList = collectLowStockItems();

        const container = document.getElementById('adminKpiSummary');
        if (!container) return;

        container.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Doanh thu thực tế</span>
                    <strong style="color:#047857;">${window.SHDStore.formatVnd(completedRevenue)}</strong>
                    <div class="kpi-sub">Từ ${completedOrders.length} đơn giao thành công</div>
                </div>
                <div class="kpi-icon kpi-green">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                </div>
            </div>

            <div class="kpi-card" style="cursor:pointer;" onclick="SHDAdminApp.switchTab('tabOrders')">
                <div class="kpi-info">
                    <span>Đơn hàng chờ xử lý</span>
                    <strong style="color:var(--eb-primary);">${pendingOrders.length} đơn</strong>
                    <div class="kpi-sub">Giá trị chờ duyệt: <strong>${window.SHDStore.formatVnd(pendingValue)}</strong></div>
                </div>
                <div class="kpi-icon kpi-blue">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                </div>
            </div>

            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Tổng giá trị tồn kho</span>
                    <strong style="color:var(--eb-text);">${window.SHDStore.formatVnd(totalInventoryCostValue)}</strong>
                    <div class="kpi-sub">
                        Vật lý: <strong>${totalPhysical}</strong> · Giữ chỗ: <strong style="color:#B45309;">${totalReserved}</strong> · Khả dụng: <strong style="color:#047857;">${totalAvailable}</strong> đôi<br>
                        Giá trị bán lẻ: ${window.SHDStore.formatVnd(totalInventoryRetailValue)}
                    </div>
                </div>
                <div class="kpi-icon kpi-amber">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                </div>
            </div>

            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Cảnh báo size sắp hết</span>
                    <strong style="color:var(--eb-accent);">${lowStockList.length} biến thể size</strong>
                    <div class="kpi-sub">Các size có tồn khả dụng từ 3 đôi trở xuống</div>
                    <button type="button" class="kpi-quick-btn" onclick="SHDAdminApp.openLowStockModal()">
                        + Nhập kho nhanh
                    </button>
                </div>
                <div class="kpi-icon kpi-red">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
            </div>
        `;
    }

    /* =========================================================================
       MODAL SỔ TAY MÃ HÀNG (?) — GOM TOÀN BỘ QUY TẮC CHẤT LIỆU & MÃ ĐẾ
       ========================================================================= */

    function openHandbookModal() {
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const notesRows = window.SHDStore.CATALOG_NOTES.map(function (r) {
            return `<tr><td><strong>${escapeHtml(r.item)}</strong></td><td>${escapeHtml(r.info)}</td></tr>`;
        }).join('');

        const matRows = window.SHDStore.MATERIAL_CODES.map(function (m) {
            return `
                <tr>
                    <td><span class="badge badge-primary">${escapeHtml(m.code)}</span></td>
                    <td><strong>${escapeHtml(m.name)}</strong></td>
                    <td>${escapeHtml(m.surface)}</td>
                    <td>${escapeHtml(m.colors)}</td>
                </tr>
            `;
        }).join('');

        const soleRows = window.SHDStore.SOLE_CODES.map(function (s) {
            return `
                <tr>
                    <td><span class="badge badge-danger">${escapeHtml(s.code)}</span></td>
                    <td>${escapeHtml(s.line)}</td>
                    <td>${escapeHtml(s.feature)}</td>
                    <td>${escapeHtml(s.note || '-')}</td>
                </tr>
            `;
        }).join('');

        const ruleRows = window.SHDStore.INSPECTION_RULES.map(function (r) {
            return `
                <tr>
                    <td><strong>${escapeHtml(r.checkItem)}</strong></td>
                    <td>${escapeHtml(r.method)}</td>
                    <td><span class="badge badge-info">${escapeHtml(r.applyTo)}</span></td>
                </tr>
            `;
        }).join('');

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--eb-border); padding-bottom:12px;">
                <div>
                    <h3 style="color:var(--eb-primary);">Sổ tay quy tắc mã hàng SHD Shoes</h3>
                    <p style="font-size:0.84rem; color:var(--eb-muted);">Tra cứu nhanh cấu trúc mã chất liệu, mã đế và quy trình kiểm hàng nội bộ</p>
                </div>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap:18px; margin-bottom:18px;">
                <div>
                    <h4 style="color:var(--eb-primary); margin-bottom:8px;">1. Quy tắc cấu trúc danh mục</h4>
                    <div class="table-responsive">
                        <table class="shd-table">
                            <thead><tr><th>Hạng mục</th><th>Thông tin</th></tr></thead>
                            <tbody>${notesRows}</tbody>
                        </table>
                    </div>
                </div>
                <div style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <h4 style="color:var(--eb-primary); margin-bottom:8px;">2. Bảng 4 mã chất liệu</h4>
                        <div class="table-responsive">
                            <table class="shd-table">
                                <thead><tr><th>Mã</th><th>Tên</th><th>Bề mặt</th><th>Màu thân</th></tr></thead>
                                <tbody>${matRows}</tbody>
                            </table>
                        </div>
                    </div>
                    <div>
                        <h4 style="color:var(--eb-primary); margin-bottom:8px;">3. Bảng 4 mã đế</h4>
                        <div class="table-responsive">
                            <table class="shd-table">
                                <thead><tr><th>Mã đế</th><th>Dòng giày</th><th>Đặc điểm</th><th>Ghi chú</th></tr></thead>
                                <tbody>${soleRows}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            <div>
                <h4 style="color:var(--eb-primary); margin-bottom:8px;">4. Quy trình khi kiểm hàng</h4>
                <div class="table-responsive">
                    <table class="shd-table">
                        <thead><tr><th>Hạng mục kiểm</th><th>Cách đối chiếu</th><th>Áp dụng</th></tr></thead>
                        <tbody>${ruleRows}</tbody>
                    </table>
                </div>
            </div>
        `;

        openAdminModal(true);
    }

    /* =========================================================================
       MODAL NHẬP KHO NHANH CHO CÁC SIZE SẮP HẾT HÀNG (<= 3 ĐÔI)
       ========================================================================= */

    function openLowStockModal() {
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const lowList = collectLowStockItems();
        const rowsHtml = lowList.length === 0
            ? `<tr><td colspan="6" style="text-align:center; padding:20px; color:#047857; font-weight:700;">Tất cả các size đang kinh doanh đều có tồn khả dụng trên 3 đôi.</td></tr>`
            : lowList.map(function (item) {
                return `
                    <tr>
                        <td>
                            <strong style="color:var(--eb-primary);">${escapeHtml(item.productName)}</strong>
                            <div style="font-size:0.76rem; color:var(--eb-muted);">${escapeHtml(item.clientName)}</div>
                        </td>
                        <td style="text-align:center;"><span class="badge badge-primary">Size ${item.size}</span></td>
                        <td style="text-align:center;">${item.physical}</td>
                        <td style="text-align:center; color:#B45309; font-weight:700;">${item.reserved}</td>
                        <td style="text-align:center; color:var(--eb-accent); font-weight:800;">${item.available}</td>
                        <td>
                            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.quickRestockSize(${item.productId}, ${item.size}, 5)">+5 đôi</button>
                                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.quickRestockSize(${item.productId}, ${item.size}, 10)">+10 đôi</button>
                                <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openQuickStockModal(${item.productId}, ${item.size})">Tùy chỉnh</button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--eb-border); padding-bottom:12px;">
                <div>
                    <h3 style="color:var(--eb-accent);">Cảnh báo size sắp hết hàng · Nhập kho nhanh</h3>
                    <p style="font-size:0.84rem; color:var(--eb-muted);">Danh sách các biến thể size có số lượng khả dụng từ 3 đôi trở xuống. Bấm nhập nhanh sẽ tự ghi nhật ký "Nhập hàng mới".</p>
                </div>
                <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>
            <div class="table-responsive">
                <table class="shd-table">
                    <thead>
                        <tr>
                            <th>Mẫu giày</th>
                            <th style="text-align:center;">Size</th>
                            <th style="text-align:center;">Tồn vật lý</th>
                            <th style="text-align:center;">Giữ chỗ</th>
                            <th style="text-align:center;">Khả dụng</th>
                            <th>Nhập bổ sung nhanh</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
        `;

        openAdminModal(true);
    }

    async function quickRestockSize(productId, size, qtyToAdd) {
        try {
            await getDS().updateStock({
                productId: productId,
                size: size,
                delta: Number(qtyToAdd),
                reason: 'Nhập hàng mới',
                note: 'Nhập kho nhanh từ thẻ cảnh báo size sắp hết',
                actor: getCurrentActor()
            });
            await reloadAndRefresh();
            openLowStockModal();
        } catch (err) {
            alert(err.message || 'Không thể nhập kho nhanh.');
        }
    }

    /* =========================================================================
       TAB 1: DANH MỤC GIÀY | TỒN KHO 3 CHỈ SỐ THEO SIZE + DỮ LIỆU THƯƠNG MẠI
       ========================================================================= */

    function renderInventoryMatrixTab() {
        const allProducts = appState.products;
        const filtered = allProducts.filter(function (p) {
            if (filterState.material && p.material !== filterState.material) return false;
            if (filterState.sole && p.sole !== filterState.sole) return false;
            if (filterState.style && p.style !== filterState.style) return false;
            if (filterState.displayStatus && p.displayStatus !== filterState.displayStatus) return false;
            if (filterState.marketingTag && (p.marketingTag || '') !== filterState.marketingTag) return false;
            if (filterState.keyword) {
                const kw = filterState.keyword.toLowerCase();
                const inName = p.name.toLowerCase().includes(kw);
                const inClient = (p.clientName || '').toLowerCase().includes(kw);
                const inColor = (p.bodyColor || '').toLowerCase().includes(kw);
                if (!inName && !inClient && !inColor) return false;
            }
            return true;
        });

        const sizePhysTotals = { 36: 0, 37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 };
        const sizeResTotals = { 36: 0, 37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 };
        const sizeAvailTotals = { 36: 0, 37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 };
        let grandPhys = 0;
        let grandRes = 0;
        let grandAvail = 0;

        filtered.forEach(function (p) {
            for (let sz = 36; sz <= 44; sz++) {
                const info = window.SHDStore.getSizeStockBreakdown(p, sz);
                sizePhysTotals[sz] += info.physical;
                sizeResTotals[sz] += info.reserved;
                sizeAvailTotals[sz] += info.available;
                grandPhys += info.physical;
                grandRes += info.reserved;
                grandAvail += info.available;
            }
        });

        const subTitle = document.getElementById('inventorySubTitle');
        if (subTitle) {
            subTitle.textContent = `Sneaker · ${allProducts.length} mẫu · Vật lý ${grandPhys} đôi · Đang giữ chỗ ${grandRes} đôi · Khả dụng bán ${grandAvail} đôi`;
        }

        const strip = document.getElementById('inventorySummaryStrip');
        if (strip) {
            strip.innerHTML = `
                <span>Hiển thị: <strong>${filtered.length} / ${allProducts.length} mẫu</strong></span>
                <span>Tồn vật lý: <strong>${grandPhys} đôi</strong></span>
                <span>Đang giữ chỗ: <strong style="color:#B45309;">${grandRes} đôi</strong></span>
                <span style="color:#047857; font-size:1.02rem;">Khả dụng bán: <strong>${grandAvail} đôi</strong></span>
            `;
        }

        const table = document.getElementById('tableInventoryMatrix');
        if (!table) return;

        const rowsHtml = filtered.map(function (p, idx) {
            const rowPhys = window.SHDStore.getProductTotalStock(p);
            const rowRes = window.SHDStore.getProductReservedTotal(p);
            const rowAvail = window.SHDStore.getProductAvailableTotal(p);
            const gallery = window.SHDStore.getProductGallery(p);
            const imgUri = gallery[0];

            const discountPct = p.originalPrice > p.price
                ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                : 0;
            const profitPerPair = Number(p.price || 0) - Number(p.costPrice || 0);
            const profitMargin = p.price > 0 ? Math.round((profitPerPair / p.price) * 100) : 0;

            const statusMeta = window.SHDStore.DISPLAY_STATUS_META[p.displayStatus] || window.SHDStore.DISPLAY_STATUS_META.active;
            const tagMeta = window.SHDStore.MARKETING_TAG_META[p.marketingTag || ''] || window.SHDStore.MARKETING_TAG_META[''];

            let sizeCells = '';
            for (let sz = 36; sz <= 44; sz++) {
                const info = window.SHDStore.getSizeStockBreakdown(p, sz);
                const isEmpty = info.physical === 0 && info.reserved === 0;
                const isOut = info.physical > 0 && info.available === 0;
                const isLow = info.physical > 0 && info.available > 0 && info.available <= 3;
                const stateCls = isEmpty ? 'is-empty' : (isOut ? 'is-out' : (isLow ? 'is-low' : ''));

                sizeCells += `
                    <td style="padding:6px 4px; text-align:center;">
                        <div class="size-cell-box ${stateCls}" title="Size ${sz}: Vật lý ${info.physical} | Giữ chỗ ${info.reserved} | Khả dụng ${info.available}. Bấm để điều chỉnh nhanh +/-" onclick="SHDAdminApp.openQuickStockModal(${p.id}, ${sz})">
                            <span class="size-cell-avail">${isEmpty ? '–' : info.available}</span>
                            ${isEmpty
                                ? `<span class="size-cell-meta">0/0</span>`
                                : `<span class="size-cell-meta">VL:${info.physical}${info.reserved > 0 ? ` · <b class="res-flag">G:${info.reserved}</b>` : ''}</span>`
                            }
                            <span class="size-quick-trigger">±</span>
                        </div>
                    </td>
                `;
            }

            return `
                <tr>
                    <td><strong>${idx + 1}</strong></td>
                    <td>
                        <div style="display:flex; align-items:center; gap:10px; min-width:210px;">
                            <img src="${imgUri}" alt="${escapeHtml(p.name)}" style="width:48px; height:48px; object-fit:cover; border-radius:8px; border:1px solid var(--eb-border); flex-shrink:0;">
                            <div>
                                <strong style="color:var(--eb-primary); display:block; font-size:0.88rem;">${escapeHtml(p.name)}</strong>
                                <span style="font-size:0.76rem; color:var(--eb-muted); display:block;">${escapeHtml(p.clientName || '')}</span>
                                <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:4px;">
                                    <span class="badge badge-primary">${escapeHtml(p.material)}</span>
                                    <span class="badge badge-danger">${escapeHtml(p.sole)}</span>
                                    <span class="badge ${p.style === 'Thể thao' ? 'badge-info' : 'badge-warning'}">${escapeHtml(p.style)}</span>
                                </div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="price-stack">
                            <span class="price-stack-retail">
                                ${window.SHDStore.formatVnd(p.price)}
                                ${discountPct > 0 ? `<span class="badge badge-danger" style="font-size:0.66rem; padding:1px 5px;">-${discountPct}%</span>` : ''}
                            </span>
                            <span class="price-stack-orig">Gốc: ${window.SHDStore.formatVnd(p.originalPrice)}</span>
                            <span class="price-stack-cost">Vốn: ${window.SHDStore.formatVnd(p.costPrice)}</span>
                            <span class="profit-pill">Lời: ${window.SHDStore.formatVnd(profitPerPair)} (${profitMargin}%)</span>
                        </div>
                    </td>
                    <td>
                        <div style="display:flex; flex-direction:column; gap:5px; min-width:105px;">
                            <span class="badge ${statusMeta.badge}">${escapeHtml(statusMeta.label)}</span>
                            ${tagMeta.label && p.marketingTag ? `<span class="badge ${tagMeta.badge}">${escapeHtml(tagMeta.label)}</span>` : `<span style="font-size:0.74rem; color:#94A3B8;">Không nhãn</span>`}
                        </div>
                    </td>
                    ${sizeCells}
                    <td style="text-align:center; background:#FFF5F5; min-width:86px;">
                        <div style="font-weight:900; color:var(--eb-accent); font-size:0.98rem;" title="Khả dụng bán">${rowAvail}</div>
                        <div style="font-size:0.7rem; color:var(--eb-muted);">VL: <strong>${rowPhys}</strong></div>
                        <div style="font-size:0.7rem; color:#B45309;">Giữ: <strong>${rowRes}</strong></div>
                    </td>
                    <td>
                        <div style="display:flex; flex-direction:column; gap:6px; min-width:110px;">
                            <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.openEditProductModal(${p.id})">Sửa giá &amp; Ảnh</button>
                            <span style="font-size:0.74rem; color:var(--eb-muted); text-align:center;">${gallery.length} ảnh album</span>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        let footerSizeCells = '';
        for (let sz = 36; sz <= 44; sz++) {
            footerSizeCells += `
                <td style="text-align:center; background:#EEF0FA; padding:8px 4px;">
                    <div style="font-weight:800; color:var(--eb-primary);">${sizeAvailTotals[sz]}</div>
                    <div style="font-size:0.66rem; color:var(--eb-muted);">VL:${sizePhysTotals[sz]}${sizeResTotals[sz] > 0 ? ` · G:${sizeResTotals[sz]}` : ''}</div>
                </td>
            `;
        }

        table.innerHTML = `
            <thead>
                <tr>
                    <th>STT</th>
                    <th>SẢN PHẨM &amp; MÃ KỸ THUẬT</th>
                    <th>GIÁ BÁN / VỐN / LỢI NHUẬN</th>
                    <th>HIỂN THỊ &amp; NHÃN</th>
                    <th style="text-align:center;">36</th>
                    <th style="text-align:center;">37</th>
                    <th style="text-align:center;">38</th>
                    <th style="text-align:center;">39</th>
                    <th style="text-align:center;">40</th>
                    <th style="text-align:center;">41</th>
                    <th style="text-align:center;">42</th>
                    <th style="text-align:center;">43</th>
                    <th style="text-align:center;">44</th>
                    <th style="text-align:center;">TỔNG KHO</th>
                    <th>THAO TÁC</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml}
                <tr>
                    <td colspan="4" style="font-weight:800; color:var(--eb-primary); background:#EEF0FA;">TỔNG CỘNG THEO TỪNG SIZE (KHẢ DỤNG / VẬT LÝ / GIỮ CHỖ)</td>
                    ${footerSizeCells}
                    <td style="text-align:center; font-weight:900; color:#FFFFFF; background:var(--eb-accent);">
                        <div style="font-size:1.02rem;">${grandAvail}</div>
                        <div style="font-size:0.68rem; opacity:0.92;">VL:${grandPhys} · G:${grandRes}</div>
                    </td>
                    <td style="background:#EEF0FA;"></td>
                </tr>
            </tbody>
        `;
    }

    /* =========================================================================
       MODAL CHỈNH SỬA NHANH TỒN KHO (+ / -) CÓ CHỌN LÝ DO BIẾN ĐỘNG
       ========================================================================= */

    function openQuickStockModal(productId, size) {
        const p = appState.products.find(function (item) { return item.id === productId; });
        if (!p) return;

        const info = window.SHDStore.getSizeStockBreakdown(p, size);
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const reasonOpts = window.SHDStore.STOCK_REASONS.map(function (r) {
            return `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`;
        }).join('');

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--eb-border); padding-bottom:10px;">
                <div>
                    <h3 style="color:var(--eb-primary);">Điều chỉnh nhanh tồn kho · Size ${size}</h3>
                    <p style="font-size:0.84rem; color:var(--eb-muted);">${escapeHtml(p.name)} (${escapeHtml(p.clientName || '')})</p>
                </div>
                <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin-bottom:16px;">
                <div style="background:#F8FAFC; border:1px solid var(--eb-border); border-radius:10px; padding:12px; text-align:center;">
                    <div style="font-size:0.78rem; color:var(--eb-muted);">Tồn vật lý hiện tại</div>
                    <strong style="font-size:1.35rem; color:var(--eb-primary);">${info.physical}</strong>
                </div>
                <div style="background:#FFFBEB; border:1px solid #FDE68A; border-radius:10px; padding:12px; text-align:center;">
                    <div style="font-size:0.78rem; color:#92400E;">Đang giữ chỗ</div>
                    <strong style="font-size:1.35rem; color:#B45309;">${info.reserved}</strong>
                </div>
                <div style="background:#ECFDF5; border:1px solid #A7F3D0; border-radius:10px; padding:12px; text-align:center;">
                    <div style="font-size:0.78rem; color:#065F46;">Khả dụng bán</div>
                    <strong style="font-size:1.35rem; color:#047857;">${info.available}</strong>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Loại điều chỉnh</label>
                    <select id="qsDirection" class="form-control">
                        <option value="plus">+ Tăng tồn kho (Nhập thêm)</option>
                        <option value="minus">- Giảm tồn kho (Xuất / Lỗi)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Số lượng đôi thay đổi</label>
                    <input type="number" id="qsQuantity" class="form-control" min="1" value="1">
                </div>
            </div>

            <div class="form-group" style="margin-bottom:12px;">
                <label>Lý do biến động (Bắt buộc lưu lịch sử kho)</label>
                <select id="qsReason" class="form-control">
                    ${reasonOpts}
                </select>
            </div>

            <div class="form-group" style="margin-bottom:16px;">
                <label>Ghi chú thêm</label>
                <input type="text" id="qsNote" class="form-control" placeholder="VD: Phiếu nhập xưởng đợt 2, kiểm kê kho sáng thứ 2...">
            </div>

            <div style="display:flex; gap:10px;">
                <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.submitQuickStockAdjust(${p.id}, ${size})">
                    Xác nhận cập nhật &amp; Ghi lịch sử kho
                </button>
            </div>
        `;

        openAdminModal(false);
    }

    async function submitQuickStockAdjust(productId, size) {
        const dir = document.getElementById('qsDirection').value;
        const qty = Math.max(1, Number(document.getElementById('qsQuantity').value || 0));
        const reason = document.getElementById('qsReason').value;
        const note = (document.getElementById('qsNote').value || '').trim();

        if (!reason) {
            alert('Vui lòng chọn lý do biến động tồn kho.');
            return;
        }

        const delta = dir === 'minus' ? -qty : qty;

        try {
            await getDS().updateStock({
                productId: productId,
                size: size,
                delta: delta,
                reason: reason,
                note: note,
                actor: getCurrentActor()
            });
            closeAdminModal();
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể điều chỉnh tồn kho.');
        }
    }

    /* =========================================================================
       TAB LỊCH SỬ XUẤT NHẬP KHO
       ========================================================================= */

    function renderStockHistoryTab() {
        const table = document.getElementById('tableStockHistory');
        if (!table) return;

        const filtered = appState.stockLogs.filter(function (log) {
            if (logFilterState.reason && log.reason !== logFilterState.reason) return false;
            if (logFilterState.keyword) {
                const kw = logFilterState.keyword.toLowerCase();
                const inName = (log.productName || '').toLowerCase().includes(kw);
                const inNote = (log.note || '').toLowerCase().includes(kw);
                if (!inName && !inNote) return false;
            }
            return true;
        });

        const rowsHtml = filtered.length === 0
            ? `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--eb-muted);">Chưa có bản ghi xuất nhập kho nào khớp bộ lọc.</td></tr>`
            : filtered.map(function (log) {
                let changeHtml = '';
                if (log.delta > 0) {
                    changeHtml = `<span class="stock-delta-pos">+${log.delta} vật lý</span>`;
                } else if (log.delta < 0) {
                    changeHtml = `<span class="stock-delta-neg">${log.delta} vật lý</span>`;
                }
                if (log.reservedDelta) {
                    const sign = log.reservedDelta > 0 ? '+' : '';
                    changeHtml += `${changeHtml ? '<br>' : ''}<span class="stock-delta-res">${sign}${log.reservedDelta} giữ chỗ</span>`;
                }
                if (!changeHtml) changeHtml = '<span style="color:var(--eb-muted);">0</span>';

                return `
                    <tr>
                        <td style="white-space:nowrap; font-size:0.82rem;">${escapeHtml(log.createdAt)}</td>
                        <td><strong style="color:var(--eb-primary);">${escapeHtml(log.productName)}</strong></td>
                        <td style="text-align:center;"><span class="badge badge-info">Size ${log.size}</span></td>
                        <td style="text-align:center;">${changeHtml}</td>
                        <td style="text-align:center; font-size:0.84rem;">
                            ${log.beforePhysical} &rarr; <strong>${log.afterPhysical}</strong>
                        </td>
                        <td><span class="badge badge-primary">${escapeHtml(log.reason)}</span></td>
                        <td style="font-size:0.82rem;">
                            <div>${escapeHtml(log.note || '-')}</div>
                            <div style="font-size:0.74rem; color:var(--eb-muted);">Thực hiện: ${escapeHtml(log.actor || 'Hệ thống')}</div>
                        </td>
                    </tr>
                `;
            }).join('');

        table.innerHTML = `
            <thead>
                <tr>
                    <th>Thời gian</th>
                    <th>Mã sản phẩm</th>
                    <th style="text-align:center;">Size</th>
                    <th style="text-align:center;">Biến động</th>
                    <th style="text-align:center;">Tồn vật lý</th>
                    <th>Lý do biến động</th>
                    <th>Ghi chú &amp; Người thực hiện</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        `;
    }

    /* =========================================================================
       TAB CẬP NHẬT HÌNH ẢNH WEB, ẢNH ĐỐI CHIẾU & MẪU ĐẾ (GIỮ NGUYÊN 100%)
       ========================================================================= */

    function renderSiteImagesTab() {
        const bannerTable = document.getElementById('tableSiteBannersManager');
        const prodImgTable = document.getElementById('tableProductMultiImageManager');

        if (bannerTable && appState.siteImages) {
            const siteImgs = appState.siteImages;
            const keys = Object.keys(siteImgs);

            bannerTable.innerHTML = `
                <thead>
                    <tr>
                        <th>VỊ TRÍ HÌNH ẢNH TRÊN WEB</th>
                        <th>XEM TRƯỚC ẢNH HIỆN TẠI</th>
                        <th>TẢI ẢNH MỚI TỪ MÁY TÍNH HOẶC DÁN LINK URL</th>
                    </tr>
                </thead>
                <tbody>
                    ${keys.map(function (key) {
                        const item = siteImgs[key];
                        return `
                            <tr>
                                <td>
                                    <strong style="color:var(--eb-primary); display:block;">${escapeHtml(item.title)}</strong>
                                    <span style="font-size:0.8rem; color:var(--eb-muted);">${escapeHtml(item.subtitle)}</span>
                                </td>
                                <td>
                                    <img src="${item.url}" alt="${escapeHtml(item.title)}" style="width:140px; height:84px; object-fit:cover; border-radius:10px; border:1px solid var(--eb-border);">
                                </td>
                                <td>
                                    <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                                        <label class="btn btn-sm btn-primary" style="cursor:pointer;">
                                            Tải ảnh từ máy
                                            <input type="file" accept="image/*" style="display:none;" onchange="SHDAdminApp.uploadSiteBannerFile('${key}', this)">
                                        </label>
                                        <input type="text" id="bannerUrlInput_${key}" class="form-control" style="max-width:260px;" value="${escapeHtml(item.url)}" placeholder="Hoặc dán đường dẫn ảnh...">
                                        <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.saveSiteBannerUrl('${key}')">Lưu URL</button>
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            `;
        }

        if (prodImgTable) {
            const products = appState.products;
            prodImgTable.innerHTML = `
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>MÃ GIÀY &amp; TÊN HIỂN THỊ</th>
                        <th>ALBUM HÌNH ẢNH HIỆN CÓ</th>
                        <th>THÊM NHIỀU ẢNH MỚI</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(function (p, idx) {
                        const gallery = window.SHDStore.getProductGallery(p);
                        const thumbsHtml = gallery.map(function (imgUrl, gIdx) {
                            return `
                                <div style="position:relative; width:64px; height:64px; border-radius:10px; overflow:hidden; border:2px solid ${gIdx === 0 ? 'var(--eb-accent)' : 'var(--eb-border)'}; flex-shrink:0;">
                                    <img src="${imgUrl}" alt="Ảnh ${gIdx + 1}" style="width:100%; height:100%; object-fit:cover;">
                                    ${gIdx === 0 ? `<span style="position:absolute; bottom:0; left:0; right:0; background:var(--eb-accent); color:#FFF; font-size:0.6rem; text-align:center; font-weight:700;">Ảnh chính</span>` : ''}
                                </div>
                            `;
                        }).join('');

                        return `
                            <tr>
                                <td><strong>${idx + 1}</strong></td>
                                <td>
                                    <strong style="color:var(--eb-primary); display:block;">${escapeHtml(p.name)}</strong>
                                    <span style="font-size:0.8rem; color:var(--eb-muted);">${escapeHtml(p.clientName || '')}</span>
                                </td>
                                <td>
                                    <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                                        ${thumbsHtml}
                                    </div>
                                </td>
                                <td>
                                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                                        <label class="btn btn-sm btn-accent" style="cursor:pointer;">
                                            + Tải thêm nhiều ảnh
                                            <input type="file" accept="image/*" multiple style="display:none;" onchange="SHDAdminApp.uploadMultiplePhotosDirect(${p.id}, this)">
                                        </label>
                                        <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openEditProductModal(${p.id})">
                                            Quản lý album
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            `;
        }
    }

    async function uploadSiteBannerFile(bannerKey, fileInput) {
        if (!fileInput.files || !fileInput.files[0]) return;

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const fd = new FormData();
                fd.append('folder', 'banners');
                fd.append('file', fileInput.files[0]);
                const upRes = await window.SHDStore.callApi('upload_image', { formData: fd });
                await getDS().updateWebBanner(bannerKey, upRes.urls[0]);
                await reloadAndRefresh();
                alert('Đã tải ảnh lên máy chủ và cập nhật thành công!');
            } catch (err) {
                alert(err.message || 'Lỗi khi tải ảnh lên hosting.');
            }
            return;
        }

        const reader = new FileReader();
        reader.onload = async function (e) {
            await getDS().updateWebBanner(bannerKey, e.target.result);
            await reloadAndRefresh();
        };
        reader.readAsDataURL(fileInput.files[0]);
    }

    async function saveSiteBannerUrl(bannerKey) {
        const inp = document.getElementById('bannerUrlInput_' + bannerKey);
        if (!inp || !inp.value.trim()) return;
        try {
            await getDS().updateWebBanner(bannerKey, inp.value.trim());
            await reloadAndRefresh();
            alert('Đã cập nhật hình ảnh tiêu đề thành công!');
        } catch (err) {
            alert(err.message || 'Không thể lưu URL ảnh.');
        }
    }

    async function uploadMultiplePhotosDirect(productId, fileInput) {
        if (!fileInput.files || fileInput.files.length === 0) return;
        const files = Array.from(fileInput.files);
        const p = appState.products.find(function (item) { return item.id === productId; });
        if (!p) return;

        const currentGallery = window.SHDStore.getProductGallery(p).slice();

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const fd = new FormData();
                fd.append('folder', 'products');
                files.forEach(function (f) { fd.append('files[]', f); });
                const upRes = await window.SHDStore.callApi('upload_image', { formData: fd });
                await getDS().updateProductGallery(productId, upRes.urls.concat(currentGallery));
                await reloadAndRefresh();
            } catch (err) {
                alert(err.message || 'Lỗi khi tải nhiều ảnh lên hosting.');
            }
            return;
        }

        let loaded = 0;
        files.forEach(function (file) {
            const reader = new FileReader();
            reader.onload = async function (e) {
                currentGallery.unshift(e.target.result);
                loaded++;
                if (loaded === files.length) {
                    await getDS().updateProductGallery(productId, currentGallery);
                    await reloadAndRefresh();
                }
            };
            reader.readAsDataURL(file);
        });
    }

    function renderPhotoReferenceTab() {
        const table = document.getElementById('tablePhotoReference');
        if (!table) return;

        table.innerHTML = `
            <thead>
                <tr>
                    <th>STT</th>
                    <th>TÊN SẢN PHẨM</th>
                    <th>ẢNH THỰC TẾ</th>
                    <th>CHẤT LIỆU / ĐẾ</th>
                    <th>GHI CHÚ</th>
                    <th>KIỂM HÀNG</th>
                </tr>
            </thead>
            <tbody>
                ${appState.products.map(function (p, idx) {
                    const gallery = window.SHDStore.getProductGallery(p);
                    const imgUri = gallery[0];
                    return `
                        <tr>
                            <td><strong>${idx + 1}</strong></td>
                            <td><strong>${escapeHtml(p.name)}</strong></td>
                            <td>
                                <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                                    <img src="${imgUri}" alt="${escapeHtml(p.name)}" style="width:72px; height:60px; object-fit:cover; background:var(--eb-bg); border-radius:8px; border:1px solid var(--eb-border);">
                                    <span class="badge badge-info">${gallery.length} ảnh</span>
                                    <label class="btn btn-sm btn-outline" style="cursor:pointer;">
                                        + Thêm nhiều ảnh
                                        <input type="file" accept="image/*" multiple style="display:none;" onchange="SHDAdminApp.uploadMultiplePhotosDirect(${p.id}, this)">
                                    </label>
                                </div>
                            </td>
                            <td><span class="badge badge-primary">${escapeHtml(p.material)} / ${escapeHtml(p.sole)}</span></td>
                            <td>${escapeHtml(p.note || '')}</td>
                            <td>
                                <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-weight:600; color:${p.checked ? 'var(--shd-success)' : 'var(--eb-muted)'};">
                                    <input type="checkbox" ${p.checked ? 'checked' : ''} onchange="SHDAdminApp.toggleCheckStatus(${p.id}, this.checked)">
                                    ${p.checked ? 'Đã kiểm khớp' : 'Chưa kiểm'}
                                </label>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        `;
    }

    function renderSoleMoldReferenceTab() {
        const table = document.getElementById('tableSoleMoldReference');
        if (!table) return;

        table.innerHTML = `
            <thead>
                <tr>
                    <th>MÃ ĐẾ</th>
                    <th>DÒNG GIÀY</th>
                    <th>ẢNH MẪU</th>
                    <th>NHẬN DIỆN</th>
                    <th>GHI CHÚ</th>
                </tr>
            </thead>
            <tbody>
                ${window.SHDStore.SOLE_CODES.map(function (s) {
                    const imgUri = window.SHDStore.renderSoleMoldSvgDataUri(s.code);
                    return `
                        <tr>
                            <td><span class="badge badge-danger" style="font-size:0.95rem;">${escapeHtml(s.code)}</span></td>
                            <td><strong>${escapeHtml(s.line)}</strong></td>
                            <td>
                                <img src="${imgUri}" alt="Mẫu đế ${escapeHtml(s.code)}" style="width:120px; height:72px; object-fit:cover; border-radius:8px; border:1px solid var(--eb-border);">
                            </td>
                            <td><strong>${escapeHtml(s.identify)}</strong></td>
                            <td>${escapeHtml(s.note || '')}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        `;
    }

    /* =========================================================================
       TAB VÒNG ĐỜI ĐƠN HÀNG & HÓA ĐƠN TỰ ĐỘNG ĐỒNG BỘ KHO
       ========================================================================= */

    function renderOrdersTab() {
        const table = document.getElementById('tableAdminOrders');
        if (!table) return;

        const filtered = appState.orders.filter(function (o) {
            if (orderFilterState.status && o.status !== orderFilterState.status) return false;
            if (orderFilterState.keyword) {
                const kw = orderFilterState.keyword.toLowerCase();
                const inCode = (o.orderCode || '').toLowerCase().includes(kw);
                const inName = (o.customerName || '').toLowerCase().includes(kw);
                const inPhone = (o.customerPhone || '').toLowerCase().includes(kw);
                const inTrack = (o.trackingCode || '').toLowerCase().includes(kw);
                if (!inCode && !inName && !inPhone && !inTrack) return false;
            }
            return true;
        });

        const statusKeys = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled', 'returned'];

        const rowsHtml = filtered.length === 0
            ? `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--eb-muted);">Chưa có đơn hàng nào khớp bộ lọc.</td></tr>`
            : filtered.map(function (o) {
                const stMeta = window.SHDStore.ORDER_STATUS_META[o.status] || window.SHDStore.ORDER_STATUS_META.pending;
                const itemsText = (o.items || []).map(function (i) {
                    return `<div><strong>${escapeHtml(i.name || i.clientName)}</strong> · Size ${i.size} × ${i.quantity}</div>`;
                }).join('');

                const statusOptionsHtml = statusKeys.map(function (k) {
                    const m = window.SHDStore.ORDER_STATUS_META[k];
                    return `<option value="${k}" ${o.status === k ? 'selected' : ''}>${escapeHtml(m.label)}</option>`;
                }).join('');

                const carrierOptionsHtml = `<option value="">-- Chọn đơn vị VC --</option>` + window.SHDStore.CARRIER_OPTIONS.map(function (c) {
                    return `<option value="${escapeHtml(c)}" ${o.carrier === c ? 'selected' : ''}>${escapeHtml(c)}</option>`;
                }).join('');

                const phaseLabel = o.stockPhase === 'reserved'
                    ? 'Kho: Đang giữ chỗ'
                    : (o.stockPhase === 'deducted' ? 'Kho: Đã xuất vật lý' : 'Kho: Đã giải phóng / hoàn');

                return `
                    <tr>
                        <td>
                            <strong style="color:var(--eb-primary);">${escapeHtml(o.orderCode)}</strong>
                            <div style="font-size:0.75rem; color:var(--eb-muted);">${escapeHtml(o.createdAt)}</div>
                            <span class="badge ${stMeta.badge}" style="margin-top:4px;">${escapeHtml(stMeta.label)}</span>
                            <div style="font-size:0.72rem; color:var(--eb-muted); margin-top:4px;">${phaseLabel}</div>
                        </td>
                        <td>
                            <strong>${escapeHtml(o.customerName)}</strong>
                            <div style="font-size:0.82rem;">${escapeHtml(o.customerPhone)}</div>
                            <div style="font-size:0.76rem; color:var(--eb-muted); max-width:200px;">${escapeHtml(o.shippingAddress)}</div>
                        </td>
                        <td style="font-size:0.82rem;">${itemsText}</td>
                        <td>
                            <div style="font-weight:800; color:var(--eb-accent); font-size:0.94rem; margin-bottom:6px;">
                                ${window.SHDStore.formatVnd(o.totalAmount)}
                            </div>
                            <select class="order-mini-input" style="margin-bottom:5px;" onchange="SHDAdminApp.updateOrderShippingMeta('${escapeHtml(o.orderCode)}', 'paymentMethod', this.value)">
                                <option value="COD" ${o.paymentMethod === 'COD' ? 'selected' : ''}>COD (Thu hộ)</option>
                                <option value="Chuyển khoản" ${o.paymentMethod === 'Chuyển khoản' ? 'selected' : ''}>Chuyển khoản</option>
                            </select>
                            <select class="order-mini-input" style="font-weight:700; color:${o.paymentStatus === 'paid' ? '#047857' : '#B45309'};" onchange="SHDAdminApp.updateOrderShippingMeta('${escapeHtml(o.orderCode)}', 'paymentStatus', this.value)">
                                <option value="unpaid" ${o.paymentStatus !== 'paid' ? 'selected' : ''}>Chưa thu tiền</option>
                                <option value="paid" ${o.paymentStatus === 'paid' ? 'selected' : ''}>Đã thu tiền</option>
                            </select>
                        </td>
                        <td>
                            <div class="order-shipping-box">
                                <select class="order-mini-input" onchange="SHDAdminApp.updateOrderShippingMeta('${escapeHtml(o.orderCode)}', 'carrier', this.value)">
                                    ${carrierOptionsHtml}
                                </select>
                                <input type="text" class="order-mini-input" value="${escapeHtml(o.trackingCode || '')}" placeholder="Nhập mã vận đơn..." onblur="SHDAdminApp.updateOrderShippingMeta('${escapeHtml(o.orderCode)}', 'trackingCode', this.value)">
                            </div>
                        </td>
                        <td>
                            <select class="order-status-select" onchange="SHDAdminApp.changeOrderStatus('${escapeHtml(o.orderCode)}', this.value)">
                                ${statusOptionsHtml}
                            </select>
                        </td>
                        <td>
                            <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openInvoiceModal('${escapeHtml(o.orderCode)}')">
                                In hóa đơn
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');

        table.innerHTML = `
            <thead>
                <tr>
                    <th>Mã đơn &amp; Trạng thái kho</th>
                    <th>Khách hàng &amp; Địa chỉ</th>
                    <th>Chi tiết đôi giày</th>
                    <th>Thanh toán</th>
                    <th>Vận chuyển &amp; Mã vận đơn</th>
                    <th>Chuyển vòng đời đơn</th>
                    <th>Hóa đơn</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        `;
    }

    async function changeOrderStatus(orderCode, nextStatus) {
        try {
            await getDS().updateOrderStatus(orderCode, nextStatus, { actor: getCurrentActor() });
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể chuyển trạng thái đơn hàng.');
            renderOrdersTab();
        }
    }

    async function updateOrderShippingMeta(orderCode, field, value) {
        try {
            const patch = {};
            patch[field] = String(value || '').trim();
            await getDS().updateOrderMeta(orderCode, patch);
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể cập nhật thông tin vận đơn / thanh toán.');
        }
    }

    function openCreateTestOrderModal() {
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const activeProducts = appState.products.filter(function (p) {
            return window.SHDStore.getProductAvailableTotal(p) > 0;
        });

        const prodOptions = activeProducts.map(function (p) {
            const avail = window.SHDStore.getProductAvailableTotal(p);
            return `<option value="${p.id}">${escapeHtml(p.name)} — ${window.SHDStore.formatVnd(p.price)} (Khả dụng: ${avail} đôi)</option>`;
        }).join('');

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--eb-border); padding-bottom:10px;">
                <div>
                    <h3 style="color:var(--eb-primary);">Tạo đơn hàng mới / Đơn kiểm thử luồng kho</h3>
                    <p style="font-size:0.84rem; color:var(--eb-muted);">Tạo đơn mới ở trạng thái "Chờ xác nhận" sẽ tự động cộng số lượng đúng size vào mục "Đang giữ chỗ".</p>
                </div>
                <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Tên khách hàng</label>
                    <input type="text" id="testOrdName" class="form-control" value="Lê Văn Khánh">
                </div>
                <div class="form-group">
                    <label>Số điện thoại</label>
                    <input type="text" id="testOrdPhone" class="form-control" value="0905123456">
                </div>
            </div>
            <div class="form-group" style="margin-bottom:12px;">
                <label>Địa chỉ giao hàng</label>
                <input type="text" id="testOrdAddress" class="form-control" value="82 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh">
            </div>
            <div style="display:grid; grid-template-columns: 2fr 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Chọn mẫu giày</label>
                    <select id="testOrdProduct" class="form-control" onchange="SHDAdminApp.refreshTestOrderSizes()">
                        ${prodOptions}
                    </select>
                </div>
                <div class="form-group">
                    <label>Chọn Size</label>
                    <select id="testOrdSize" class="form-control"></select>
                </div>
                <div class="form-group">
                    <label>Số lượng</label>
                    <input type="number" id="testOrdQty" class="form-control" min="1" value="1">
                </div>
            </div>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:16px;">
                <div class="form-group">
                    <label>Phương thức thanh toán</label>
                    <select id="testOrdPayMethod" class="form-control">
                        <option value="COD">COD (Thu hộ khi giao)</option>
                        <option value="Chuyển khoản">Chuyển khoản ngân hàng</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Đơn vị vận chuyển dự kiến</label>
                    <select id="testOrdCarrier" class="form-control">
                        ${window.SHDStore.CARRIER_OPTIONS.map(function (c) { return `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`; }).join('')}
                    </select>
                </div>
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.submitTestOrder()">
                Tạo đơn &amp; Tự động giữ chỗ tồn kho
            </button>
        `;

        openAdminModal(false);
        refreshTestOrderSizes();
    }

    function refreshTestOrderSizes() {
        const prodSel = document.getElementById('testOrdProduct');
        const sizeSel = document.getElementById('testOrdSize');
        if (!prodSel || !sizeSel) return;

        const pid = Number(prodSel.value);
        const p = appState.products.find(function (x) { return x.id === pid; });
        if (!p) return;

        let html = '';
        for (let sz = 36; sz <= 44; sz++) {
            const info = window.SHDStore.getSizeStockBreakdown(p, sz);
            if (info.available > 0) {
                html += `<option value="${sz}">Size ${sz} (Khả dụng: ${info.available})</option>`;
            }
        }
        sizeSel.innerHTML = html || `<option value="">Hết hàng khả dụng</option>`;
    }

    async function submitTestOrder() {
        const name = (document.getElementById('testOrdName').value || '').trim();
        const phone = (document.getElementById('testOrdPhone').value || '').trim();
        const addr = (document.getElementById('testOrdAddress').value || '').trim();
        const pid = Number(document.getElementById('testOrdProduct').value);
        const size = Number(document.getElementById('testOrdSize').value);
        const qty = Math.max(1, Number(document.getElementById('testOrdQty').value || 1));
        const payMethod = document.getElementById('testOrdPayMethod').value;
        const carrier = document.getElementById('testOrdCarrier').value;

        const p = appState.products.find(function (x) { return x.id === pid; });
        if (!name || !phone || !p || !size) {
            alert('Vui lòng nhập đầy đủ thông tin khách hàng và chọn size còn hàng khả dụng.');
            return;
        }

        try {
            await getDS().createOrder({
                customerName: name,
                customerPhone: phone,
                shippingAddress: addr || 'Nhận tại cửa hàng SHD',
                paymentMethod: payMethod,
                paymentStatus: 'unpaid',
                carrier: carrier,
                trackingCode: '',
                actor: getCurrentActor(),
                items: [
                    {
                        productId: p.id,
                        name: p.name,
                        clientName: p.clientName || p.name,
                        size: size,
                        quantity: qty,
                        price: p.price
                    }
                ]
            });
            closeAdminModal();
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể tạo đơn hàng.');
        }
    }

    function openInvoiceModal(orderCode) {
        const ord = appState.orders.find(function (o) { return o.orderCode === orderCode; });
        if (!ord) return;
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const stMeta = window.SHDStore.ORDER_STATUS_META[ord.status] || window.SHDStore.ORDER_STATUS_META.pending;

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:2px solid var(--eb-primary); padding-bottom:12px;">
                <div style="display:flex; align-items:center; gap:12px;">
                    <img src="assets/brand/shd-logo.png" alt="Logo SHD" style="height:46px; width:auto;">
                    <div>
                        <h3 style="color:var(--eb-primary);">PHIẾU XUẤT KHO &amp; HÓA ĐƠN BÁN HÀNG</h3>
                        <span style="font-size:0.82rem; color:var(--eb-muted);">Thương hiệu giày SHD Shoes · Hotline 1900 6868</span>
                    </div>
                </div>
                <div class="no-print" style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-sm btn-primary" onclick="window.print()">In phiếu</button>
                    <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:14px; margin-bottom:16px; font-size:0.86rem; background:#F8FAFC; padding:14px; border-radius:10px; border:1px solid var(--eb-border);">
                <div>
                    <div><strong>Mã đơn hàng:</strong> ${escapeHtml(ord.orderCode)}</div>
                    <div><strong>Ngày tạo:</strong> ${escapeHtml(ord.createdAt)}</div>
                    <div><strong>Trạng thái:</strong> ${escapeHtml(stMeta.label)}</div>
                </div>
                <div>
                    <div><strong>Khách hàng:</strong> ${escapeHtml(ord.customerName)} (${escapeHtml(ord.customerPhone)})</div>
                    <div><strong>Địa chỉ:</strong> ${escapeHtml(ord.shippingAddress)}</div>
                    <div><strong>Vận chuyển:</strong> ${escapeHtml(ord.carrier || 'Chưa chọn')} ${ord.trackingCode ? ('· Mã: ' + escapeHtml(ord.trackingCode)) : ''}</div>
                    <div><strong>Thanh toán:</strong> ${escapeHtml(ord.paymentMethod)} (${ord.paymentStatus === 'paid' ? 'Đã thu' : 'Chưa thu'})</div>
                </div>
            </div>

            <div class="table-responsive" style="margin-bottom:16px;">
                <table class="shd-table">
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Sản phẩm</th>
                            <th style="text-align:center;">Size</th>
                            <th style="text-align:center;">SL</th>
                            <th style="text-align:right;">Đơn giá</th>
                            <th style="text-align:right;">Thành tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${(ord.items || []).map(function (it, idx) {
                            const lineTotal = Number(it.price || 0) * Number(it.quantity || 1);
                            return `
                                <tr>
                                    <td>${idx + 1}</td>
                                    <td><strong>${escapeHtml(it.name || it.clientName)}</strong></td>
                                    <td style="text-align:center;">${it.size}</td>
                                    <td style="text-align:center;">${it.quantity}</td>
                                    <td style="text-align:right;">${window.SHDStore.formatVnd(it.price)}</td>
                                    <td style="text-align:right; font-weight:700;">${window.SHDStore.formatVnd(lineTotal)}</td>
                                </tr>
                            `;
                        }).join('')}
                        <tr>
                            <td colspan="5" style="text-align:right; font-weight:800; color:var(--eb-primary);">TỔNG THANH TOÁN</td>
                            <td style="text-align:right; font-weight:900; font-size:1.05rem; color:var(--eb-accent);">${window.SHDStore.formatVnd(ord.totalAmount)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;

        openAdminModal(true);
    }

    /* =========================================================================
       MODAL THÊM / SỬA SẢN PHẨM (GIÁ BÁN, GIÁ GỐC, GIÁ VỐN, TRẠNG THÁI, NHÃN, ALBUM, SIZE)
       ========================================================================= */

    function renderModalDraftGallery() {
        const container = document.getElementById('modalDraftGalleryGrid');
        if (!container) return;

        if (modalGalleryDraft.length === 0) {
            container.innerHTML = `<p style="font-size:0.84rem; color:var(--eb-muted); grid-column:1/-1;">Chưa có ảnh nào được chọn. Hệ thống sẽ tự động gắn bộ ảnh Sneaker mặc định nếu để trống.</p>`;
            return;
        }

        container.innerHTML = modalGalleryDraft.map(function (imgUrl, idx) {
            return `
                <div class="admin-img-card">
                    ${idx === 0 ? `<span class="img-badge-main">Ảnh bìa chính</span>` : ''}
                    <img src="${imgUrl}" alt="Ảnh ${idx + 1}">
                    <div class="img-card-actions">
                        ${idx > 0 ? `<button type="button" class="btn btn-sm btn-primary" style="padding:2px 6px; font-size:0.68rem;" onclick="SHDAdminApp.setDraftMainPhoto(${idx})">Đặt chính</button>` : `<span style="color:#FFF; font-size:0.68rem; font-weight:700;">#1</span>`}
                        <button type="button" class="btn btn-sm btn-accent" style="padding:2px 6px; font-size:0.68rem;" onclick="SHDAdminApp.removeDraftPhoto(${idx})">Xóa</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    async function handleDraftMultiFileSelect(fileInput) {
        if (!fileInput.files || fileInput.files.length === 0) return;
        const files = Array.from(fileInput.files);

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const fd = new FormData();
                fd.append('folder', 'products');
                files.forEach(function (f) { fd.append('files[]', f); });
                const upRes = await window.SHDStore.callApi('upload_image', { formData: fd });
                upRes.urls.forEach(function (u) { modalGalleryDraft.push(u); });
                renderModalDraftGallery();
            } catch (err) {
                alert(err.message || 'Lỗi khi tải ảnh lên máy chủ.');
            }
            return;
        }

        let count = 0;
        files.forEach(function (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                modalGalleryDraft.push(e.target.result);
                count++;
                if (count === files.length) {
                    renderModalDraftGallery();
                }
            };
            reader.readAsDataURL(file);
        });
    }

    function addDraftPhotoByUrl() {
        const inp = document.getElementById('draftPhotoUrlInput');
        if (!inp || !inp.value.trim()) return;
        modalGalleryDraft.push(inp.value.trim());
        inp.value = '';
        renderModalDraftGallery();
    }

    function setDraftMainPhoto(idx) {
        if (idx <= 0 || idx >= modalGalleryDraft.length) return;
        const chosen = modalGalleryDraft.splice(idx, 1)[0];
        modalGalleryDraft.unshift(chosen);
        renderModalDraftGallery();
    }

    function removeDraftPhoto(idx) {
        modalGalleryDraft.splice(idx, 1);
        renderModalDraftGallery();
    }

    function buildMultiImageEditorBlockHtml() {
        return `
            <div style="background:var(--eb-bg); padding:14px 16px; border-radius:12px; border:1px solid var(--eb-border); margin-bottom:16px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <strong style="color:var(--eb-primary); font-size:0.92rem;">Album hình ảnh sản phẩm</strong>
                    <label class="btn btn-sm btn-accent" style="cursor:pointer;">
                        + Chọn nhiều ảnh từ máy
                        <input type="file" accept="image/*" multiple style="display:none;" onchange="SHDAdminApp.handleDraftMultiFileSelect(this)">
                    </label>
                </div>
                <div style="display:flex; gap:8px; margin-bottom:10px;">
                    <input type="text" id="draftPhotoUrlInput" class="form-control" placeholder="Hoặc dán đường dẫn URL hình ảnh rồi bấm Thêm...">
                    <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.addDraftPhotoByUrl()">+ Thêm URL ảnh</button>
                </div>
                <div class="admin-multi-img-grid" id="modalDraftGalleryGrid"></div>
            </div>
        `;
    }

    function updateLiveMarginPreview(prefix) {
        const priceEl = document.getElementById(prefix + 'SalePrice');
        const origEl = document.getElementById(prefix + 'OriginalPrice');
        const costEl = document.getElementById(prefix + 'CostPrice');
        const previewEl = document.getElementById(prefix + 'PricingPreview');
        if (!priceEl || !origEl || !costEl || !previewEl) return;

        const price = Number(priceEl.value || 0);
        const orig = Number(origEl.value || 0);
        const cost = Number(costEl.value || 0);
        const discount = orig > price && orig > 0 ? Math.round(((orig - price) / orig) * 100) : 0;
        const profit = price - cost;
        const margin = price > 0 ? Math.round((profit / price) * 100) : 0;

        previewEl.innerHTML = `
            Giảm giá hiển thị: <strong style="color:var(--eb-accent);">-${discount}%</strong> ·
            Lợi nhuận dự kiến: <strong style="color:${profit >= 0 ? '#047857' : 'var(--eb-accent)'};">${window.SHDStore.formatVnd(profit)} / đôi (${margin}%)</strong>
        `;
    }

    function openEditProductModal(productId) {
        const p = appState.products.find(function (item) { return item.id === productId; });
        if (!p) return;

        modalGalleryDraft = window.SHDStore.getProductGallery(p).slice();
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        let sizeInputsHtml = '';
        for (let sz = 36; sz <= 44; sz++) {
            const info = window.SHDStore.getSizeStockBreakdown(p, sz);
            sizeInputsHtml += `
                <div style="background:#F8FAFC; border:1px solid var(--eb-border); border-radius:8px; padding:8px;">
                    <label style="font-size:0.8rem; font-weight:800; color:var(--eb-primary); display:flex; justify-content:space-between; margin-bottom:4px;">
                        <span>Size ${sz}</span>
                        <span style="font-size:0.72rem; color:#B45309;">Giữ: ${info.reserved}</span>
                    </label>
                    <input type="number" min="${info.reserved}" class="form-control js-edit-size-input" data-size="${sz}" value="${info.physical}">
                    <div style="font-size:0.7rem; color:#047857; margin-top:3px;">Khả dụng: ${info.available}</div>
                </div>
            `;
        }

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--eb-border); padding-bottom:10px;">
                <div>
                    <h3 style="color:var(--eb-primary);">Chỉnh sửa sản phẩm: ${escapeHtml(p.name)}</h3>
                    <p style="font-size:0.82rem; color:var(--eb-muted);">Mã kỹ thuật: ${escapeHtml(p.material)} · Đế ${escapeHtml(p.sole)} · Màu thân ${escapeHtml(p.bodyColor)}</p>
                </div>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: 1.5fr 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Tên thương mại hiển thị khách hàng</label>
                    <input type="text" id="editClientName" class="form-control" value="${escapeHtml(p.clientName || '')}">
                </div>
                <div class="form-group">
                    <label>Trạng thái hiển thị</label>
                    <select id="editDisplayStatus" class="form-control">
                        <option value="active" ${p.displayStatus === 'active' ? 'selected' : ''}>Đang bán</option>
                        <option value="hidden" ${p.displayStatus === 'hidden' ? 'selected' : ''}>Tạm ẩn</option>
                        <option value="discontinued" ${p.displayStatus === 'discontinued' ? 'selected' : ''}>Ngừng bán</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Nhãn tiếp thị</label>
                    <select id="editMarketingTag" class="form-control">
                        <option value="" ${!p.marketingTag ? 'selected' : ''}>Không nhãn</option>
                        <option value="new" ${p.marketingTag === 'new' ? 'selected' : ''}>Mới về</option>
                        <option value="bestseller" ${p.marketingTag === 'bestseller' ? 'selected' : ''}>Bán chạy</option>
                        <option value="sale" ${p.marketingTag === 'sale' ? 'selected' : ''}>Sale</option>
                    </select>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:8px;">
                <div class="form-group">
                    <label>Giá bán lẻ (VNĐ)</label>
                    <input type="number" id="editSalePrice" class="form-control" value="${p.price}" oninput="SHDAdminApp.updateLiveMarginPreview('edit')">
                </div>
                <div class="form-group">
                    <label>Giá gốc / niêm yết (VNĐ)</label>
                    <input type="number" id="editOriginalPrice" class="form-control" value="${p.originalPrice}" oninput="SHDAdminApp.updateLiveMarginPreview('edit')">
                </div>
                <div class="form-group">
                    <label>Giá vốn nhập kho (VNĐ)</label>
                    <input type="number" id="editCostPrice" class="form-control" value="${p.costPrice}" oninput="SHDAdminApp.updateLiveMarginPreview('edit')">
                </div>
            </div>
            <div id="editPricingPreview" style="font-size:0.84rem; background:#EEF0FA; padding:8px 12px; border-radius:8px; margin-bottom:14px; color:var(--eb-primary);"></div>

            ${buildMultiImageEditorBlockHtml()}

            <h4 style="margin-bottom:8px; color:var(--eb-primary);">Tồn kho vật lý theo từng Size (36–44):</h4>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin-bottom:14px;">
                ${sizeInputsHtml}
            </div>

            <div class="form-group" style="margin-bottom:14px;">
                <label>Ghi chú kiểm hàng</label>
                <input type="text" id="editProductNote" class="form-control" value="${escapeHtml(p.note || '')}">
            </div>

            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveEditedProduct(${p.id})">
                Lưu cập nhật thông tin thương mại, hình ảnh &amp; tồn kho
            </button>
        `;

        renderModalDraftGallery();
        updateLiveMarginPreview('edit');
        openAdminModal(true);
    }

    async function saveEditedProduct(productId) {
        const p = appState.products.find(function (item) { return item.id === productId; });
        if (!p) return;

        const sizesPayload = {};
        document.querySelectorAll('.js-edit-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            sizesPayload[sz] = Math.max(0, Number(inp.value || 0));
        });

        const payload = {
            id: productId,
            clientName: (document.getElementById('editClientName').value || '').trim() || p.clientName,
            price: Math.max(0, Number(document.getElementById('editSalePrice').value || p.price)),
            originalPrice: Math.max(0, Number(document.getElementById('editOriginalPrice').value || p.originalPrice)),
            costPrice: Math.max(0, Number(document.getElementById('editCostPrice').value || p.costPrice)),
            displayStatus: document.getElementById('editDisplayStatus').value || 'active',
            marketingTag: document.getElementById('editMarketingTag').value || '',
            sizes: sizesPayload,
            gallery: modalGalleryDraft.slice(),
            note: (document.getElementById('editProductNote').value || '').trim(),
            actor: getCurrentActor()
        };

        try {
            await getDS().saveProduct(payload, false);
            closeAdminModal();
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể lưu cập nhật sản phẩm.');
        }
    }

    function openAddProductModal() {
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        modalGalleryDraft = [];

        let sizeInputsHtml = '';
        for (let sz = 36; sz <= 44; sz++) {
            sizeInputsHtml += `
                <div>
                    <label style="font-size:0.8rem; font-weight:700;">Size ${sz}</label>
                    <input type="number" min="0" class="form-control js-new-size-input" data-size="${sz}" value="5">
                </div>
            `;
        }

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--eb-border); padding-bottom:10px;">
                <h3 style="color:var(--eb-primary);">Thêm mẫu giày mới vào hệ thống SHD</h3>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: 1.5fr 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Tên hiển thị cho Khách hàng</label>
                    <input type="text" id="newClientName" class="form-control" placeholder="VD: Giày Sneaker SHD Gold Sport Pro">
                </div>
                <div class="form-group">
                    <label>Trạng thái hiển thị</label>
                    <select id="newDisplayStatus" class="form-control">
                        <option value="active">Đang bán</option>
                        <option value="hidden">Tạm ẩn</option>
                        <option value="discontinued">Ngừng bán</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Nhãn tiếp thị</label>
                    <select id="newMarketingTag" class="form-control">
                        <option value="new">Mới về</option>
                        <option value="bestseller">Bán chạy</option>
                        <option value="sale">Sale</option>
                        <option value="">Không nhãn</option>
                    </select>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:8px;">
                <div class="form-group">
                    <label>Giá bán lẻ (VNĐ)</label>
                    <input type="number" id="newSalePrice" class="form-control" value="690000" oninput="SHDAdminApp.updateLiveMarginPreview('new')">
                </div>
                <div class="form-group">
                    <label>Giá gốc / niêm yết (VNĐ)</label>
                    <input type="number" id="newOriginalPrice" class="form-control" value="890000" oninput="SHDAdminApp.updateLiveMarginPreview('new')">
                </div>
                <div class="form-group">
                    <label>Giá vốn nhập kho (VNĐ)</label>
                    <input type="number" id="newCostPrice" class="form-control" value="400000" oninput="SHDAdminApp.updateLiveMarginPreview('new')">
                </div>
            </div>
            <div id="newPricingPreview" style="font-size:0.84rem; background:#EEF0FA; padding:8px 12px; border-radius:8px; margin-bottom:14px; color:var(--eb-primary);"></div>

            <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Chất liệu</label>
                    <select id="newMat" class="form-control">
                        <option value="PUG">PUG - PU bóng</option>
                        <option value="PUT">PUT - PU vân</option>
                        <option value="PUS">PUS - PU kim tuyến</option>
                        <option value="PVC">PVC</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Mã đế</label>
                    <select id="newSole" class="form-control">
                        <option value="MN">MN - Thể thao</option>
                        <option value="DG">DG - Thể thao</option>
                        <option value="CL">CL - Thể thao</option>
                        <option value="LW">LW - Thời trang</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Màu thân</label>
                    <input type="text" id="newBodyColor" class="form-control" value="Gold">
                </div>
            </div>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:14px;">
                <div class="form-group">
                    <label>Đế chính</label>
                    <input type="text" id="newMainSole" class="form-control" value="White">
                </div>
                <div class="form-group">
                    <label>Đế phụ</label>
                    <input type="text" id="newSubSole" class="form-control" placeholder="Để trống nếu đế 1 màu">
                </div>
            </div>

            ${buildMultiImageEditorBlockHtml()}

            <h4 style="margin-bottom:8px; color:var(--eb-primary);">Nhập tồn kho ban đầu theo từng Size (36–44):</h4>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin-bottom:18px;">
                ${sizeInputsHtml}
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveNewProduct()">Thêm sản phẩm &amp; Đăng lên hệ thống</button>
        `;

        renderModalDraftGallery();
        updateLiveMarginPreview('new');
        openAdminModal(true);
    }

    async function saveNewProduct() {
        const mat = document.getElementById('newMat').value;
        const sole = document.getElementById('newSole').value;
        const bodyColor = document.getElementById('newBodyColor').value.trim() || 'White';
        const mainSole = document.getElementById('newMainSole').value.trim() || 'White';
        const subSole = document.getElementById('newSubSole').value.trim();
        const customClientTitle = (document.getElementById('newClientName').value || '').trim();
        const salePrice = Math.max(0, Number(document.getElementById('newSalePrice').value || 690000));
        const originalPrice = Math.max(0, Number(document.getElementById('newOriginalPrice').value || 890000));
        const costPrice = Math.max(0, Number(document.getElementById('newCostPrice').value || 400000));
        const displayStatus = document.getElementById('newDisplayStatus').value || 'active';
        const marketingTag = document.getElementById('newMarketingTag').value || '';

        const sizes = {};
        document.querySelectorAll('.js-new-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            sizes[sz] = Math.max(0, Number(inp.value || 0));
        });

        try {
            await getDS().saveProduct({
                material: mat,
                sole: sole,
                bodyColor: bodyColor,
                mainSole: mainSole,
                subSole: subSole,
                clientName: customClientTitle,
                price: salePrice,
                originalPrice: originalPrice,
                costPrice: costPrice,
                displayStatus: displayStatus,
                marketingTag: marketingTag,
                sizes: sizes,
                gallery: modalGalleryDraft.slice(),
                actor: getCurrentActor()
            }, true);
            closeAdminModal();
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể thêm sản phẩm mới.');
        }
    }

    async function toggleCheckStatus(productId, isChecked) {
        try {
            await getDS().toggleProductChecked(productId, Boolean(isChecked));
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể cập nhật trạng thái kiểm hàng.');
        }
    }

    async function resetOriginalData() {
        if (!confirm('Khôi phục toàn bộ bảng kho, đơn hàng và hình ảnh về đúng dữ liệu gốc 21 sản phẩm / 333 đôi?')) {
            return;
        }
        try {
            await getDS().resetAllData();
            await reloadAndRefresh();
            alert('Đã khôi phục dữ liệu gốc 21 sản phẩm / 333 đôi thành công!');
        } catch (err) {
            alert(err.message || 'Không thể khôi phục kho gốc.');
        }
    }

    async function reloadAndRefresh() {
        const data = await getDS().loadData();
        appState.products = data.products || [];
        appState.orders = data.orders || [];
        appState.siteImages = data.siteImages || {};
        appState.stockLogs = data.stockLogs || [];
        refreshAllAdminViews();
    }

    function refreshAllAdminViews() {
        renderKpiSummary();
        renderInventoryMatrixTab();
        renderStockHistoryTab();
        renderSiteImagesTab();
        renderPhotoReferenceTab();
        renderSoleMoldReferenceTab();
        renderOrdersTab();
    }

    document.addEventListener('DOMContentLoaded', async function () {
        initAdminLockScreen();
        await reloadAndRefresh();

        document.querySelectorAll('#adminSidebarNav [data-admin-tab]').forEach(function (link) {
            link.addEventListener('click', function () {
                switchTab(link.getAttribute('data-admin-tab'));
            });
        });

        const toggleBtn = document.getElementById('shdAdminToggleBtn');
        const sidebar = document.getElementById('shdAdminSidebar');
        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener('click', function () {
                sidebar.classList.toggle('is-open');
            });
        }

        const ov = document.getElementById('adminGlobalOverlay');
        if (ov) ov.addEventListener('click', closeAdminModal);

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeAdminModal();
        });

        ['admFilterKeyword', 'admFilterMaterial', 'admFilterSole', 'admFilterStyle', 'admFilterDisplayStatus', 'admFilterMarketingTag'].forEach(function (id) {
            const el = document.getElementById(id);
            if (!el) return;
            const evtName = (id === 'admFilterKeyword') ? 'input' : 'change';
            el.addEventListener(evtName, function () {
                filterState.keyword = (document.getElementById('admFilterKeyword')?.value || '').trim();
                filterState.material = document.getElementById('admFilterMaterial')?.value || '';
                filterState.sole = document.getElementById('admFilterSole')?.value || '';
                filterState.style = document.getElementById('admFilterStyle')?.value || '';
                filterState.displayStatus = document.getElementById('admFilterDisplayStatus')?.value || '';
                filterState.marketingTag = document.getElementById('admFilterMarketingTag')?.value || '';
                renderInventoryMatrixTab();
            });
        });

        ['admOrderFilterStatus', 'admOrderFilterKeyword'].forEach(function (id) {
            const el = document.getElementById(id);
            if (!el) return;
            const evtName = (id === 'admOrderFilterKeyword') ? 'input' : 'change';
            el.addEventListener(evtName, function () {
                orderFilterState.status = document.getElementById('admOrderFilterStatus')?.value || '';
                orderFilterState.keyword = (document.getElementById('admOrderFilterKeyword')?.value || '').trim();
                renderOrdersTab();
            });
        });

        ['admLogFilterReason', 'admLogFilterKeyword'].forEach(function (id) {
            const el = document.getElementById(id);
            if (!el) return;
            const evtName = (id === 'admLogFilterKeyword') ? 'input' : 'change';
            el.addEventListener(evtName, function () {
                logFilterState.reason = document.getElementById('admLogFilterReason')?.value || '';
                logFilterState.keyword = (document.getElementById('admLogFilterKeyword')?.value || '').trim();
                renderStockHistoryTab();
            });
        });

        // Tự động cập nhật Admin tức thì khi khách đặt đơn hàng mới từ tab index.html
        window.addEventListener('storage', function (e) {
            if (!e.key || e.key.indexOf('shd_ega_') === 0) {
                reloadAndRefresh();
            }
        });
    });

    window.SHDAdminApp = {
        switchTab: switchTab,
        unlockAdmin: unlockAdmin,
        lockAdminSession: lockAdminSession,
        openHandbookModal: openHandbookModal,
        openLowStockModal: openLowStockModal,
        quickRestockSize: quickRestockSize,
        openQuickStockModal: openQuickStockModal,
        submitQuickStockAdjust: submitQuickStockAdjust,
        openEditProductModal: openEditProductModal,
        saveEditedProduct: saveEditedProduct,
        openAddProductModal: openAddProductModal,
        saveNewProduct: saveNewProduct,
        updateLiveMarginPreview: updateLiveMarginPreview,
        handleDraftMultiFileSelect: handleDraftMultiFileSelect,
        addDraftPhotoByUrl: addDraftPhotoByUrl,
        setDraftMainPhoto: setDraftMainPhoto,
        removeDraftPhoto: removeDraftPhoto,
        uploadSiteBannerFile: uploadSiteBannerFile,
        saveSiteBannerUrl: saveSiteBannerUrl,
        uploadMultiplePhotosDirect: uploadMultiplePhotosDirect,
        toggleCheckStatus: toggleCheckStatus,
        changeOrderStatus: changeOrderStatus,
        updateOrderShippingMeta: updateOrderShippingMeta,
        openCreateTestOrderModal: openCreateTestOrderModal,
        refreshTestOrderSizes: refreshTestOrderSizes,
        submitTestOrder: submitTestOrder,
        openInvoiceModal: openInvoiceModal,
        resetOriginalData: resetOriginalData,
        closeAdminModal: closeAdminModal
    };
})(window, document);
