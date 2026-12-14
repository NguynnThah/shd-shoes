/**
 * Ứng dụng quản trị thương mại điện tử & kiểm kho SHD Admin (assets/js/shd-admin-app.js)
 * Kiến trúc Mức 3 không cố định:
 * - Tương tác 100% qua lớp DataService (window.SHDDataService) cho cả localStorage / Cloud và Hosting PHP+MySQL.
 * - Không cố định số mẫu giày, chất liệu, mã đế, màu sắc, phong cách hay dải size.
 * - Tích hợp: Tab Cấu hình thuộc tính động, Nhân bản mẫu, Lưu trữ (xóa mềm), Phân trang & Sắp xếp, Nhập/Xuất Excel (CSV UTF-8),
 *   Tồn kho 3 chỉ số theo từng Size (Vật lý / Giữ chỗ / Khả dụng), Lịch sử xuất nhập kho, Vòng đời đơn hàng 6 trạng thái,
 *   4 thẻ KPI tự động tính toán, Sổ tay mã hàng (?), và khóa đăng nhập SHA-256 chống dò mật khẩu.
 */

(function (window, document) {
    'use strict';

    const SESSION_AUTH_KEY = 'shd_admin_session_auth_v1';
    const ALLOWED_ADMIN_EMAILS = ['admin@shdshoes.vn'];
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
        stockLogs: [],
        attributes: { materials: [], soles: [], colors: [], styles: [], sizes: [36, 37, 38, 39, 40, 41, 42, 43, 44] }
    };

    const filterState = {
        keyword: '',
        material: '',
        sole: '',
        style: '',
        displayStatus: '',
        marketingTag: '',
        archiveView: 'active', // 'active' | 'archived' | 'all'
        sort: 'default',
        page: 1,
        pageSize: 20
    };

    const orderFilterState = {
        status: '',
        keyword: ''
    };

    const logFilterState = {
        reason: '',
        keyword: ''
    };

    let modalGalleryDraft = [];

    function getDS() {
        if (window.SHDDataService) return window.SHDDataService;
        throw new Error('Không tìm thấy lớp DataService (window.SHDDataService).');
    }

    function getConfiguredSizes() {
        const list = appState.attributes && Array.isArray(appState.attributes.sizes) && appState.attributes.sizes.length > 0
            ? appState.attributes.sizes
            : window.SHDStore.getSizes();
        return list.slice().sort(function (a, b) { return a - b; });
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
       BẢO MẬT ĐĂNG NHẬP QUẢN TRỊ (SHA-256 + GIỚI HẠN NHẬP SAI + SESSION STORAGE)
       ========================================================================= */

    function initAdminLockScreen() {
        const lockEl = document.getElementById('adminLockScreen');
        if (!lockEl) return;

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
        let padded = ascii + '\x80';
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
       ĐỒNG BỘ CÁC Ô LỌC ĐỘNG TỪ CẤU HÌNH THUỘC TÍNH
       ========================================================================= */

    function populateDynamicFilterDropdowns() {
        const attrs = appState.attributes;
        const matSel = document.getElementById('admFilterMaterial');
        const soleSel = document.getElementById('admFilterSole');
        const styleSel = document.getElementById('admFilterStyle');

        if (matSel) {
            const curr = filterState.material;
            matSel.innerHTML = `<option value="">Tất cả chất liệu (${attrs.materials.length})</option>` +
                attrs.materials.map(function (m) {
                    return `<option value="${escapeHtml(m.code)}" ${curr === m.code ? 'selected' : ''}>${escapeHtml(m.code)} - ${escapeHtml(m.surface || m.name)}</option>`;
                }).join('');
        }

        if (soleSel) {
            const curr = filterState.sole;
            soleSel.innerHTML = `<option value="">Tất cả mã đế (${attrs.soles.length})</option>` +
                attrs.soles.map(function (s) {
                    return `<option value="${escapeHtml(s.code)}" ${curr === s.code ? 'selected' : ''}>${escapeHtml(s.code)} - ${escapeHtml(s.feature || s.identify)}</option>`;
                }).join('');
        }

        if (styleSel) {
            const curr = filterState.style;
            styleSel.innerHTML = `<option value="">Tất cả phong cách (${attrs.styles.length})</option>` +
                attrs.styles.map(function (st) {
                    return `<option value="${escapeHtml(st)}" ${curr === st ? 'selected' : ''}>${escapeHtml(st)}</option>`;
                }).join('');
        }
    }

    /* =========================================================================
       4 THẺ KPI TỔNG QUAN + CẢNH BÁO SIZE SẮP HẾT ĐỘNG THEO DẢI SIZE
       ========================================================================= */

    function collectLowStockItems() {
        const lowList = [];
        const sizes = getConfiguredSizes();
        appState.products.forEach(function (p) {
            if (p.isArchived || p.displayStatus === 'discontinued') return;
            sizes.forEach(function (sz) {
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
            });
        });
        lowList.sort(function (a, b) { return a.available - b.available; });
        return lowList;
    }

    function renderKpiSummary() {
        const activeProducts = appState.products.filter(function (p) { return !p.isArchived; });
        const orders = appState.orders;

        const completedOrders = orders.filter(function (o) { return o.status === 'completed'; });
        const completedRevenue = completedOrders.reduce(function (sum, o) {
            return sum + Number(o.totalAmount || 0);
        }, 0);

        const pendingOrders = orders.filter(function (o) {
            return o.status === 'pending' || o.status === 'confirmed';
        });
        const pendingValue = pendingOrders.reduce(function (sum, o) {
            return sum + Number(o.totalAmount || 0);
        }, 0);

        let totalPhysical = 0;
        let totalReserved = 0;
        let totalAvailable = 0;
        let totalInventoryCostValue = 0;
        let totalInventoryRetailValue = 0;

        activeProducts.forEach(function (p) {
            const phys = window.SHDStore.getProductTotalStock(p);
            const resv = window.SHDStore.getProductReservedTotal(p);
            const avail = window.SHDStore.getProductAvailableTotal(p);
            totalPhysical += phys;
            totalReserved += resv;
            totalAvailable += avail;
            totalInventoryCostValue += phys * Number(p.costPrice || 0);
            totalInventoryRetailValue += phys * Number(p.price || 0);
        });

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
                        <strong>${activeProducts.length} mẫu</strong> · Vật lý: <strong>${totalPhysical}</strong> · Giữ: <strong style="color:#B45309;">${totalReserved}</strong> · Khả dụng: <strong style="color:#047857;">${totalAvailable}</strong><br>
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
       MODAL SỔ TAY MÃ HÀNG (?) — TỰ ĐỘNG CẬP NHẬT THEO THUỘC TÍNH ĐỘNG
       ========================================================================= */

    function openHandbookModal() {
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const attrs = appState.attributes;
        const dynamicNotes = window.SHDStore.getDynamicCatalogNotes(appState.products);

        const notesRows = dynamicNotes.map(function (r) {
            return `<tr><td><strong>${escapeHtml(r.item)}</strong></td><td>${escapeHtml(r.info)}</td></tr>`;
        }).join('');

        const matRows = attrs.materials.map(function (m) {
            return `
                <tr>
                    <td><span class="badge badge-primary">${escapeHtml(m.code)}</span></td>
                    <td><strong>${escapeHtml(m.name)}</strong></td>
                    <td>${escapeHtml(m.surface)}</td>
                    <td>${escapeHtml(m.clientDesc || m.colors || '')}</td>
                </tr>
            `;
        }).join('');

        const soleRows = attrs.soles.map(function (s) {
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
                    <p style="font-size:0.84rem; color:var(--eb-muted);">Tự động đồng bộ theo cấu hình thuộc tính hiện tại (không cố định số lượng)</p>
                </div>
                <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.closeAdminModal(); SHDAdminApp.switchTab('tabAttributes');">Chỉnh sửa thuộc tính</button>
                    <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
                </div>
            </div>

            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap:18px; margin-bottom:18px;">
                <div>
                    <h4 style="color:var(--eb-primary); margin-bottom:8px;">1. Quy tắc cấu trúc danh mục động</h4>
                    <div class="table-responsive">
                        <table class="shd-table">
                            <thead><tr><th>Hạng mục</th><th>Thông tin trực tiếp</th></tr></thead>
                            <tbody>${notesRows}</tbody>
                        </table>
                    </div>
                </div>
                <div style="display:flex; flex-direction:column; gap:14px;">
                    <div>
                        <h4 style="color:var(--eb-primary); margin-bottom:8px;">2. Bảng mã chất liệu (${attrs.materials.length} mã)</h4>
                        <div class="table-responsive">
                            <table class="shd-table">
                                <thead><tr><th>Mã</th><th>Tên</th><th>Bề mặt</th><th>Mô tả</th></tr></thead>
                                <tbody>${matRows}</tbody>
                            </table>
                        </div>
                    </div>
                    <div>
                        <h4 style="color:var(--eb-primary); margin-bottom:8px;">3. Bảng mã đế (${attrs.soles.length} mã)</h4>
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
       TAB CẤU HÌNH THUỘC TÍNH ĐỘNG (CHẤT LIỆU, MÃ ĐẾ, MÀU SẮC, PHONG CÁCH, SIZE)
       ========================================================================= */

    function renderAttributesTab() {
        const wrap = document.getElementById('attributesConfigContainer');
        if (!wrap) return;
        const attrs = appState.attributes;

        const sizeChips = attrs.sizes.map(function (sz) {
            return `
                <span class="attr-chip">
                    Size ${sz}
                    <button type="button" title="Xóa size ${sz}" onclick="SHDAdminApp.removeAttributeItem('sizes', '${sz}')">×</button>
                </span>
            `;
        }).join('');

        const styleChips = attrs.styles.map(function (st) {
            return `
                <span class="attr-chip">
                    ${escapeHtml(st)}
                    <button type="button" title="Xóa phong cách ${escapeHtml(st)}" onclick="SHDAdminApp.removeAttributeItem('styles', '${escapeHtml(st)}')">×</button>
                </span>
            `;
        }).join('');

        const colorChips = attrs.colors.map(function (c) {
            return `
                <span class="attr-chip">
                    <span style="width:13px; height:13px; border-radius:50%; background:${escapeHtml(c.hex)}; border:1px solid #94A3B8; display:inline-block;"></span>
                    ${escapeHtml(c.key)} · ${escapeHtml(c.labelVi)}
                    <button type="button" title="Xóa màu ${escapeHtml(c.key)}" onclick="SHDAdminApp.removeAttributeItem('colors', '${escapeHtml(c.key)}')">×</button>
                </span>
            `;
        }).join('');

        const matRows = attrs.materials.map(function (m) {
            return `
                <tr>
                    <td><span class="badge badge-primary">${escapeHtml(m.code)}</span></td>
                    <td><strong>${escapeHtml(m.name)}</strong><div style="font-size:0.76rem; color:var(--eb-muted);">${escapeHtml(m.surface)}</div></td>
                    <td style="font-size:0.8rem;">${escapeHtml(m.clientDesc || '')}</td>
                    <td><button type="button" class="btn btn-sm btn-outline" style="color:var(--eb-accent);" onclick="SHDAdminApp.removeAttributeItem('materials', '${escapeHtml(m.code)}')">Xóa</button></td>
                </tr>
            `;
        }).join('');

        const soleRows = attrs.soles.map(function (s) {
            return `
                <tr>
                    <td><span class="badge badge-danger">${escapeHtml(s.code)}</span></td>
                    <td><strong>${escapeHtml(s.line)}</strong><div style="font-size:0.76rem; color:var(--eb-muted);">${escapeHtml(s.feature)}</div></td>
                    <td style="font-size:0.8rem;">${escapeHtml(s.clientDesc || s.note || '')}</td>
                    <td><button type="button" class="btn btn-sm btn-outline" style="color:var(--eb-accent);" onclick="SHDAdminApp.removeAttributeItem('soles', '${escapeHtml(s.code)}')">Xóa</button></td>
                </tr>
            `;
        }).join('');

        const styleOpts = attrs.styles.map(function (st) {
            return `<option value="${escapeHtml(st)}">${escapeHtml(st)}</option>`;
        }).join('');

        wrap.innerHTML = `
            <div class="attr-config-grid">
                <!-- 1. Dải kích cỡ (Size) -->
                <div class="card-box">
                    <h3 style="color:var(--eb-primary); margin-bottom:6px;">1. Dải kích cỡ giày linh hoạt (${attrs.sizes.length} cỡ)</h3>
                    <p style="font-size:0.82rem; color:var(--eb-muted); margin-bottom:12px;">Thêm hoặc bớt bất kỳ cỡ giày nào (ví dụ 34, 35, 45, 46). Toàn bộ cột bảng kho và bộ lọc khách hàng sẽ tự cập nhật.</p>
                    <div class="attr-chip-list">${sizeChips}</div>
                    <div style="display:flex; gap:8px;">
                        <input type="number" id="attrNewSize" class="form-control" min="20" max="55" placeholder="Nhập số size mới (VD: 35 hoặc 45)">
                        <button type="button" class="btn btn-sm btn-primary" style="white-space:nowrap;" onclick="SHDAdminApp.addSizeAttribute()">+ Thêm size</button>
                    </div>
                </div>

                <!-- 2. Phong cách / Dòng giày -->
                <div class="card-box">
                    <h3 style="color:var(--eb-primary); margin-bottom:6px;">2. Phong cách &amp; Dòng sản phẩm (${attrs.styles.length} dòng)</h3>
                    <p style="font-size:0.82rem; color:var(--eb-muted); margin-bottom:12px;">Tự do thêm dòng mới như Chạy bộ, Bóng rổ, Slip-on, Dép thể thao... Menu trang khách tự động cập nhật theo.</p>
                    <div class="attr-chip-list">${styleChips}</div>
                    <div style="display:flex; gap:8px;">
                        <input type="text" id="attrNewStyle" class="form-control" placeholder="VD: Chạy bộ, Bóng rổ, Slip-on...">
                        <button type="button" class="btn btn-sm btn-primary" style="white-space:nowrap;" onclick="SHDAdminApp.addStyleAttribute()">+ Thêm dòng</button>
                    </div>
                </div>

                <!-- 3. Bảng màu sắc -->
                <div class="card-box" style="grid-column: 1 / -1;">
                    <h3 style="color:var(--eb-primary); margin-bottom:6px;">3. Bảng màu sắc thân &amp; đế (${attrs.colors.length} màu)</h3>
                    <p style="font-size:0.82rem; color:var(--eb-muted); margin-bottom:12px;">Màu mới thêm vào sẽ có sẵn trong biểu mẫu tạo mẫu giày và tự hiển thị chấm màu trên trang khách hàng.</p>
                    <div class="attr-chip-list">${colorChips}</div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr 110px auto; gap:8px; align-items:center;">
                        <input type="text" id="attrNewColorKey" class="form-control" placeholder="Mã màu (VD: Red, Beige, Brown)">
                        <input type="text" id="attrNewColorVi" class="form-control" placeholder="Tên tiếng Việt (VD: Đỏ Thể Thao, Kem Sữa)">
                        <input type="color" id="attrNewColorHex" class="form-control" value="#ED1B23" style="height:40px; padding:3px;">
                        <button type="button" class="btn btn-sm btn-primary" style="white-space:nowrap;" onclick="SHDAdminApp.addColorAttribute()">+ Thêm màu</button>
                    </div>
                </div>

                <!-- 4. Mã chất liệu -->
                <div class="card-box">
                    <h3 style="color:var(--eb-primary); margin-bottom:10px;">4. Mã chất liệu bề mặt (${attrs.materials.length} mã)</h3>
                    <div class="table-responsive" style="margin-bottom:12px;">
                        <table class="shd-table">
                            <thead><tr><th>Mã</th><th>Tên &amp; Bề mặt</th><th>Mô tả cho khách</th><th></th></tr></thead>
                            <tbody>${matRows}</tbody>
                        </table>
                    </div>
                    <div style="display:grid; grid-template-columns: 100px 1fr 1fr; gap:8px; margin-bottom:8px;">
                        <input type="text" id="attrNewMatCode" class="form-control" placeholder="Mã (MESH)">
                        <input type="text" id="attrNewMatName" class="form-control" placeholder="Tên (Vải lưới thoáng)">
                        <input type="text" id="attrNewMatSurface" class="form-control" placeholder="Bề mặt (Lưới dệt)">
                    </div>
                    <div style="display:flex; gap:8px;">
                        <input type="text" id="attrNewMatDesc" class="form-control" placeholder="Mô tả dễ hiểu hiển thị trên trang khách hàng...">
                        <button type="button" class="btn btn-sm btn-primary" style="white-space:nowrap;" onclick="SHDAdminApp.addMaterialAttribute()">+ Thêm chất liệu</button>
                    </div>
                </div>

                <!-- 5. Mã đế giày -->
                <div class="card-box">
                    <h3 style="color:var(--eb-primary); margin-bottom:10px;">5. Mã khuôn đế giày (${attrs.soles.length} mã)</h3>
                    <div class="table-responsive" style="margin-bottom:12px;">
                        <table class="shd-table">
                            <thead><tr><th>Mã đế</th><th>Dòng &amp; Đặc điểm</th><th>Mô tả cho khách</th><th></th></tr></thead>
                            <tbody>${soleRows}</tbody>
                        </table>
                    </div>
                    <div style="display:grid; grid-template-columns: 100px 1fr 1fr; gap:8px; margin-bottom:8px;">
                        <input type="text" id="attrNewSoleCode" class="form-control" placeholder="Mã (CK)">
                        <select id="attrNewSoleLine" class="form-control">${styleOpts}</select>
                        <input type="text" id="attrNewSoleFeature" class="form-control" placeholder="Đặc điểm (Đế chunky cao 5cm)">
                    </div>
                    <div style="display:flex; gap:8px;">
                        <input type="text" id="attrNewSoleDesc" class="form-control" placeholder="Mô tả đế hiển thị trên trang khách hàng...">
                        <button type="button" class="btn btn-sm btn-primary" style="white-space:nowrap;" onclick="SHDAdminApp.addSoleAttribute()">+ Thêm mã đế</button>
                    </div>
                </div>
            </div>
        `;
    }

    async function persistAttributes(nextAttrs) {
        try {
            await getDS().saveAttributes(nextAttrs);
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể lưu cấu hình thuộc tính.');
        }
    }

    async function addSizeAttribute() {
        const inp = document.getElementById('attrNewSize');
        const sz = Number(inp ? inp.value : 0);
        if (!Number.isInteger(sz) || sz < 20 || sz > 55) {
            alert('Vui lòng nhập cỡ giày hợp lệ (số nguyên từ 20 đến 55).');
            return;
        }
        const next = JSON.parse(JSON.stringify(appState.attributes));
        if (next.sizes.indexOf(sz) !== -1) {
            alert('Size ' + sz + ' đã tồn tại trong cấu hình.');
            return;
        }
        next.sizes.push(sz);
        next.sizes.sort(function (a, b) { return a - b; });
        await persistAttributes(next);
    }

    async function addStyleAttribute() {
        const inp = document.getElementById('attrNewStyle');
        const val = (inp ? inp.value : '').trim();
        if (!val) return;
        const next = JSON.parse(JSON.stringify(appState.attributes));
        if (next.styles.some(function (s) { return s.toLowerCase() === val.toLowerCase(); })) {
            alert('Phong cách "' + val + '" đã tồn tại.');
            return;
        }
        next.styles.push(val);
        await persistAttributes(next);
    }

    async function addColorAttribute() {
        const key = (document.getElementById('attrNewColorKey')?.value || '').trim();
        const labelVi = (document.getElementById('attrNewColorVi')?.value || '').trim() || key;
        const hex = document.getElementById('attrNewColorHex')?.value || '#2E3092';
        if (!key) {
            alert('Vui lòng nhập mã tên màu (VD: Red, Beige).');
            return;
        }
        const next = JSON.parse(JSON.stringify(appState.attributes));
        const existsIdx = next.colors.findIndex(function (c) { return c.key.toLowerCase() === key.toLowerCase(); });
        if (existsIdx >= 0) {
            next.colors[existsIdx] = { key: key, labelVi: labelVi, hex: hex };
        } else {
            next.colors.push({ key: key, labelVi: labelVi, hex: hex });
        }
        await persistAttributes(next);
    }

    async function addMaterialAttribute() {
        const code = (document.getElementById('attrNewMatCode')?.value || '').trim().toUpperCase();
        const name = (document.getElementById('attrNewMatName')?.value || '').trim() || code;
        const surface = (document.getElementById('attrNewMatSurface')?.value || '').trim() || name;
        const clientDesc = (document.getElementById('attrNewMatDesc')?.value || '').trim() || ('Chất liệu ' + name + ' êm nhẹ, thoáng khí');
        if (!code) {
            alert('Vui lòng nhập mã chất liệu (VD: MESH, SUEDE).');
            return;
        }
        const next = JSON.parse(JSON.stringify(appState.attributes));
        const idx = next.materials.findIndex(function (m) { return m.code.toUpperCase() === code; });
        const item = { code: code, name: name, surface: surface, colors: 'Đa dạng', clientDesc: clientDesc };
        if (idx >= 0) next.materials[idx] = item;
        else next.materials.push(item);
        await persistAttributes(next);
    }

    async function addSoleAttribute() {
        const code = (document.getElementById('attrNewSoleCode')?.value || '').trim().toUpperCase();
        const line = document.getElementById('attrNewSoleLine')?.value || 'Thể thao';
        const feature = (document.getElementById('attrNewSoleFeature')?.value || '').trim() || ('Khuôn đế ' + code);
        const clientDesc = (document.getElementById('attrNewSoleDesc')?.value || '').trim() || (feature + ', êm ái bám đường tốt');
        if (!code) {
            alert('Vui lòng nhập mã đế (VD: CK, RN).');
            return;
        }
        const next = JSON.parse(JSON.stringify(appState.attributes));
        const idx = next.soles.findIndex(function (s) { return s.code.toUpperCase() === code; });
        const item = {
            code: code,
            line: line,
            sheetRef: 'Mẫu đế',
            feature: feature,
            identify: feature,
            note: '',
            clientDesc: clientDesc,
            imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85'
        };
        if (idx >= 0) next.soles[idx] = item;
        else next.soles.push(item);
        await persistAttributes(next);
    }

    async function removeAttributeItem(group, keyVal) {
        const next = JSON.parse(JSON.stringify(appState.attributes));
        if (group === 'sizes') {
            if (next.sizes.length <= 1) { alert('Phải giữ lại ít nhất 1 cỡ giày.'); return; }
            next.sizes = next.sizes.filter(function (s) { return String(s) !== String(keyVal); });
        } else if (group === 'styles') {
            if (next.styles.length <= 1) { alert('Phải giữ lại ít nhất 1 phong cách.'); return; }
            next.styles = next.styles.filter(function (s) { return s !== keyVal; });
        } else if (group === 'colors') {
            if (next.colors.length <= 1) { alert('Phải giữ lại ít nhất 1 màu sắc.'); return; }
            next.colors = next.colors.filter(function (c) { return c.key !== keyVal; });
        } else if (group === 'materials') {
            if (next.materials.length <= 1) { alert('Phải giữ lại ít nhất 1 mã chất liệu.'); return; }
            next.materials = next.materials.filter(function (m) { return m.code !== keyVal; });
        } else if (group === 'soles') {
            if (next.soles.length <= 1) { alert('Phải giữ lại ít nhất 1 mã đế.'); return; }
            next.soles = next.soles.filter(function (s) { return s.code !== keyVal; });
        }
        await persistAttributes(next);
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
                    <p style="font-size:0.84rem; color:var(--eb-muted);">Các biến thể size có khả dụng từ 3 đôi trở xuống. Bấm nhập nhanh sẽ tự ghi lịch sử "Nhập hàng mới".</p>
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
       TAB 1: DANH MỤC GIÀY | TỒN KHO 3 CHỈ SỐ ĐỘNG + NHÂN BẢN + LƯU TRỮ + PHÂN TRANG
       ========================================================================= */

    function renderInventoryMatrixTab() {
        const allProducts = appState.products;
        const sizes = getConfiguredSizes();

        const filtered = allProducts.filter(function (p) {
            if (filterState.archiveView === 'active' && p.isArchived) return false;
            if (filterState.archiveView === 'archived' && !p.isArchived) return false;
            if (filterState.material && p.material !== filterState.material) return false;
            if (filterState.sole && p.sole !== filterState.sole) return false;
            if (filterState.style && p.style !== filterState.style) return false;
            if (filterState.displayStatus && p.displayStatus !== filterState.displayStatus) return false;
            if (filterState.marketingTag && (p.marketingTag || '') !== filterState.marketingTag) return false;
            if (filterState.keyword) {
                const kw = filterState.keyword.toLowerCase();
                const inSku = (p.sku || '').toLowerCase().includes(kw);
                const inName = p.name.toLowerCase().includes(kw);
                const inClient = (p.clientName || '').toLowerCase().includes(kw);
                const inColor = (p.bodyColor || '').toLowerCase().includes(kw);
                if (!inSku && !inName && !inClient && !inColor) return false;
            }
            return true;
        });

        // Sắp xếp động
        if (filterState.sort === 'newest') {
            filtered.sort(function (a, b) { return b.id - a.id; });
        } else if (filterState.sort === 'stock_asc') {
            filtered.sort(function (a, b) { return window.SHDStore.getProductAvailableTotal(a) - window.SHDStore.getProductAvailableTotal(b); });
        } else if (filterState.sort === 'stock_desc') {
            filtered.sort(function (a, b) { return window.SHDStore.getProductAvailableTotal(b) - window.SHDStore.getProductAvailableTotal(a); });
        } else if (filterState.sort === 'price_asc') {
            filtered.sort(function (a, b) { return a.price - b.price; });
        } else if (filterState.sort === 'price_desc') {
            filtered.sort(function (a, b) { return b.price - a.price; });
        }

        // Tính tổng theo từng size trên toàn bộ tập lọc
        const sizePhysTotals = {};
        const sizeResTotals = {};
        const sizeAvailTotals = {};
        sizes.forEach(function (sz) {
            sizePhysTotals[sz] = 0;
            sizeResTotals[sz] = 0;
            sizeAvailTotals[sz] = 0;
        });

        let grandPhys = 0;
        let grandRes = 0;
        let grandAvail = 0;

        filtered.forEach(function (p) {
            sizes.forEach(function (sz) {
                const info = window.SHDStore.getSizeStockBreakdown(p, sz);
                sizePhysTotals[sz] += info.physical;
                sizeResTotals[sz] += info.reserved;
                sizeAvailTotals[sz] += info.available;
                grandPhys += info.physical;
                grandRes += info.reserved;
                grandAvail += info.available;
            });
        });

        // Phân trang
        const totalFiltered = filtered.length;
        const perPage = filterState.pageSize === 0 ? Math.max(1, totalFiltered) : filterState.pageSize;
        const totalPages = Math.max(1, Math.ceil(totalFiltered / perPage));
        if (filterState.page > totalPages) filterState.page = totalPages;
        if (filterState.page < 1) filterState.page = 1;
        const startIdx = (filterState.page - 1) * perPage;
        const pageItems = filtered.slice(startIdx, startIdx + perPage);

        const activeCount = allProducts.filter(function (p) { return !p.isArchived; }).length;
        const archivedCount = allProducts.length - activeCount;

        const subTitle = document.getElementById('inventorySubTitle');
        if (subTitle) {
            subTitle.textContent = `${activeCount} mẫu đang quản lý${archivedCount > 0 ? ` · ${archivedCount} mẫu lưu trữ` : ''} · Vật lý ${grandPhys} đôi · Đang giữ chỗ ${grandRes} đôi · Khả dụng bán ${grandAvail} đôi`;
        }

        const strip = document.getElementById('inventorySummaryStrip');
        if (strip) {
            strip.innerHTML = `
                <span>Khớp bộ lọc: <strong>${totalFiltered} mẫu</strong></span>
                <span>Dải Size: <strong>${sizes[0]}–${sizes[sizes.length - 1]} (${sizes.length} cỡ)</strong></span>
                <span>Tồn vật lý: <strong>${grandPhys} đôi</strong></span>
                <span>Đang giữ chỗ: <strong style="color:#B45309;">${grandRes} đôi</strong></span>
                <span style="color:#047857; font-size:1.02rem;">Khả dụng bán: <strong>${grandAvail} đôi</strong></span>
            `;
        }

        const table = document.getElementById('tableInventoryMatrix');
        if (!table) return;

        const rowsHtml = pageItems.length === 0
            ? `<tr><td colspan="${6 + sizes.length}" style="text-align:center; padding:28px; color:var(--eb-muted);">Không có mẫu giày nào phù hợp bộ lọc hiện tại.</td></tr>`
            : pageItems.map(function (p, idx) {
                const rowNum = startIdx + idx + 1;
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

                const sizeCells = sizes.map(function (sz) {
                    const info = window.SHDStore.getSizeStockBreakdown(p, sz);
                    const isEmpty = info.physical === 0 && info.reserved === 0;
                    const isOut = info.physical > 0 && info.available === 0;
                    const isLow = info.physical > 0 && info.available > 0 && info.available <= 3;
                    const stateCls = isEmpty ? 'is-empty' : (isOut ? 'is-out' : (isLow ? 'is-low' : ''));

                    return `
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
                }).join('');

                return `
                    <tr style="${p.isArchived ? 'opacity:0.68; background:#F8FAFC;' : ''}">
                        <td><strong>${rowNum}</strong></td>
                        <td>
                            <div style="display:flex; align-items:center; gap:10px; min-width:220px;">
                                <img src="${imgUri}" alt="${escapeHtml(p.name)}" style="width:48px; height:48px; object-fit:cover; border-radius:8px; border:1px solid var(--eb-border); flex-shrink:0;">
                                <div>
                                    <span class="sku-code-tag">${escapeHtml(p.sku || ('SHD-' + p.id))}</span>
                                    <strong style="color:var(--eb-primary); display:block; font-size:0.88rem;">${escapeHtml(p.name)}</strong>
                                    <span style="font-size:0.76rem; color:var(--eb-muted); display:block;">${escapeHtml(p.clientName || '')}</span>
                                    <div style="display:flex; gap:4px; flex-wrap:wrap; margin-top:4px;">
                                        <span class="badge badge-primary">${escapeHtml(p.material)}</span>
                                        <span class="badge badge-danger">${escapeHtml(p.sole)}</span>
                                        <span class="badge badge-info">${escapeHtml(p.style)}</span>
                                        ${p.isArchived ? `<span class="badge badge-warning">Đã lưu trữ</span>` : ''}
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
                            <div style="display:flex; flex-direction:column; gap:5px; min-width:100px;">
                                <span class="badge ${statusMeta.badge}">${escapeHtml(statusMeta.label)}</span>
                                ${tagMeta.label && p.marketingTag ? `<span class="badge ${tagMeta.badge}">${escapeHtml(tagMeta.label)}</span>` : `<span style="font-size:0.74rem; color:#94A3B8;">Không nhãn</span>`}
                            </div>
                        </td>
                        ${sizeCells}
                        <td style="text-align:center; background:#FFF5F5; min-width:86px;">
                            <div style="font-weight:900; color:var(--eb-accent); font-size:0.98rem;">${rowAvail}</div>
                            <div style="font-size:0.7rem; color:var(--eb-muted);">VL: <strong>${rowPhys}</strong></div>
                            <div style="font-size:0.7rem; color:#B45309;">Giữ: <strong>${rowRes}</strong></div>
                        </td>
                        <td>
                            <div style="display:flex; flex-direction:column; gap:5px; min-width:118px;">
                                <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.openEditProductModal(${p.id})">Sửa giá &amp; Ảnh</button>
                                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:4px;">
                                    <button type="button" class="btn btn-sm btn-outline" style="padding:4px 6px; font-size:0.72rem;" onclick="SHDAdminApp.cloneProductRow(${p.id})" title="Tạo bản sao mẫu giày này">Nhân bản</button>
                                    ${p.isArchived
                                        ? `<button type="button" class="btn btn-sm btn-outline" style="padding:4px 6px; font-size:0.72rem; color:#047857;" onclick="SHDAdminApp.toggleArchiveProduct(${p.id}, false)">Khôi phục</button>`
                                        : `<button type="button" class="btn btn-sm btn-outline" style="padding:4px 6px; font-size:0.72rem; color:var(--eb-accent);" onclick="SHDAdminApp.toggleArchiveProduct(${p.id}, true)">Lưu trữ</button>`
                                    }
                                </div>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');

        const sizeHeadersHtml = sizes.map(function (sz) {
            return `<th style="text-align:center;">${sz}</th>`;
        }).join('');

        const footerSizeCells = sizes.map(function (sz) {
            return `
                <td style="text-align:center; background:#EEF0FA; padding:8px 4px;">
                    <div style="font-weight:800; color:var(--eb-primary);">${sizeAvailTotals[sz]}</div>
                    <div style="font-size:0.66rem; color:var(--eb-muted);">VL:${sizePhysTotals[sz]}${sizeResTotals[sz] > 0 ? ` · G:${sizeResTotals[sz]}` : ''}</div>
                </td>
            `;
        }).join('');

        table.innerHTML = `
            <thead>
                <tr>
                    <th>STT</th>
                    <th>SẢN PHẨM, SKU &amp; MÃ KỸ THUẬT</th>
                    <th>GIÁ BÁN / VỐN / LỢI NHUẬN</th>
                    <th>HIỂN THỊ &amp; NHÃN</th>
                    ${sizeHeadersHtml}
                    <th style="text-align:center;">TỔNG KHO</th>
                    <th>THAO TÁC</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml}
                <tr>
                    <td colspan="4" style="font-weight:800; color:var(--eb-primary); background:#EEF0FA;">TỔNG CỘNG THEO TỪNG SIZE (${totalFiltered} MẪU)</td>
                    ${footerSizeCells}
                    <td style="text-align:center; font-weight:900; color:#FFFFFF; background:var(--eb-accent);">
                        <div style="font-size:1.02rem;">${grandAvail}</div>
                        <div style="font-size:0.68rem; opacity:0.92;">VL:${grandPhys} · G:${grandRes}</div>
                    </td>
                    <td style="background:#EEF0FA;"></td>
                </tr>
            </tbody>
        `;

        // Thanh phân trang
        const pagEl = document.getElementById('adminInventoryPagination');
        if (pagEl) {
            let pageButtons = '';
            for (let pg = 1; pg <= totalPages; pg++) {
                pageButtons += `<button type="button" class="btn btn-sm ${pg === filterState.page ? 'btn-primary' : 'btn-outline'}" onclick="SHDAdminApp.setInventoryPage(${pg})">${pg}</button>`;
            }
            pagEl.innerHTML = `
                <div>
                    Hiển thị <strong>${totalFiltered === 0 ? 0 : (startIdx + 1)}–${Math.min(startIdx + pageItems.length, totalFiltered)}</strong> / <strong>${totalFiltered}</strong> mẫu giày
                </div>
                <div class="admin-pagination-btns">
                    <select class="order-mini-input" style="width:auto;" onchange="SHDAdminApp.setInventoryPageSize(Number(this.value))">
                        <option value="20" ${filterState.pageSize === 20 ? 'selected' : ''}>20 mẫu / trang</option>
                        <option value="50" ${filterState.pageSize === 50 ? 'selected' : ''}>50 mẫu / trang</option>
                        <option value="0" ${filterState.pageSize === 0 ? 'selected' : ''}>Hiển thị tất cả</option>
                    </select>
                    <button type="button" class="btn btn-sm btn-outline" ${filterState.page <= 1 ? 'disabled' : ''} onclick="SHDAdminApp.setInventoryPage(${filterState.page - 1})">‹ Trước</button>
                    ${pageButtons}
                    <button type="button" class="btn btn-sm btn-outline" ${filterState.page >= totalPages ? 'disabled' : ''} onclick="SHDAdminApp.setInventoryPage(${filterState.page + 1})">Sau ›</button>
                </div>
            `;
        }
    }

    function setInventoryPage(pg) {
        filterState.page = Math.max(1, Number(pg || 1));
        renderInventoryMatrixTab();
    }

    function setInventoryPageSize(sz) {
        filterState.pageSize = Number(sz || 0);
        filterState.page = 1;
        renderInventoryMatrixTab();
    }

    async function cloneProductRow(productId) {
        try {
            const cloned = await getDS().cloneProduct(productId, getCurrentActor());
            await reloadAndRefresh();
            if (cloned && cloned.id) {
                openEditProductModal(cloned.id);
            }
        } catch (err) {
            alert(err.message || 'Không thể nhân bản sản phẩm.');
        }
    }

    async function toggleArchiveProduct(productId, isArchived) {
        const msg = isArchived
            ? 'Chuyển mẫu giày này vào Kho lưu trữ (ẩn khỏi trang bán hàng nhưng vẫn giữ lịch sử đơn hàng cũ)?'
            : 'Khôi phục mẫu giày này trở lại danh mục đang quản lý?';
        if (!confirm(msg)) return;
        try {
            await getDS().setProductArchived(productId, Boolean(isArchived));
            await reloadAndRefresh();
        } catch (err) {
            alert(err.message || 'Không thể cập nhật trạng thái lưu trữ.');
        }
    }

    /* =========================================================================
       NHẬP / XUẤT EXCEL (CSV UTF-8 BOM CHUẨN MICROSOFT EXCEL VIỆT NAM)
       ========================================================================= */

    function csvEscape(val) {
        const s = String(val === undefined || val === null ? '' : val);
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
            return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
    }

    function downloadTextFile(filename, content) {
        const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function exportInventoryCsv() {
        const sizes = getConfiguredSizes();
        const activeProducts = appState.products.filter(function (p) { return !p.isArchived; });

        const headers = [
            'SKU', 'Tên mã sản phẩm', 'Tên hiển thị khách hàng', 'Phong cách',
            'Chất liệu', 'Mã đế', 'Màu thân', 'Đế chính', 'Đế phụ',
            'Giá bán lẻ', 'Giá gốc', 'Giá vốn', 'Trạng thái', 'Nhãn tiếp thị', 'Ghi chú'
        ].concat(sizes.map(function (sz) { return 'Size ' + sz; }))
         .concat(['Tổng vật lý', 'Tổng giữ chỗ', 'Tổng khả dụng']);

        const lines = [headers.map(csvEscape).join(',')];

        activeProducts.forEach(function (p) {
            const row = [
                p.sku, p.name, p.clientName, p.style,
                p.material, p.sole, p.bodyColor, p.mainSole, p.subSole || '',
                p.price, p.originalPrice, p.costPrice, p.displayStatus, p.marketingTag || '', p.note || ''
            ];
            sizes.forEach(function (sz) {
                row.push(Number((p.sizes && p.sizes[sz]) || 0));
            });
            row.push(
                window.SHDStore.getProductTotalStock(p),
                window.SHDStore.getProductReservedTotal(p),
                window.SHDStore.getProductAvailableTotal(p)
            );
            lines.push(row.map(csvEscape).join(','));
        });

        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        downloadTextFile('SHD_Danh_Muc_Ton_Kho_' + dateStr + '.csv', lines.join('\r\n'));
    }

    function downloadImportTemplateCsv() {
        const sizes = getConfiguredSizes();
        const headers = [
            'SKU', 'Tên mã sản phẩm', 'Tên hiển thị khách hàng', 'Phong cách',
            'Chất liệu', 'Mã đế', 'Màu thân', 'Đế chính', 'Đế phụ',
            'Giá bán lẻ', 'Giá gốc', 'Giá vốn', 'Trạng thái', 'Nhãn tiếp thị', 'Ghi chú'
        ].concat(sizes.map(function (sz) { return 'Size ' + sz; }));

        const sample = [
            'SHD-NEW01', 'PUT DG Red White Black', 'SHD Blaze Sport Red Edition', appState.attributes.styles[0] || 'Thể thao',
            'PUT', 'DG', 'Red', 'White', 'Black',
            '720000', '920000', '420000', 'active', 'new', 'Mẫu nhập lô mới'
        ].concat(sizes.map(function () { return '5'; }));

        downloadTextFile('SHD_Mau_Nhap_Hang_Loat.csv', [headers.map(csvEscape).join(','), sample.map(csvEscape).join(',')].join('\r\n'));
    }

    function parseCsvText(text) {
        const clean = text.replace(/^\uFEFF/, '');
        const rows = [];
        let row = [];
        let field = '';
        let inQuotes = false;

        for (let i = 0; i < clean.length; i++) {
            const ch = clean[i];
            const next = clean[i + 1];
            if (inQuotes) {
                if (ch === '"' && next === '"') {
                    field += '"';
                    i++;
                } else if (ch === '"') {
                    inQuotes = false;
                } else {
                    field += ch;
                }
            } else {
                if (ch === '"') {
                    inQuotes = true;
                } else if (ch === ',' || ch === ';' || ch === '\t') {
                    row.push(field.trim());
                    field = '';
                } else if (ch === '\r' && next === '\n') {
                    row.push(field.trim());
                    rows.push(row);
                    row = [];
                    field = '';
                    i++;
                } else if (ch === '\n' || ch === '\r') {
                    row.push(field.trim());
                    rows.push(row);
                    row = [];
                    field = '';
                } else {
                    field += ch;
                }
            }
        }
        if (field.length > 0 || row.length > 0) {
            row.push(field.trim());
            rows.push(row);
        }
        return rows.filter(function (r) { return r.some(function (cell) { return cell !== ''; }); });
    }

    async function handleBulkImportFile(fileInput) {
        if (!fileInput.files || !fileInput.files[0]) return;
        const file = fileInput.files[0];
        const reader = new FileReader();

        reader.onload = async function (e) {
            try {
                const matrix = parseCsvText(String(e.target.result || ''));
                if (matrix.length < 2) {
                    alert('Tệp không có dòng dữ liệu hợp lệ. Hãy tải File mẫu CSV để xem cấu trúc cột chuẩn.');
                    return;
                }

                const rawHeaders = matrix[0].map(function (h) { return h.toLowerCase().trim(); });
                const colIdx = function (candidates) {
                    for (let i = 0; i < rawHeaders.length; i++) {
                        for (let j = 0; j < candidates.length; j++) {
                            if (rawHeaders[i] === candidates[j] || rawHeaders[i].includes(candidates[j])) return i;
                        }
                    }
                    return -1;
                };

                const idxSku = colIdx(['sku']);
                const idxName = colIdx(['tên mã', 'tên sản phẩm', 'name']);
                const idxClient = colIdx(['tên hiển thị', 'client']);
                const idxStyle = colIdx(['phong cách', 'style']);
                const idxMat = colIdx(['chất liệu', 'material']);
                const idxSole = colIdx(['mã đế', 'sole']);
                const idxBody = colIdx(['màu thân', 'body']);
                const idxMainSole = colIdx(['đế chính']);
                const idxSubSole = colIdx(['đế phụ']);
                const idxPrice = colIdx(['giá bán', 'price']);
                const idxOrig = colIdx(['giá gốc', 'niêm yết']);
                const idxCost = colIdx(['giá vốn', 'cost']);
                const idxStatus = colIdx(['trạng thái']);
                const idxTag = colIdx(['nhãn']);
                const idxNote = colIdx(['ghi chú', 'note']);

                // Tự động phát hiện mọi cột Size (VD: "Size 35", "Size 45", "36", "44"...)
                const sizeCols = [];
                rawHeaders.forEach(function (h, i) {
                    const m = h.match(/^(?:size\s*)?(\d{2})$/i);
                    if (m) {
                        const sz = Number(m[1]);
                        if (sz >= 20 && sz <= 55) sizeCols.push({ index: i, size: sz });
                    }
                });

                const parsedRows = [];
                const discoveredSizes = new Set(appState.attributes.sizes);
                const discoveredStyles = new Set(appState.attributes.styles);

                for (let r = 1; r < matrix.length; r++) {
                    const cols = matrix[r];
                    const getVal = function (idx) { return idx >= 0 ? (cols[idx] || '').trim() : ''; };
                    const sku = getVal(idxSku);
                    const name = getVal(idxName);
                    if (!sku && !name) continue;

                    const sizesObj = {};
                    sizeCols.forEach(function (sc) {
                        const qty = Math.max(0, Number(String(cols[sc.index] || '0').replace(/[^\d]/g, '')) || 0);
                        sizesObj[sc.size] = qty;
                        if (qty > 0) discoveredSizes.add(sc.size);
                    });

                    const styleVal = getVal(idxStyle) || 'Thể thao';
                    discoveredStyles.add(styleVal);

                    parsedRows.push({
                        sku: sku,
                        name: name,
                        clientName: getVal(idxClient),
                        style: styleVal,
                        material: (getVal(idxMat) || 'PUT').toUpperCase(),
                        sole: (getVal(idxSole) || 'DG').toUpperCase(),
                        bodyColor: getVal(idxBody) || 'White',
                        mainSole: getVal(idxMainSole) || 'White',
                        subSole: getVal(idxSubSole),
                        price: Number(String(getVal(idxPrice) || '680000').replace(/[^\d]/g, '')) || 680000,
                        originalPrice: Number(String(getVal(idxOrig) || '0').replace(/[^\d]/g, '')) || 0,
                        costPrice: Number(String(getVal(idxCost) || '0').replace(/[^\d]/g, '')) || 0,
                        displayStatus: getVal(idxStatus) || 'active',
                        marketingTag: getVal(idxTag) || '',
                        note: getVal(idxNote),
                        sizes: sizesObj
                    });
                }

                if (parsedRows.length === 0) {
                    alert('Không đọc được mẫu giày nào từ tệp đã chọn.');
                    return;
                }

                // Tự động đăng ký Size / Phong cách mới nếu file Excel có chứa cỡ/dòng mới
                const nextAttrs = JSON.parse(JSON.stringify(appState.attributes));
                nextAttrs.sizes = Array.from(discoveredSizes).sort(function (a, b) { return a - b; });
                nextAttrs.styles = Array.from(discoveredStyles);
                await getDS().saveAttributes(nextAttrs);

                const result = await getDS().bulkImportProducts(parsedRows, getCurrentActor());
                await reloadAndRefresh();
                alert(`Đã nhập thành công ${parsedRows.length} dòng sản phẩm (Thêm mới: ${result.addedCount || 0}, Cập nhật: ${result.updatedCount || 0})!`);
            } catch (err) {
                alert(err.message || 'Lỗi khi đọc tệp nhập hàng loạt.');
            } finally {
                fileInput.value = '';
            }
        };
        reader.readAsText(file, 'UTF-8');
    }

    /* =========================================================================
       CHỈNH SỬA NHANH TỒN KHO (+ / -) & LỊCH SỬ XUẤT NHẬP KHO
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
                    <p style="font-size:0.84rem; color:var(--eb-muted);">${escapeHtml(p.name)} (${escapeHtml(p.sku || '')})</p>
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
                <select id="qsReason" class="form-control">${reasonOpts}</select>
            </div>

            <div class="form-group" style="margin-bottom:16px;">
                <label>Ghi chú thêm</label>
                <input type="text" id="qsNote" class="form-control" placeholder="VD: Phiếu nhập xưởng đợt 2, kiểm kê kho sáng thứ 2...">
            </div>

            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.submitQuickStockAdjust(${p.id}, ${size})">
                Xác nhận cập nhật &amp; Ghi lịch sử kho
            </button>
        `;

        openAdminModal(false);
    }

    async function submitQuickStockAdjust(productId, size) {
        const dir = document.getElementById('qsDirection').value;
        const qty = Math.max(1, Number(document.getElementById('qsQuantity').value || 0));
        const reason = document.getElementById('qsReason').value;
        const note = (document.getElementById('qsNote').value || '').trim();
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

    function renderStockHistoryTab() {
        const table = document.getElementById('tableStockHistory');
        if (!table) return;

        const filtered = appState.stockLogs.filter(function (log) {
            if (logFilterState.reason && log.reason !== logFilterState.reason) return false;
            if (logFilterState.keyword) {
                const kw = logFilterState.keyword.toLowerCase();
                if (!(log.productName || '').toLowerCase().includes(kw) && !(log.note || '').toLowerCase().includes(kw)) return false;
            }
            return true;
        });

        const rowsHtml = filtered.length === 0
            ? `<tr><td colspan="7" style="text-align:center; padding:24px; color:var(--eb-muted);">Chưa có bản ghi xuất nhập kho nào khớp bộ lọc.</td></tr>`
            : filtered.map(function (log) {
                let changeHtml = '';
                if (log.delta > 0) changeHtml = `<span class="stock-delta-pos">+${log.delta} vật lý</span>`;
                else if (log.delta < 0) changeHtml = `<span class="stock-delta-neg">${log.delta} vật lý</span>`;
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
                        <td style="text-align:center; font-size:0.84rem;">${log.beforePhysical} &rarr; <strong>${log.afterPhysical}</strong></td>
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
       TAB CẬP NHẬT HÌNH ẢNH WEB, ẢNH ĐỐI CHIẾU & MẪU ĐẾ ĐỘNG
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
                                <td><img src="${item.url}" alt="${escapeHtml(item.title)}" style="width:140px; height:84px; object-fit:cover; border-radius:10px; border:1px solid var(--eb-border);"></td>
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
            const products = appState.products.filter(function (p) { return !p.isArchived; });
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
                                <td><div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">${thumbsHtml}</div></td>
                                <td>
                                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                                        <label class="btn btn-sm btn-accent" style="cursor:pointer;">
                                            + Tải thêm nhiều ảnh
                                            <input type="file" accept="image/*" multiple style="display:none;" onchange="SHDAdminApp.uploadMultiplePhotosDirect(${p.id}, this)">
                                        </label>
                                        <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openEditProductModal(${p.id})">Quản lý album</button>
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
        const products = appState.products.filter(function (p) { return !p.isArchived; });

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
                ${products.map(function (p, idx) {
                    const gallery = window.SHDStore.getProductGallery(p);
                    const imgUri = gallery[0];
                    return `
                        <tr>
                            <td><strong>${idx + 1}</strong></td>
                            <td>
                                <span class="sku-code-tag">${escapeHtml(p.sku)}</span>
                                <strong style="display:block;">${escapeHtml(p.name)}</strong>
                            </td>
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
        const soles = appState.attributes.soles;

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
                ${soles.map(function (s) {
                    const imgUri = s.imageUrl || window.SHDStore.renderSoleMoldSvgDataUri(s.code);
                    return `
                        <tr>
                            <td><span class="badge badge-danger" style="font-size:0.95rem;">${escapeHtml(s.code)}</span></td>
                            <td><strong>${escapeHtml(s.line)}</strong></td>
                            <td><img src="${imgUri}" alt="Mẫu đế ${escapeHtml(s.code)}" style="width:120px; height:72px; object-fit:cover; border-radius:8px; border:1px solid var(--eb-border);"></td>
                            <td><strong>${escapeHtml(s.identify || s.feature)}</strong></td>
                            <td>${escapeHtml(s.note || s.clientDesc || '')}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        `;
    }

    /* =========================================================================
       TAB VÒNG ĐỜI ĐƠN HÀNG & HÓA ĐƠN
       ========================================================================= */

    function renderOrdersTab() {
        const table = document.getElementById('tableAdminOrders');
        if (!table) return;

        const filtered = appState.orders.filter(function (o) {
            if (orderFilterState.status && o.status !== orderFilterState.status) return false;
            if (orderFilterState.keyword) {
                const kw = orderFilterState.keyword.toLowerCase();
                if (!(o.orderCode || '').toLowerCase().includes(kw)
                    && !(o.customerName || '').toLowerCase().includes(kw)
                    && !(o.customerPhone || '').toLowerCase().includes(kw)
                    && !(o.trackingCode || '').toLowerCase().includes(kw)) return false;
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
                            <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openInvoiceModal('${escapeHtml(o.orderCode)}')">In hóa đơn</button>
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
            return !p.isArchived && window.SHDStore.getProductAvailableTotal(p) > 0;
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
                <div class="form-group"><label>Tên khách hàng</label><input type="text" id="testOrdName" class="form-control" value="Lê Văn Khánh"></div>
                <div class="form-group"><label>Số điện thoại</label><input type="text" id="testOrdPhone" class="form-control" value="0905123456"></div>
            </div>
            <div class="form-group" style="margin-bottom:12px;">
                <label>Địa chỉ giao hàng</label>
                <input type="text" id="testOrdAddress" class="form-control" value="82 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh">
            </div>
            <div style="display:grid; grid-template-columns: 2fr 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Chọn mẫu giày</label>
                    <select id="testOrdProduct" class="form-control" onchange="SHDAdminApp.refreshTestOrderSizes()">${prodOptions}</select>
                </div>
                <div class="form-group"><label>Chọn Size</label><select id="testOrdSize" class="form-control"></select></div>
                <div class="form-group"><label>Số lượng</label><input type="number" id="testOrdQty" class="form-control" min="1" value="1"></div>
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
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.submitTestOrder()">Tạo đơn &amp; Tự động giữ chỗ tồn kho</button>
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

        const sizes = getConfiguredSizes();
        let html = '';
        sizes.forEach(function (sz) {
            const info = window.SHDStore.getSizeStockBreakdown(p, sz);
            if (info.available > 0) {
                html += `<option value="${sz}">Size ${sz} (Khả dụng: ${info.available})</option>`;
            }
        });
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
                items: [{ productId: p.id, name: p.name, clientName: p.clientName || p.name, size: size, quantity: qty, price: p.price }]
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
                        <tr><th>STT</th><th>Sản phẩm</th><th style="text-align:center;">Size</th><th style="text-align:center;">SL</th><th style="text-align:right;">Đơn giá</th><th style="text-align:right;">Thành tiền</th></tr>
                    </thead>
                    <tbody>
                        ${(ord.items || []).map(function (it, idx) {
                            const lineTotal = Number(it.price || 0) * Number(it.quantity || 1);
                            return `<tr><td>${idx + 1}</td><td><strong>${escapeHtml(it.name || it.clientName)}</strong></td><td style="text-align:center;">${it.size}</td><td style="text-align:center;">${it.quantity}</td><td style="text-align:right;">${window.SHDStore.formatVnd(it.price)}</td><td style="text-align:right; font-weight:700;">${window.SHDStore.formatVnd(lineTotal)}</td></tr>`;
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
       MODAL THÊM / SỬA SẢN PHẨM ĐỘNG HOÀN TOÀN (THUỘC TÍNH & SIZE TỰ CO GIÃN)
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
                if (count === files.length) renderModalDraftGallery();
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

    function buildColorDatalistHtml() {
        return `<datalist id="shdColorDatalist">${appState.attributes.colors.map(function (c) {
            return `<option value="${escapeHtml(c.key)}">${escapeHtml(c.labelVi)}</option>`;
        }).join('')}</datalist>`;
    }

    function openEditProductModal(productId) {
        const p = appState.products.find(function (item) { return item.id === productId; });
        if (!p) return;

        modalGalleryDraft = window.SHDStore.getProductGallery(p).slice();
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        const attrs = appState.attributes;
        const sizes = getConfiguredSizes();

        const matOpts = attrs.materials.map(function (m) {
            return `<option value="${escapeHtml(m.code)}" ${p.material === m.code ? 'selected' : ''}>${escapeHtml(m.code)} - ${escapeHtml(m.surface || m.name)}</option>`;
        }).join('');
        const soleOpts = attrs.soles.map(function (s) {
            return `<option value="${escapeHtml(s.code)}" ${p.sole === s.code ? 'selected' : ''}>${escapeHtml(s.code)} - ${escapeHtml(s.feature || s.line)}</option>`;
        }).join('');
        const styleOpts = attrs.styles.map(function (st) {
            return `<option value="${escapeHtml(st)}" ${p.style === st ? 'selected' : ''}>${escapeHtml(st)}</option>`;
        }).join('');

        const sizeInputsHtml = sizes.map(function (sz) {
            const info = window.SHDStore.getSizeStockBreakdown(p, sz);
            return `
                <div style="background:#F8FAFC; border:1px solid var(--eb-border); border-radius:8px; padding:8px;">
                    <label style="font-size:0.8rem; font-weight:800; color:var(--eb-primary); display:flex; justify-content:space-between; margin-bottom:4px;">
                        <span>Size ${sz}</span>
                        <span style="font-size:0.72rem; color:#B45309;">Giữ: ${info.reserved}</span>
                    </label>
                    <input type="number" min="${info.reserved}" class="form-control js-edit-size-input" data-size="${sz}" value="${info.physical}">
                    <div style="font-size:0.7rem; color:#047857; margin-top:3px;">Khả dụng: ${info.available}</div>
                </div>
            `;
        }).join('');

        body.innerHTML = `
            ${buildColorDatalistHtml()}
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--eb-border); padding-bottom:10px;">
                <div>
                    <h3 style="color:var(--eb-primary);">Chỉnh sửa sản phẩm: ${escapeHtml(p.name)}</h3>
                    <p style="font-size:0.82rem; color:var(--eb-muted);">SKU: ${escapeHtml(p.sku)} · Có thể sửa tự do thuộc tính, giá bán và dải size</p>
                </div>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: 120px 1.4fr 1fr 1fr; gap:10px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Mã SKU</label>
                    <input type="text" id="editSku" class="form-control" value="${escapeHtml(p.sku)}">
                </div>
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

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:12px;">
                <div class="form-group"><label>Phong cách</label><select id="editStyle" class="form-control">${styleOpts}</select></div>
                <div class="form-group"><label>Chất liệu</label><select id="editMat" class="form-control">${matOpts}</select></div>
                <div class="form-group"><label>Mã đế</label><select id="editSole" class="form-control">${soleOpts}</select></div>
            </div>

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:12px;">
                <div class="form-group"><label>Màu thân</label><input type="text" list="shdColorDatalist" id="editBodyColor" class="form-control" value="${escapeHtml(p.bodyColor)}"></div>
                <div class="form-group"><label>Đế chính</label><input type="text" list="shdColorDatalist" id="editMainSole" class="form-control" value="${escapeHtml(p.mainSole)}"></div>
                <div class="form-group"><label>Đế phụ</label><input type="text" list="shdColorDatalist" id="editSubSole" class="form-control" value="${escapeHtml(p.subSole || '')}" placeholder="Trống nếu 1 màu"></div>
            </div>

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:8px;">
                <div class="form-group"><label>Giá bán lẻ (VNĐ)</label><input type="number" id="editSalePrice" class="form-control" value="${p.price}" oninput="SHDAdminApp.updateLiveMarginPreview('edit')"></div>
                <div class="form-group"><label>Giá gốc / niêm yết (VNĐ)</label><input type="number" id="editOriginalPrice" class="form-control" value="${p.originalPrice}" oninput="SHDAdminApp.updateLiveMarginPreview('edit')"></div>
                <div class="form-group"><label>Giá vốn nhập kho (VNĐ)</label><input type="number" id="editCostPrice" class="form-control" value="${p.costPrice}" oninput="SHDAdminApp.updateLiveMarginPreview('edit')"></div>
            </div>
            <div id="editPricingPreview" style="font-size:0.84rem; background:#EEF0FA; padding:8px 12px; border-radius:8px; margin-bottom:14px; color:var(--eb-primary);"></div>

            ${buildMultiImageEditorBlockHtml()}

            <h4 style="margin-bottom:8px; color:var(--eb-primary);">Tồn kho vật lý theo dải Size hiện tại (${sizes[0]}–${sizes[sizes.length - 1]}):</h4>
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap:10px; margin-bottom:14px;">
                ${sizeInputsHtml}
            </div>

            <div class="form-group" style="margin-bottom:14px;">
                <label>Ghi chú kiểm hàng</label>
                <input type="text" id="editProductNote" class="form-control" value="${escapeHtml(p.note || '')}">
            </div>

            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveEditedProduct(${p.id})">
                Lưu cập nhật thông tin thương mại, thuộc tính &amp; tồn kho
            </button>
        `;

        renderModalDraftGallery();
        updateLiveMarginPreview('edit');
        openAdminModal(true);
    }

    async function saveEditedProduct(productId) {
        const p = appState.products.find(function (item) { return item.id === productId; });
        if (!p) return;

        const mat = document.getElementById('editMat').value;
        const sole = document.getElementById('editSole').value;
        const style = document.getElementById('editStyle').value;
        const bodyColor = (document.getElementById('editBodyColor').value || '').trim() || p.bodyColor;
        const mainSole = (document.getElementById('editMainSole').value || '').trim() || p.mainSole;
        const subSole = (document.getElementById('editSubSole').value || '').trim();
        const generatedName = [mat, sole, bodyColor, mainSole, subSole].filter(Boolean).join(' ');

        const sizesPayload = {};
        document.querySelectorAll('.js-edit-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            sizesPayload[sz] = Math.max(0, Number(inp.value || 0));
        });

        const payload = {
            id: productId,
            sku: (document.getElementById('editSku').value || '').trim() || p.sku,
            name: generatedName,
            style: style,
            material: mat,
            sole: sole,
            bodyColor: bodyColor,
            mainSole: mainSole,
            subSole: subSole,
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
        const attrs = appState.attributes;
        const sizes = getConfiguredSizes();
        const nextNum = appState.products.reduce(function (m, item) { return Math.max(m, item.id); }, 0) + 1;
        const suggestedSku = 'SHD-' + String(nextNum).padStart(3, '0');

        const matOpts = attrs.materials.map(function (m) {
            return `<option value="${escapeHtml(m.code)}">${escapeHtml(m.code)} - ${escapeHtml(m.surface || m.name)}</option>`;
        }).join('');
        const soleOpts = attrs.soles.map(function (s) {
            return `<option value="${escapeHtml(s.code)}">${escapeHtml(s.code)} - ${escapeHtml(s.feature || s.line)}</option>`;
        }).join('');
        const styleOpts = attrs.styles.map(function (st) {
            return `<option value="${escapeHtml(st)}">${escapeHtml(st)}</option>`;
        }).join('');

        const sizeInputsHtml = sizes.map(function (sz) {
            return `
                <div>
                    <label style="font-size:0.8rem; font-weight:700;">Size ${sz}</label>
                    <input type="number" min="0" class="form-control js-new-size-input" data-size="${sz}" value="5">
                </div>
            `;
        }).join('');

        body.innerHTML = `
            ${buildColorDatalistHtml()}
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; border-bottom:1px solid var(--eb-border); padding-bottom:10px;">
                <h3 style="color:var(--eb-primary);">Thêm mẫu giày mới vào hệ thống SHD</h3>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>

            <div style="display:grid; grid-template-columns: 120px 1.4fr 1fr 1fr; gap:10px; margin-bottom:12px;">
                <div class="form-group"><label>Mã SKU</label><input type="text" id="newSku" class="form-control" value="${suggestedSku}"></div>
                <div class="form-group"><label>Tên hiển thị cho Khách hàng</label><input type="text" id="newClientName" class="form-control" placeholder="VD: Giày Sneaker SHD Gold Sport Pro"></div>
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
                <div class="form-group"><label>Giá bán lẻ (VNĐ)</label><input type="number" id="newSalePrice" class="form-control" value="690000" oninput="SHDAdminApp.updateLiveMarginPreview('new')"></div>
                <div class="form-group"><label>Giá gốc / niêm yết (VNĐ)</label><input type="number" id="newOriginalPrice" class="form-control" value="890000" oninput="SHDAdminApp.updateLiveMarginPreview('new')"></div>
                <div class="form-group"><label>Giá vốn nhập kho (VNĐ)</label><input type="number" id="newCostPrice" class="form-control" value="400000" oninput="SHDAdminApp.updateLiveMarginPreview('new')"></div>
            </div>
            <div id="newPricingPreview" style="font-size:0.84rem; background:#EEF0FA; padding:8px 12px; border-radius:8px; margin-bottom:14px; color:var(--eb-primary);"></div>

            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:12px;">
                <div class="form-group"><label>Phong cách / Dòng</label><select id="newStyle" class="form-control">${styleOpts}</select></div>
                <div class="form-group"><label>Chất liệu</label><select id="newMat" class="form-control">${matOpts}</select></div>
                <div class="form-group"><label>Mã đế</label><select id="newSole" class="form-control">${soleOpts}</select></div>
            </div>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:14px;">
                <div class="form-group"><label>Màu thân</label><input type="text" list="shdColorDatalist" id="newBodyColor" class="form-control" value="Gold"></div>
                <div class="form-group"><label>Đế chính</label><input type="text" list="shdColorDatalist" id="newMainSole" class="form-control" value="White"></div>
                <div class="form-group"><label>Đế phụ</label><input type="text" list="shdColorDatalist" id="newSubSole" class="form-control" placeholder="Trống nếu 1 màu"></div>
            </div>

            ${buildMultiImageEditorBlockHtml()}

            <h4 style="margin-bottom:8px; color:var(--eb-primary);">Nhập tồn kho ban đầu theo dải Size (${sizes[0]}–${sizes[sizes.length - 1]}):</h4>
            <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap:10px; margin-bottom:18px;">
                ${sizeInputsHtml}
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveNewProduct()">Thêm sản phẩm &amp; Đăng lên hệ thống</button>
        `;

        renderModalDraftGallery();
        updateLiveMarginPreview('new');
        openAdminModal(true);
    }

    async function saveNewProduct() {
        const sku = (document.getElementById('newSku').value || '').trim();
        const style = document.getElementById('newStyle').value;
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
                sku: sku,
                style: style,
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
        if (!confirm('Khôi phục toàn bộ bảng kho, cấu hình thuộc tính, đơn hàng và hình ảnh về bộ dữ liệu khởi tạo ban đầu?')) {
            return;
        }
        try {
            await getDS().resetAllData();
            await reloadAndRefresh();
            alert('Đã khôi phục dữ liệu khởi tạo ban đầu thành công!');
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
        appState.attributes = data.attributes || window.SHDStore.getAttributes();
        refreshAllAdminViews();
    }

    function refreshAllAdminViews() {
        populateDynamicFilterDropdowns();
        renderKpiSummary();
        renderInventoryMatrixTab();
        renderAttributesTab();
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

        ['admFilterKeyword', 'admFilterMaterial', 'admFilterSole', 'admFilterStyle', 'admFilterDisplayStatus', 'admFilterMarketingTag', 'admFilterArchiveView', 'admFilterSort'].forEach(function (id) {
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
                filterState.archiveView = document.getElementById('admFilterArchiveView')?.value || 'active';
                filterState.sort = document.getElementById('admFilterSort')?.value || 'default';
                filterState.page = 1;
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
        cloneProductRow: cloneProductRow,
        toggleArchiveProduct: toggleArchiveProduct,
        setInventoryPage: setInventoryPage,
        setInventoryPageSize: setInventoryPageSize,
        exportInventoryCsv: exportInventoryCsv,
        downloadImportTemplateCsv: downloadImportTemplateCsv,
        handleBulkImportFile: handleBulkImportFile,
        addSizeAttribute: addSizeAttribute,
        addStyleAttribute: addStyleAttribute,
        addColorAttribute: addColorAttribute,
        addMaterialAttribute: addMaterialAttribute,
        addSoleAttribute: addSoleAttribute,
        removeAttributeItem: removeAttributeItem,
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
