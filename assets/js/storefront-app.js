/**
 * Ứng dụng giao diện khách hàng SHD Shoes (assets/js/storefront-app.js)
 * Chỉ hiển thị mẫu giày, chọn size (36-44) và thông tin cơ bản thân thiện cho người mua.
 * Tuyệt đối không hiển thị các bảng kiểm kho nội bộ hay số lượng tồn kho từng ô.
 */

(function (window, document) {
    'use strict';

    const state = {
        style: '',
        size: 0,
        color: '',
        keyword: '',
        sort: 'featured',
        selectedProductId: null,
        selectedSize: null
    };

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function closeAllModals() {
        ['shdGlobalOverlay', 'clientProductModal', 'shdCartDrawer', 'shdSizeGuideModal', 'clientOrderTrackingModal'].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.classList.remove('is-open');
        });
        document.body.style.overflow = '';
    }

    function openOverlayWith(modalId) {
        closeAllModals();
        const overlay = document.getElementById('shdGlobalOverlay');
        const target = document.getElementById(modalId);
        if (overlay) overlay.classList.add('is-open');
        if (target) target.classList.add('is-open');
    }

    function renderSizeFilterPills() {
        const container = document.getElementById('filterSizeGrid');
        if (!container) return;
        let html = '';
        for (let sz = 36; sz <= 44; sz++) {
            const activeClass = state.size === sz ? 'active' : '';
            html += `<button type="button" class="size-pill ${activeClass}" onclick="SHDClientApp.toggleSizeFilter(${sz})">${sz}</button>`;
        }
        container.innerHTML = html;
    }

    function getFilteredClientProducts() {
        const rawProducts = window.SHDStore.getProducts();
        const clientProducts = rawProducts.map(window.SHDStore.toClientViewProduct);

        const filtered = clientProducts.filter(function (p) {
            if (state.style && p.style !== state.style) return false;
            if (state.color && p.bodyColorKey !== state.color) return false;
            if (state.size > 0) {
                const sizeObj = p.sizes.find(function (s) { return s.size === state.size; });
                if (!sizeObj || !sizeObj.available) return false;
            }
            if (state.keyword) {
                const kw = state.keyword.toLowerCase();
                const matchTitle = p.title.toLowerCase().includes(kw);
                const matchColor = p.colorSummary.toLowerCase().includes(kw);
                const matchStyle = p.style.toLowerCase().includes(kw);
                if (!matchTitle && !matchColor && !matchStyle) return false;
            }
            return true;
        });

        if (state.sort === 'price_asc') {
            filtered.sort(function (a, b) { return a.price - b.price; });
        } else if (state.sort === 'price_desc') {
            filtered.sort(function (a, b) { return b.price - a.price; });
        } else {
            filtered.sort(function (a, b) { return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0); });
        }

        return filtered;
    }

    function renderProductGrid() {
        const grid = document.getElementById('clientProductGrid');
        const summary = document.getElementById('catalogResultSummary');
        if (!grid) return;

        const list = getFilteredClientProducts();
        if (summary) {
            summary.textContent = 'Đang hiển thị ' + list.length + ' mẫu giày phù hợp với lựa chọn của bạn';
        }

        if (list.length === 0) {
            grid.innerHTML = `
                <div class="card-box" style="grid-column: 1 / -1; text-align:center; padding:44px 20px;">
                    <h3 style="color:var(--shd-primary); margin-bottom:8px;">Chưa tìm thấy mẫu giày phù hợp với bộ lọc</h3>
                    <p style="color:var(--shd-muted); margin-bottom:18px;">Bạn hãy thử chọn cỡ chân khác hoặc xem lại toàn bộ các mẫu giày SHD nhé.</p>
                    <button type="button" class="btn btn-accent" onclick="SHDClientApp.resetFilters()">Xem tất cả mẫu giày</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = list.map(function (p) {
            const availSizes = p.sizes.filter(function (s) { return s.available; }).map(function (s) { return s.size; });
            const sizeBadgesHtml = availSizes.length > 0
                ? availSizes.map(function (sz) {
                    return `<span style="display:inline-block; padding:2px 7px; border:1px solid var(--shd-border); border-radius:4px; font-size:0.76rem; font-weight:600; background:var(--shd-surface);">${sz}</span>`;
                }).join(' ')
                : `<span style="color:var(--shd-accent); font-size:0.8rem;">Tạm hết size</span>`;

            const discountPercent = p.originalPrice > p.price
                ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                : 0;

            return `
                <div class="product-card">
                    <a href="javascript:void(0)" class="product-thumb-wrap" onclick="SHDClientApp.openProductModal(${p.id})">
                        ${discountPercent > 0 ? `<span class="discount-tag">-${discountPercent}%</span>` : ''}
                        <span class="new-tag">${escapeHtml(p.style)}</span>
                        <img src="${p.image}" alt="${escapeHtml(p.title)}">
                    </a>
                    <div class="product-body">
                        <span class="product-cat">${escapeHtml(p.colorSummary)}</span>
                        <a href="javascript:void(0)" class="product-title" onclick="SHDClientApp.openProductModal(${p.id})">${escapeHtml(p.title)}</a>
                        <div style="margin-bottom:10px;">
                            <div style="font-size:0.78rem; color:var(--shd-muted); margin-bottom:4px;">Các cỡ (Size) sẵn có:</div>
                            <div style="display:flex; flex-wrap:wrap; gap:4px;">${sizeBadgesHtml}</div>
                        </div>
                        <div class="product-price-row">
                            <span class="price-current">${window.SHDStore.formatVnd(p.price)}</span>
                            <span class="price-old">${window.SHDStore.formatVnd(p.originalPrice)}</span>
                        </div>
                        <div class="product-actions">
                            <button type="button" class="btn btn-primary btn-sm" onclick="SHDClientApp.openProductModal(${p.id})">Chọn size &amp; Xem</button>
                            <button type="button" class="btn btn-accent btn-sm" onclick="SHDClientApp.quickAddFirstAvailable(${p.id})">+ Giỏ</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function openProductModal(productId) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === productId; });
        if (!found) return;

        const p = window.SHDStore.toClientViewProduct(found);
        const firstAvail = p.sizes.find(function (s) { return s.available; });
        state.selectedProductId = p.id;
        state.selectedSize = firstAvail ? firstAvail.size : null;

        const modalBody = document.getElementById('clientProductModalBody');
        if (!modalBody) return;

        const sizeButtonsHtml = p.sizes.map(function (s) {
            const isSelected = state.selectedSize === s.size;
            return `
                <button type="button"
                        class="variant-btn ${isSelected ? 'active' : ''}"
                        data-modal-size="${s.size}"
                        ${!s.available ? 'disabled' : ''}
                        onclick="SHDClientApp.selectModalSize(${s.size})">
                    Size ${s.size} ${!s.available ? '(Hết)' : ''}
                </button>
            `;
        }).join('');

        modalBody.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--shd-border); padding-bottom:12px;">
                <span class="badge badge-primary">Dòng giày: Sneaker ${escapeHtml(p.style)}</span>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDClientApp.closeAllModals()">Đóng</button>
            </div>
            <div class="product-detail-grid" style="border:none; box-shadow:none; padding:0; gap:24px;">
                <div class="detail-gallery-main">
                    <img src="${p.image}" alt="${escapeHtml(p.title)}">
                </div>
                <div>
                    <h2 style="font-size:1.45rem; color:var(--shd-text); margin-bottom:8px;">${escapeHtml(p.title)}</h2>
                    <p style="font-size:0.92rem; color:var(--shd-primary); font-weight:600; margin-bottom:12px;">${escapeHtml(p.colorSummary)}</p>
                    <div style="display:flex; align-items:baseline; gap:12px; margin-bottom:16px; background:var(--shd-surface); padding:12px 16px; border-radius:10px;">
                        <span style="font-size:1.5rem; font-weight:800; color:var(--shd-accent);">${window.SHDStore.formatVnd(p.price)}</span>
                        <span style="text-decoration:line-through; color:#94A3B8;">${window.SHDStore.formatVnd(p.originalPrice)}</span>
                    </div>

                    <div style="font-size:0.9rem; color:var(--shd-muted); margin-bottom:16px; line-height:1.7;">
                        <div><strong>Chất liệu bề mặt:</strong> ${escapeHtml(p.surfaceDesc)}.</div>
                        <div><strong>Kiểu dáng đế:</strong> ${escapeHtml(p.soleDesc)}.</div>
                    </div>

                    <div class="variant-selector-block">
                        <div class="variant-label">
                            <span>Chọn cỡ giày (Size 36 – 44):</span>
                            <a href="javascript:void(0)" onclick="SHDClientApp.openSizeGuideModal()" style="color:var(--shd-secondary); text-decoration:underline;">Bảng đo chân</a>
                        </div>
                        <div class="variant-options" id="modalSizeButtonsWrap">
                            ${sizeButtonsHtml}
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:20px;">
                        <button type="button" class="btn btn-outline" onclick="SHDClientApp.addSelectedToCart(false)" ${!state.selectedSize ? 'disabled' : ''}>
                            Thêm vào giỏ hàng
                        </button>
                        <button type="button" class="btn btn-accent" onclick="SHDClientApp.addSelectedToCart(true)" ${!state.selectedSize ? 'disabled' : ''}>
                            Đặt mua ngay
                        </button>
                    </div>
                </div>
            </div>
        `;

        openOverlayWith('clientProductModal');
    }

    function selectModalSize(sizeNum) {
        state.selectedSize = sizeNum;
        document.querySelectorAll('#modalSizeButtonsWrap [data-modal-size]').forEach(function (btn) {
            const sz = Number(btn.getAttribute('data-modal-size'));
            btn.classList.toggle('active', sz === sizeNum);
        });
    }

    function addSelectedToCart(openCheckoutDirectly) {
        if (!state.selectedProductId || !state.selectedSize) return;
        addItemToCart(state.selectedProductId, state.selectedSize);
        if (openCheckoutDirectly) {
            openCartDrawer(true);
        } else {
            openCartDrawer(false);
        }
    }

    function quickAddFirstAvailable(productId) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === productId; });
        if (!found) return;
        const p = window.SHDStore.toClientViewProduct(found);
        const firstAvail = p.sizes.find(function (s) { return s.available; });
        if (!firstAvail) {
            alert('Mẫu giày này hiện đang tạm hết size.');
            return;
        }
        addItemToCart(productId, firstAvail.size);
        openCartDrawer(false);
    }

    function addItemToCart(productId, sizeNum) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === productId; });
        if (!found) return;

        const p = window.SHDStore.toClientViewProduct(found);
        const cart = window.SHDStore.getCart();
        const existing = cart.find(function (c) { return c.productId === productId && c.size === sizeNum; });

        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                productId: p.id,
                name: found.name,
                clientName: p.title,
                colorSummary: p.colorSummary,
                size: sizeNum,
                price: p.price,
                image: p.image,
                quantity: 1
            });
        }
        window.SHDStore.saveCart(cart);
        updateCartBadge();
    }

    function updateCartBadge() {
        const cart = window.SHDStore.getCart();
        const count = cart.reduce(function (sum, item) { return sum + Number(item.quantity || 1); }, 0);
        const badge = document.getElementById('clientCartCount');
        if (badge) badge.textContent = count;
    }

    function openCartDrawer(showCheckoutForm) {
        const cart = window.SHDStore.getCart();
        const titleEl = document.getElementById('drawerCartTitle');
        const bodyEl = document.getElementById('drawerCartBody');
        const footerEl = document.getElementById('drawerCartFooter');
        if (!bodyEl || !footerEl) return;

        const totalQty = cart.reduce(function (s, i) { return s + i.quantity; }, 0);
        const subtotal = cart.reduce(function (s, i) { return s + i.price * i.quantity; }, 0);
        if (titleEl) titleEl.textContent = 'Giỏ hàng SHD (' + totalQty + ' đôi)';

        if (cart.length === 0) {
            bodyEl.innerHTML = `<p style="text-align:center; color:var(--shd-muted); padding:36px 0;">Giỏ hàng của bạn đang trống. Hãy chọn mẫu giày và kích cỡ yêu thích nhé!</p>`;
            footerEl.innerHTML = `<button type="button" class="btn btn-primary btn-block" onclick="SHDClientApp.closeAllModals()">Tiếp tục chọn giày</button>`;
            openOverlayWith('shdCartDrawer');
            return;
        }

        const itemsHtml = cart.map(function (item, idx) {
            return `
                <div style="display:flex; gap:12px; padding-bottom:12px; margin-bottom:12px; border-bottom:1px solid var(--shd-border); align-items:center;">
                    <img src="${item.image}" alt="${escapeHtml(item.clientName)}" style="width:60px; height:60px; object-fit:contain; background:var(--shd-surface); border-radius:8px; padding:4px;">
                    <div style="flex:1;">
                        <strong style="font-size:0.9rem; display:block;">${escapeHtml(item.clientName)}</strong>
                        <span style="font-size:0.8rem; color:var(--shd-muted);">Cỡ giày: <strong>Size ${item.size}</strong> | SL: ${item.quantity}</span>
                        <div style="font-weight:700; color:var(--shd-accent); font-size:0.9rem;">${window.SHDStore.formatVnd(item.price * item.quantity)}</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline" style="color:var(--shd-accent); border-color:var(--shd-accent);" onclick="SHDClientApp.removeCartItem(${idx})">Xóa</button>
                </div>
            `;
        }).join('');

        const checkoutFormHtml = showCheckoutForm ? `
            <form id="drawerCheckoutForm" style="margin-top:16px; padding-top:14px; border-top:2px solid var(--shd-border);">
                <h4 style="color:var(--shd-primary); margin-bottom:10px;">Thông tin người nhận giày</h4>
                <div class="form-group">
                    <input type="text" id="orderCustomerName" class="form-control" placeholder="Họ và tên người nhận (*)" required>
                </div>
                <div class="form-group">
                    <input type="text" id="orderCustomerPhone" class="form-control" placeholder="Số điện thoại liên hệ (*)" required>
                </div>
                <div class="form-group">
                    <input type="text" id="orderShippingAddress" class="form-control" placeholder="Địa chỉ nhận giày chi tiết (*)" required>
                </div>
                <button type="button" class="btn btn-accent btn-block" onclick="SHDClientApp.submitOrder()">Hoàn tất đặt mua giày</button>
            </form>
        ` : '';

        bodyEl.innerHTML = itemsHtml + checkoutFormHtml;
        footerEl.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-weight:800; font-size:1.05rem;">
                <span>Tổng thanh toán:</span>
                <span style="color:var(--shd-accent);">${window.SHDStore.formatVnd(subtotal)}</span>
            </div>
            ${!showCheckoutForm ? `<button type="button" class="btn btn-accent btn-block" onclick="SHDClientApp.openCartDrawer(true)">Tiến hành đặt hàng</button>` : ''}
        `;

        openOverlayWith('shdCartDrawer');
    }

    function removeCartItem(index) {
        const cart = window.SHDStore.getCart();
        cart.splice(index, 1);
        window.SHDStore.saveCart(cart);
        updateCartBadge();
        openCartDrawer(false);
    }

    function submitOrder() {
        const nameEl = document.getElementById('orderCustomerName');
        const phoneEl = document.getElementById('orderCustomerPhone');
        const addrEl = document.getElementById('orderShippingAddress');

        const name = nameEl ? nameEl.value.trim() : '';
        const phone = phoneEl ? phoneEl.value.trim() : '';
        const addr = addrEl ? addrEl.value.trim() : '';

        if (!name || !phone || !addr) {
            alert('Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận giày.');
            return;
        }

        const cart = window.SHDStore.getCart();
        if (cart.length === 0) return;

        // Trừ tồn kho thực tế trong kho dữ liệu để đồng bộ sang Admin
        const products = window.SHDStore.getProducts();
        cart.forEach(function (item) {
            const p = products.find(function (prod) { return prod.id === item.productId; });
            if (p && p.sizes && p.sizes[item.size] > 0) {
                p.sizes[item.size] = Math.max(0, Number(p.sizes[item.size]) - Number(item.quantity));
            }
        });
        window.SHDStore.saveProducts(products);

        const orders = window.SHDStore.getOrders();
        const newCode = 'SHD-' + Math.floor(100000 + Math.random() * 900000);
        const total = cart.reduce(function (s, i) { return s + i.price * i.quantity; }, 0);
        const nowStr = new Date().toLocaleString('vi-VN');

        orders.unshift({
            id: Date.now(),
            orderCode: newCode,
            customerName: name,
            customerPhone: phone,
            shippingAddress: addr,
            paymentMethod: 'COD',
            status: 'pending',
            createdAt: nowStr,
            totalAmount: total,
            items: cart
        });

        window.SHDStore.saveOrders(orders);
        window.SHDStore.saveCart([]);
        updateCartBadge();
        renderProductGrid();
        closeAllModals();

        const trackInput = document.getElementById('trackingInput');
        if (trackInput) trackInput.value = newCode;
        openOrderTrackingModal();
        searchOrder();
    }

    function openSizeGuideModal() {
        openOverlayWith('shdSizeGuideModal');
    }

    function openOrderTrackingModal() {
        openOverlayWith('clientOrderTrackingModal');
    }

    function searchOrder() {
        const input = document.getElementById('trackingInput');
        const box = document.getElementById('trackingResultBox');
        if (!input || !box) return;

        const q = input.value.trim().toLowerCase();
        if (!q) {
            box.innerHTML = `<p style="color:var(--shd-muted);">Vui lòng nhập mã đơn hàng hoặc số điện thoại để tra cứu.</p>`;
            return;
        }

        const orders = window.SHDStore.getOrders();
        const found = orders.find(function (o) {
            return o.orderCode.toLowerCase() === q || o.customerPhone.toLowerCase() === q;
        });

        if (!found) {
            box.innerHTML = `<div class="flash-banner flash-warning">Không tìm thấy đơn hàng với thông tin "${escapeHtml(input.value)}".</div>`;
            return;
        }

        box.innerHTML = `
            <div style="background:var(--shd-surface); padding:16px; border-radius:10px; border:1px solid var(--shd-border);">
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <strong>Mã đơn: ${escapeHtml(found.orderCode)}</strong>
                    <span class="badge badge-success">${found.status === 'completed' ? 'Đã hoàn tất' : 'Đang xử lý giao hàng'}</span>
                </div>
                <p style="font-size:0.88rem;">Người nhận: <strong>${escapeHtml(found.customerName)}</strong> (${escapeHtml(found.customerPhone)})</p>
                <p style="font-size:0.88rem; margin-bottom:10px;">Địa chỉ: ${escapeHtml(found.shippingAddress)}</p>
                <div style="border-top:1px solid var(--shd-border); padding-top:8px; font-weight:800; color:var(--shd-accent);">
                    Tổng thanh toán: ${window.SHDStore.formatVnd(found.totalAmount)}
                </div>
            </div>
        `;
    }

    function toggleSizeFilter(sz) {
        state.size = (state.size === sz) ? 0 : sz;
        renderSizeFilterPills();
        renderProductGrid();
    }

    function setStyleFilter(styleVal) {
        state.style = styleVal === 'all' ? '' : styleVal;
        document.querySelectorAll('input[name="styleFilter"]').forEach(function (r) {
            r.checked = (r.value === state.style);
        });
        renderProductGrid();
    }

    function resetFilters() {
        state.style = '';
        state.size = 0;
        state.color = '';
        state.keyword = '';
        state.sort = 'featured';

        const searchIn = document.getElementById('clientSearchInput');
        if (searchIn) searchIn.value = '';
        const colorSel = document.getElementById('filterColorSelect');
        if (colorSel) colorSel.value = '';
        const sortSel = document.getElementById('clientSortSelect');
        if (sortSel) sortSel.value = 'featured';
        document.querySelectorAll('input[name="styleFilter"]').forEach(function (r) {
            r.checked = (r.value === '');
        });

        renderSizeFilterPills();
        renderProductGrid();
    }

    document.addEventListener('DOMContentLoaded', function () {
        renderSizeFilterPills();
        renderProductGrid();
        updateCartBadge();

        const overlay = document.getElementById('shdGlobalOverlay');
        if (overlay) overlay.addEventListener('click', closeAllModals);

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeAllModals();
        });

        const mobileBtn = document.getElementById('shdMobileMenuBtn');
        const headerNav = document.getElementById('shdHeaderNav');
        if (mobileBtn && headerNav) {
            mobileBtn.addEventListener('click', function () {
                headerNav.classList.toggle('is-open');
            });
        }

        document.querySelectorAll('input[name="styleFilter"]').forEach(function (radio) {
            radio.addEventListener('change', function () {
                state.style = radio.value;
                renderProductGrid();
            });
        });

        const colorSel = document.getElementById('filterColorSelect');
        if (colorSel) {
            colorSel.addEventListener('change', function () {
                state.color = colorSel.value;
                renderProductGrid();
            });
        }

        const sortSel = document.getElementById('clientSortSelect');
        if (sortSel) {
            sortSel.addEventListener('change', function () {
                state.sort = sortSel.value;
                renderProductGrid();
            });
        }

        const searchForm = document.getElementById('clientSearchForm');
        const searchInput = document.getElementById('clientSearchInput');
        if (searchForm && searchInput) {
            searchInput.addEventListener('input', function () {
                state.keyword = searchInput.value.trim();
                renderProductGrid();
            });
        }

        document.querySelectorAll('#clientTopNav [data-style-filter]').forEach(function (link) {
            link.addEventListener('click', function () {
                const st = link.getAttribute('data-style-filter');
                setStyleFilter(st);
            });
        });
    });

    window.SHDClientApp = {
        openProductModal: openProductModal,
        selectModalSize: selectModalSize,
        addSelectedToCart: addSelectedToCart,
        quickAddFirstAvailable: quickAddFirstAvailable,
        openCartDrawer: openCartDrawer,
        removeCartItem: removeCartItem,
        submitOrder: submitOrder,
        openSizeGuideModal: openSizeGuideModal,
        openOrderTrackingModal: openOrderTrackingModal,
        searchOrder: searchOrder,
        toggleSizeFilter: toggleSizeFilter,
        setStyleFilter: setStyleFilter,
        resetFilters: resetFilters,
        closeAllModals: closeAllModals
    };
})(window, document);
