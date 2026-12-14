/**
 * Ứng dụng giao diện khách hàng chuẩn EGA Sneaker (assets/js/storefront-app.js)
 * Tích hợp: Thẻ vé Coupon đục lỗ, Flash Sale thanh lửa, Thẻ sản phẩm có Color Swatches & Quickview kính mờ,
 * và Ngăn kéo giỏ hàng có thanh tiến trình Freeship.
 */

(function (window, document) {
    'use strict';

    const FREE_SHIP_LIMIT = 500000;

    const state = {
        style: '',
        size: 0,
        color: '',
        tag: '',
        priceRange: '',
        keyword: '',
        sort: 'featured',
        visibleLimit: 12,
        selectedProductId: null,
        selectedSize: null,
        selectedGallery: [],
        selectedPhotoIndex: 0,
        appliedCouponCode: ''
    };

    function applySiteBannerImages() {
        if (!window.SHDStore.getSiteImages) return;
        const siteImgs = window.SHDStore.getSiteImages();
        const mapping = {
            heroBanner: 'heroBannerMainImg',
            collectionSport: 'collectionImgSport',
            collectionFashion: 'collectionImgFashion',
            collectionGold: 'collectionImgGold',
            collectionMint: 'collectionImgMint'
        };
        Object.keys(mapping).forEach(function (key) {
            const el = document.getElementById(mapping[key]);
            if (el && siteImgs[key] && siteImgs[key].url) {
                el.src = siteImgs[key].url;
            }
        });
    }

    const COLOR_FILTERS = [
        { key: '', label: 'Tất cả', hex: '' },
        { key: 'Gold', label: 'Vàng Gold', hex: '#D4AF37' },
        { key: 'Mint', label: 'Xanh Mint', hex: '#34D399' },
        { key: 'Purple', label: 'Tím Pastel', hex: '#A855F7' },
        { key: 'Silver', label: 'Bạc Ánh Kim', hex: '#94A3B8' },
        { key: 'Blue', label: 'Xanh Dương', hex: '#2563EB' },
        { key: 'Green', label: 'Xanh Lá', hex: '#10B981' },
        { key: 'White', label: 'Trắng', hex: '#FFFFFF' },
        { key: 'Black', label: 'Đen', hex: '#1E293B' }
    ];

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

    function renderCouponTickets() {
        const container = document.getElementById('egaCouponList');
        if (!container) return;

        const coupons = window.SHDStore.EGA_COUPONS || [];
        container.innerHTML = coupons.map(function (cp) {
            return `
                <div class="ega-coupon-ticket">
                    <div class="ega-coupon-left">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom:4px;"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
                        <strong>SHD VOUCHER</strong>
                    </div>
                    <div class="ega-coupon-right">
                        <div>
                            <h4>${escapeHtml(cp.title)}</h4>
                            <p>${escapeHtml(cp.desc)}</p>
                        </div>
                        <div class="ega-coupon-bottom">
                            <span class="ega-coupon-code">${escapeHtml(cp.code)}</span>
                            <button type="button" class="ega-copy-btn" data-code="${escapeHtml(cp.code)}" onclick="SHDClientApp.copyCoupon('${escapeHtml(cp.code)}', this)">
                                Sao chép mã
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function copyCoupon(code, btnEl) {
        state.appliedCouponCode = code;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(code).catch(function () {});
        }
        document.querySelectorAll('.ega-copy-btn').forEach(function (b) {
            b.classList.remove('copied');
            b.textContent = 'Sao chép mã';
        });
        if (btnEl) {
            btnEl.classList.add('copied');
            btnEl.textContent = 'Đã lưu mã ✓';
        }
    }

    function buildEgaProductCardHtml(p, isFlashCard) {
        const availSizes = p.sizes.filter(function (s) { return s.available; }).map(function (s) { return s.size; });
        const sizeBadgesHtml = availSizes.length > 0
            ? availSizes.map(function (sz) {
                return `<span class="ega-size-chip">${sz}</span>`;
            }).join('')
            : `<span style="color:var(--shd-accent); font-size:0.78rem; font-weight:700;">Tạm hết size</span>`;

        const discountPercent = p.originalPrice > p.price
            ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
            : 0;

        const swatchDotsHtml = (p.swatches || []).map(function (hex) {
            return `<span class="ega-swatch-dot" style="background:${hex};"></span>`;
        }).join('');

        const flashBarHtml = isFlashCard ? `
            <div class="ega-fire-progress">
                <div class="ega-fire-fill" style="width:${p.soldProgress || 82}%;"></div>
                <div class="ega-fire-text">🔥 Đang bán chạy • Đã bán ${p.soldProgress || 82}%</div>
            </div>
        ` : '';

        const photoCount = Array.isArray(p.gallery) ? p.gallery.length : 1;
        const mktMetaMap = {
            new: { text: 'NEW · Mới về', cls: 'mkt-new' },
            bestseller: { text: 'HOT · Bán chạy', cls: 'mkt-bestseller' },
            sale: { text: 'SALE · Ưu đãi', cls: 'mkt-sale' }
        };
        const mktInfo = p.marketingTag && mktMetaMap[p.marketingTag] ? mktMetaMap[p.marketingTag] : null;

        return `
            <div class="product-card">
                <div class="product-thumb-wrap">
                    ${discountPercent > 0 ? `<span class="discount-tag">-${discountPercent}%</span>` : ''}
                    <span class="new-tag">${escapeHtml(p.style)}${photoCount > 1 ? ` · ${photoCount} ảnh` : ''}</span>
                    ${mktInfo ? `<span class="mkt-pill ${mktInfo.cls}">${escapeHtml(mktInfo.text)}</span>` : ''}
                    <a href="javascript:void(0)" onclick="SHDClientApp.openProductModal(${p.id})">
                        <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy">
                    </a>
                    <div class="ega-card-hover-bar">
                        <button type="button" class="ega-hover-btn" onclick="SHDClientApp.openProductModal(${p.id})">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            <span>Chọn size</span>
                        </button>
                        <button type="button" class="ega-hover-btn btn-quick-cart" onclick="SHDClientApp.quickAddFirstAvailable(${p.id})" title="Thêm nhanh vào giỏ">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
                        </button>
                    </div>
                </div>
                <div class="product-body">
                    <div class="ega-swatch-row">
                        <div class="ega-swatches">${swatchDotsHtml}</div>
                        <span class="ega-rating">★ ${p.rating} (${p.reviews})</span>
                    </div>
                    <a href="javascript:void(0)" class="product-title" onclick="SHDClientApp.openProductModal(${p.id})">${escapeHtml(p.title)}</a>
                    <span class="product-cat">${escapeHtml(p.colorSummary)}</span>
                    <div class="ega-size-chips">${sizeBadgesHtml}</div>
                    <div class="product-price-row">
                        <span class="price-current">${window.SHDStore.formatVnd(p.price)}</span>
                        <span class="price-old">${window.SHDStore.formatVnd(p.originalPrice)}</span>
                    </div>
                    ${flashBarHtml}
                </div>
            </div>
        `;
    }

    function renderFlashSaleSection() {
        const grid = document.getElementById('egaFlashSaleGrid');
        if (!grid) return;

        const rawProducts = window.SHDStore.getProducts();
        const flashList = rawProducts
            .map(window.SHDStore.toClientViewProduct)
            .filter(function (p) { return p.displayStatus === 'active' && p.isFlashSale; })
            .slice(0, 4);

        grid.innerHTML = flashList.map(function (p) {
            return buildEgaProductCardHtml(p, true);
        }).join('');
    }

    function renderDynamicStyleFilters() {
        const attrs = window.SHDStore.getAttributes();
        const styles = attrs.styles || ['Thể thao', 'Thời trang'];

        // 1. Cập nhật menu thả xuống "Sản phẩm" trên Header
        const navDropdown = document.getElementById('clientProductsDropdown');
        if (navDropdown) {
            navDropdown.innerHTML = `<a href="#catalogSection" data-style-filter="all" onclick="SHDClientApp.setStyleFilter('all')">Tất cả sản phẩm</a>` +
                styles.map(function (st) {
                    return `<a href="#catalogSection" data-style-filter="${escapeHtml(st)}" onclick="SHDClientApp.setStyleFilter('${escapeHtml(st)}')">Sneaker ${escapeHtml(st)}</a>`;
                }).join('');
        }

        // 2. Cập nhật bộ lọc Phong cách ở cột trái
        const group = document.getElementById('filterStyleGroup');
        if (group) {
            group.innerHTML = `
                <label style="cursor:pointer; display:flex; align-items:center; gap:8px;">
                    <input type="radio" name="styleFilter" value="" ${state.style === '' ? 'checked' : ''} onchange="SHDClientApp.setStyleFilter('')"> Tất cả phong cách
                </label>
            ` + styles.map(function (st) {
                return `
                    <label style="cursor:pointer; display:flex; align-items:center; gap:8px;">
                        <input type="radio" name="styleFilter" value="${escapeHtml(st)}" ${state.style === st ? 'checked' : ''} onchange="SHDClientApp.setStyleFilter('${escapeHtml(st)}')"> Sneaker ${escapeHtml(st)}
                    </label>
                `;
            }).join('');
        }
    }

    function renderSizeFilterPills() {
        const container = document.getElementById('filterSizeGrid');
        const sizes = window.SHDStore.getSizes();
        const heroSizeEl = document.getElementById('heroSizeRange');
        if (heroSizeEl && sizes.length > 0) {
            heroSizeEl.textContent = 'Size ' + sizes[0] + '–' + sizes[sizes.length - 1];
        }
        if (!container) return;
        container.innerHTML = sizes.map(function (sz) {
            const activeClass = state.size === sz ? 'active' : '';
            return `<button type="button" class="size-pill ${activeClass}" onclick="SHDClientApp.toggleSizeFilter(${sz})">Size ${sz}</button>`;
        }).join('');
    }

    function renderColorFilterChips() {
        const container = document.getElementById('filterColorChips');
        if (!container) return;

        // Tự động thu thập các màu hiện có từ những sản phẩm đang bán + bảng màu động từ Admin
        const colorMap = window.SHDStore.getColorMap();
        const activeProducts = window.SHDStore.getProducts()
            .map(window.SHDStore.toClientViewProduct)
            .filter(function (p) { return p.displayStatus === 'active'; });

        const presentKeys = [];
        activeProducts.forEach(function (p) {
            if (p.bodyColorKey && presentKeys.indexOf(p.bodyColorKey) === -1) {
                presentKeys.push(p.bodyColorKey);
            }
        });

        const dynamicColors = [{ key: '', label: 'Tất cả', hex: '' }].concat(presentKeys.map(function (k) {
            const info = colorMap[k] || { labelVi: k, hex: '#2E3092' };
            return { key: k, label: info.labelVi || k, hex: info.hex || '#2E3092' };
        }));

        container.innerHTML = dynamicColors.map(function (c) {
            const isActive = state.color === c.key ? 'active' : '';
            const dot = c.hex
                ? `<span style="width:12px; height:12px; border-radius:50%; background:${escapeHtml(c.hex)}; border:1px solid #94A3B8; display:inline-block;"></span>`
                : '';
            return `
                <button type="button" class="color-chip-btn ${isActive}" onclick="SHDClientApp.setColorFilter('${escapeHtml(c.key)}')">
                    ${dot}
                    <span>${escapeHtml(c.label)}</span>
                </button>
            `;
        }).join('');
    }

    function getFilteredClientProducts() {
        const rawProducts = window.SHDStore.getProducts();
        const clientProducts = rawProducts
            .map(window.SHDStore.toClientViewProduct)
            .filter(function (p) { return p.displayStatus === 'active'; });

        const filtered = clientProducts.filter(function (p) {
            if (state.style && p.style !== state.style) return false;
            if (state.color && p.bodyColorKey !== state.color) return false;
            if (state.tag && p.marketingTag !== state.tag) return false;
            if (state.priceRange === 'under650' && p.price >= 650000) return false;
            if (state.priceRange === '650to750' && (p.price < 650000 || p.price > 750000)) return false;
            if (state.priceRange === 'over750' && p.price <= 750000) return false;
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
        const activeTotal = window.SHDStore.getProducts()
            .map(window.SHDStore.toClientViewProduct)
            .filter(function (p) { return p.displayStatus === 'active'; }).length;

        const heroCountEl = document.getElementById('heroActiveCount');
        if (heroCountEl) {
            heroCountEl.textContent = activeTotal + ' Mẫu';
        }

        if (summary) {
            summary.textContent = 'Đang hiển thị ' + list.length + ' mẫu giày Sneaker chính hãng SHD';
        }

        if (list.length === 0) {
            grid.innerHTML = `
                <div class="card-box" style="grid-column: 1 / -1; text-align:center; padding:48px 20px;">
                    <h3 style="color:var(--shd-primary); margin-bottom:8px;">Không tìm thấy mẫu giày phù hợp với bộ lọc</h3>
                    <p style="color:var(--shd-muted); margin-bottom:18px;">Bạn hãy thử chọn cỡ chân khác hoặc xem lại toàn bộ bộ sưu tập SHD nhé.</p>
                    <button type="button" class="btn btn-accent" onclick="SHDClientApp.resetFilters()">Xem tất cả mẫu giày</button>
                </div>
            `;
            return;
        }

        const displayed = list.slice(0, state.visibleLimit);
        grid.innerHTML = displayed.map(function (p) {
            return buildEgaProductCardHtml(p, false);
        }).join('');

        const loadMoreWrap = document.getElementById('clientLoadMoreWrap');
        if (loadMoreWrap) {
            const remaining = list.length - displayed.length;
            if (remaining > 0) {
                loadMoreWrap.innerHTML = `
                    <button type="button" class="btn btn-outline" onclick="SHDClientApp.loadMoreProducts()">
                        Xem thêm ${remaining} mẫu giày nữa
                    </button>
                `;
            } else {
                loadMoreWrap.innerHTML = '';
            }
        }
    }

    function loadMoreProducts() {
        state.visibleLimit += 12;
        renderProductGrid();
    }

    function openProductModal(productId) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === productId; });
        if (!found) return;

        const p = window.SHDStore.toClientViewProduct(found);
        if (p.displayStatus !== 'active') {
            alert('Mẫu giày này hiện tạm ngừng hiển thị trên cửa hàng.');
            return;
        }

        const firstAvail = p.sizes.find(function (s) { return s.available; });
        state.selectedProductId = p.id;
        state.selectedSize = firstAvail ? firstAvail.size : null;
        state.selectedGallery = Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image];
        state.selectedPhotoIndex = 0;

        const modalBody = document.getElementById('clientProductModalBody');
        if (!modalBody) return;

        const mktLabels = { new: 'NEW · Mới về', bestseller: 'HOT · Bán chạy', sale: 'SALE · Ưu đãi' };
        const mktBadgeHtml = p.marketingTag && mktLabels[p.marketingTag]
            ? `<span class="badge ${p.marketingTag === 'sale' ? 'badge-danger' : (p.marketingTag === 'bestseller' ? 'badge-warning' : 'badge-primary')}">${escapeHtml(mktLabels[p.marketingTag])}</span>`
            : '';

        const discountPct = p.originalPrice > p.price
            ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
            : 0;

        const sizeButtonsHtml = p.sizes.map(function (s) {
            const isSelected = state.selectedSize === s.size;
            const soldOutCls = !s.available ? 'is-soldout' : '';
            return `
                <button type="button"
                        class="variant-btn ${isSelected ? 'active' : ''} ${soldOutCls}"
                        data-modal-size="${s.size}"
                        aria-disabled="${!s.available ? 'true' : 'false'}"
                        ${!s.available ? 'disabled' : ''}
                        onclick="SHDClientApp.selectModalSize(${s.size})">
                    <span class="size-num-label">Size ${s.size}</span>
                    ${!s.available ? '<span class="size-soldout-tag">Hết size</span>' : ''}
                </button>
            `;
        }).join('');

        const thumbsHtml = state.selectedGallery.map(function (imgUrl, idx) {
            return `
                <div class="detail-thumb-item ${idx === 0 ? 'active' : ''}" data-thumb-idx="${idx}" onclick="SHDClientApp.selectModalPhoto(${idx})">
                    <img src="${imgUrl}" alt="Ảnh góc ${idx + 1}">
                </div>
            `;
        }).join('');

        modalBody.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; border-bottom:1px solid var(--shd-border); padding-bottom:12px;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="badge badge-primary">Sneaker ${escapeHtml(p.style)}</span>
                    ${mktBadgeHtml}
                    <span class="badge badge-info">${state.selectedGallery.length} hình ảnh chi tiết</span>
                    <span class="ega-rating">★ ${p.rating} (${p.reviews} đánh giá)</span>
                </div>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDClientApp.closeAllModals()">Đóng ✕</button>
            </div>
            <div class="product-detail-grid">
                <div>
                    <div class="detail-gallery-main">
                        <img src="${state.selectedGallery[0]}" id="modalMainGalleryImg" alt="${escapeHtml(p.title)}">
                        ${state.selectedGallery.length > 1 ? `
                            <button type="button" class="detail-gallery-nav prev" onclick="SHDClientApp.stepModalPhoto(-1)" title="Ảnh trước">‹</button>
                            <button type="button" class="detail-gallery-nav next" onclick="SHDClientApp.stepModalPhoto(1)" title="Ảnh tiếp theo">›</button>
                        ` : ''}
                    </div>
                    <div class="detail-thumbs-strip" id="modalThumbsStrip">
                        ${thumbsHtml}
                    </div>
                </div>
                <div>
                    <h2 style="font-size:1.55rem; color:var(--shd-text); margin-bottom:6px;">${escapeHtml(p.title)}</h2>
                    <p style="font-size:0.9rem; color:var(--shd-primary); font-weight:700; margin-bottom:14px;">${escapeHtml(p.colorSummary)}</p>

                    <div style="display:flex; align-items:baseline; gap:12px; margin-bottom:18px; background:var(--shd-surface); padding:14px 18px; border-radius:14px; flex-wrap:wrap;">
                        <span style="font-size:1.65rem; font-weight:800; color:var(--shd-accent); font-family:'Roboto',sans-serif;">${window.SHDStore.formatVnd(p.price)}</span>
                        ${p.originalPrice > p.price ? `<span style="text-decoration:line-through; color:#94A3B8; font-size:0.95rem;">${window.SHDStore.formatVnd(p.originalPrice)}</span>` : ''}
                        ${discountPct > 0 ? `<span class="badge badge-danger">-${discountPct}%</span>` : ''}
                        <span class="badge badge-info" style="margin-left:auto;">Miễn phí vận chuyển</span>
                    </div>

                    <div style="font-size:0.88rem; color:var(--shd-muted); margin-bottom:16px; line-height:1.7; background:#F8FAFC; padding:12px 14px; border-radius:12px; border:1px solid var(--shd-border);">
                        <div><strong>• Bề mặt:</strong> ${escapeHtml(p.surfaceDesc)}.</div>
                        <div><strong>• Đế giày:</strong> ${escapeHtml(p.soleDesc)}.</div>
                    </div>

                    <div class="variant-selector-block">
                        <div class="variant-label">
                            <span>Chọn cỡ giày (Size 36 – 44):</span>
                            <a href="javascript:void(0)" onclick="SHDClientApp.openSizeGuideModal()" style="color:var(--shd-secondary); text-decoration:underline;">Hướng dẫn đo chân</a>
                        </div>
                        <div class="variant-options" id="modalSizeButtonsWrap">
                            ${sizeButtonsHtml}
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:22px;">
                        <button type="button" class="btn btn-outline" onclick="SHDClientApp.addSelectedToCart(false)" ${!state.selectedSize ? 'disabled' : ''}>
                            ${state.selectedSize ? 'Thêm vào giỏ' : 'Tạm hết hàng'}
                        </button>
                        <button type="button" class="btn btn-accent" onclick="SHDClientApp.addSelectedToCart(true)" ${!state.selectedSize ? 'disabled' : ''}>
                            ${state.selectedSize ? 'Mua ngay đôi này' : 'Hết size'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        openOverlayWith('clientProductModal');
    }

    function selectModalPhoto(idx) {
        if (!state.selectedGallery || state.selectedGallery.length === 0) return;
        const count = state.selectedGallery.length;
        state.selectedPhotoIndex = ((idx % count) + count) % count;

        const mainImg = document.getElementById('modalMainGalleryImg');
        if (mainImg) {
            mainImg.src = state.selectedGallery[state.selectedPhotoIndex];
        }

        document.querySelectorAll('#modalThumbsStrip .detail-thumb-item').forEach(function (el) {
            const elIdx = Number(el.getAttribute('data-thumb-idx'));
            el.classList.toggle('active', elIdx === state.selectedPhotoIndex);
        });
    }

    function stepModalPhoto(delta) {
        selectModalPhoto(state.selectedPhotoIndex + delta);
    }

    function selectModalSize(sizeNum) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === state.selectedProductId; });
        if (found && window.SHDStore.getSizeStockBreakdown) {
            const info = window.SHDStore.getSizeStockBreakdown(found, sizeNum);
            if (info.available <= 0) return;
        }
        state.selectedSize = sizeNum;
        document.querySelectorAll('#modalSizeButtonsWrap [data-modal-size]').forEach(function (btn) {
            const sz = Number(btn.getAttribute('data-modal-size'));
            btn.classList.toggle('active', sz === sizeNum);
        });
    }

    function addSelectedToCart(openCheckoutDirectly) {
        if (!state.selectedProductId || !state.selectedSize) return;
        if (!addItemToCart(state.selectedProductId, state.selectedSize)) return;
        openCartDrawer(Boolean(openCheckoutDirectly));
    }

    function quickAddFirstAvailable(productId) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === productId; });
        if (!found) return;
        const p = window.SHDStore.toClientViewProduct(found);
        if (p.displayStatus !== 'active') return;
        const firstAvail = p.sizes.find(function (s) { return s.available; });
        if (!firstAvail) {
            alert('Mẫu giày này hiện đang tạm hết size.');
            return;
        }
        if (!addItemToCart(productId, firstAvail.size)) return;
        openCartDrawer(false);
    }

    function addItemToCart(productId, sizeNum) {
        const rawProducts = window.SHDStore.getProducts();
        const found = rawProducts.find(function (item) { return item.id === productId; });
        if (!found) return false;

        const p = window.SHDStore.toClientViewProduct(found);
        if (p.displayStatus !== 'active') {
            alert('Mẫu giày này hiện không còn mở bán.');
            return false;
        }

        const stockInfo = window.SHDStore.getSizeStockBreakdown
            ? window.SHDStore.getSizeStockBreakdown(found, sizeNum)
            : { available: 99 };

        if (stockInfo.available <= 0) {
            alert('Size ' + sizeNum + ' hiện đã hết hàng.');
            return false;
        }

        const cart = window.SHDStore.getCart();
        const existing = cart.find(function (c) { return c.productId === productId && c.size === sizeNum; });
        const nextQty = (existing ? Number(existing.quantity || 1) : 0) + 1;

        if (!window.SHDStore.IS_PHP_MODE && nextQty > stockInfo.available) {
            alert('Size ' + sizeNum + ' hiện chỉ còn tối đa ' + stockInfo.available + ' đôi sẵn sàng giao.');
            return false;
        }

        if (existing) {
            existing.quantity = nextQty;
            existing.price = p.price;
            existing.image = p.image;
            existing.clientName = p.title;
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
        return true;
    }

    function updateCartItemQty(index, delta) {
        const cart = window.SHDStore.getCart();
        const item = cart[index];
        if (!item) return;

        const nextQty = Number(item.quantity || 1) + Number(delta);
        if (nextQty <= 0) {
            cart.splice(index, 1);
        } else {
            if (!window.SHDStore.IS_PHP_MODE && window.SHDStore.getSizeStockBreakdown) {
                const prod = window.SHDStore.getProducts().find(function (p) { return p.id === item.productId; });
                if (prod) {
                    const info = window.SHDStore.getSizeStockBreakdown(prod, item.size);
                    if (nextQty > info.available) {
                        alert('Size ' + item.size + ' hiện chỉ còn tối đa ' + info.available + ' đôi khả dụng.');
                        return;
                    }
                }
            }
            item.quantity = nextQty;
        }
        window.SHDStore.saveCart(cart);
        updateCartBadge();
        openCartDrawer(false);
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
        const freeshipEl = document.getElementById('drawerFreeshipBar');
        const bodyEl = document.getElementById('drawerCartBody');
        const footerEl = document.getElementById('drawerCartFooter');
        if (!bodyEl || !footerEl) return;

        const totalQty = cart.reduce(function (s, i) { return s + i.quantity; }, 0);
        const subtotal = cart.reduce(function (s, i) { return s + i.price * i.quantity; }, 0);
        if (titleEl) titleEl.textContent = 'Giỏ hàng SHD (' + totalQty + ' đôi)';

        // Thanh tiến trình Freeship chuẩn EGA Sneaker
        if (freeshipEl) {
            const percent = Math.min(100, Math.round((subtotal / FREE_SHIP_LIMIT) * 100));
            const msg = subtotal >= FREE_SHIP_LIMIT
                ? '🎉 Chúc mừng! Đơn hàng của bạn đã được <strong>Miễn phí vận chuyển</strong>'
                : 'Mua thêm <strong>' + window.SHDStore.formatVnd(FREE_SHIP_LIMIT - subtotal) + '</strong> để được <strong>Miễn phí vận chuyển</strong>';
            freeshipEl.innerHTML = `
                <div>${msg}</div>
                <div class="ega-freeship-track"><div class="ega-freeship-fill" style="width:${percent}%;"></div></div>
            `;
        }

        if (cart.length === 0) {
            bodyEl.innerHTML = `<p style="text-align:center; color:var(--shd-muted); padding:40px 0;">Giỏ hàng của bạn đang trống. Hãy chọn đôi Sneaker yêu thích nhé!</p>`;
            footerEl.innerHTML = `<button type="button" class="btn btn-primary btn-block" onclick="SHDClientApp.closeAllModals()">Tiếp tục chọn giày</button>`;
            openOverlayWith('shdCartDrawer');
            return;
        }

        let discountAmount = 0;
        if (state.appliedCouponCode === 'SHD50K' && subtotal >= 600000) discountAmount = 50000;
        if (state.appliedCouponCode === 'SHDVIP100' && subtotal >= 1200000) discountAmount = 100000;
        if (state.appliedCouponCode === 'SHDSPORT10' && subtotal >= 800000) discountAmount = Math.min(150000, Math.round(subtotal * 0.1));

        const finalTotal = Math.max(0, subtotal - discountAmount);

        const itemsHtml = cart.map(function (item, idx) {
            return `
                <div style="display:flex; gap:12px; padding-bottom:14px; margin-bottom:14px; border-bottom:1px solid var(--shd-border); align-items:center;">
                    <img src="${item.image}" alt="${escapeHtml(item.clientName)}" style="width:68px; height:68px; object-fit:cover; border-radius:12px; border:1px solid var(--shd-border);">
                    <div style="flex:1;">
                        <strong style="font-size:0.9rem; display:block;">${escapeHtml(item.clientName)}</strong>
                        <span style="font-size:0.78rem; color:var(--shd-muted);">Cỡ: <strong>Size ${item.size}</strong></span>
                        <div class="cart-qty-stepper">
                            <button type="button" class="cart-qty-btn" onclick="SHDClientApp.updateCartItemQty(${idx}, -1)">−</button>
                            <strong style="font-size:0.84rem; min-width:18px; text-align:center;">${item.quantity}</strong>
                            <button type="button" class="cart-qty-btn" onclick="SHDClientApp.updateCartItemQty(${idx}, 1)">+</button>
                        </div>
                        <div style="font-weight:800; color:var(--shd-accent); font-size:0.92rem; margin-top:4px;">${window.SHDStore.formatVnd(item.price * item.quantity)}</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline" style="padding:5px 10px; color:var(--shd-accent);" onclick="SHDClientApp.removeCartItem(${idx})">Xóa</button>
                </div>
            `;
        }).join('');

        const checkoutFormHtml = showCheckoutForm ? `
            <div style="margin-top:14px; padding-top:14px; border-top:2px solid var(--shd-border);">
                <h4 style="color:var(--shd-primary); margin-bottom:10px;">Thông tin giao hàng</h4>
                <div class="form-group">
                    <input type="text" id="orderCustomerName" class="form-control" placeholder="Họ và tên người nhận (*)" required>
                </div>
                <div class="form-group">
                    <input type="text" id="orderCustomerPhone" class="form-control" placeholder="Số điện thoại liên hệ (*)" required>
                </div>
                <div class="form-group">
                    <input type="text" id="orderShippingAddress" class="form-control" placeholder="Địa chỉ nhận giày chi tiết (*)" required>
                </div>
                <div class="form-group">
                    <select id="orderPaymentMethod" class="form-control">
                        <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                        <option value="Chuyển khoản">Chuyển khoản ngân hàng</option>
                    </select>
                </div>
                <button type="button" class="btn btn-accent btn-block" onclick="SHDClientApp.submitOrder()">Đặt hàng ngay</button>
            </div>
        ` : '';

        bodyEl.innerHTML = itemsHtml + checkoutFormHtml;
        footerEl.innerHTML = `
            ${discountAmount > 0 ? `<div style="display:flex; justify-content:space-between; font-size:0.84rem; color:var(--shd-success); margin-bottom:6px;"><span>Ưu đãi mã (${escapeHtml(state.appliedCouponCode)}):</span><strong>-${window.SHDStore.formatVnd(discountAmount)}</strong></div>` : ''}
            <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-weight:800; font-size:1.1rem;">
                <span>Tổng thanh toán:</span>
                <span style="color:var(--shd-accent);">${window.SHDStore.formatVnd(finalTotal)}</span>
            </div>
            ${!showCheckoutForm ? `<button type="button" class="btn btn-accent btn-block" onclick="SHDClientApp.openCartDrawer(true)">Tiến hành thanh toán</button>` : ''}
        `;

        openOverlayWith('shdCartDrawer');
    }

    function applyDrawerCoupon() {
        const inp = document.getElementById('drawerCouponInput');
        if (inp) {
            state.appliedCouponCode = inp.value.trim().toUpperCase();
            openCartDrawer(false);
        }
    }

    function removeCartItem(index) {
        const cart = window.SHDStore.getCart();
        cart.splice(index, 1);
        window.SHDStore.saveCart(cart);
        updateCartBadge();
        openCartDrawer(false);
    }

    async function submitOrder() {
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

        // Chế độ Hosting PHP + MySQL: Gửi đơn hàng lên máy chủ để xác thực giá, trừ tồn kho thật và lưu SQL
        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const res = await window.SHDStore.callApi('place_order', {
                    jsonBody: {
                        customerName: name,
                        customerPhone: phone,
                        shippingAddress: addr,
                        couponCode: state.appliedCouponCode || '',
                        items: cart.map(function (i) {
                            return { productId: i.productId, size: i.size, quantity: i.quantity };
                        })
                    }
                });

                // Nạp lại danh sách sản phẩm mới nhất từ MySQL sau khi trừ tồn kho
                const fresh = await window.SHDStore.callApi('bootstrap_client');
                if (fresh.products) window.SHDStore.saveProducts(fresh.products);

                window.SHDStore.saveCart([]);
                updateCartBadge();
                renderProductGrid();
                renderFlashSaleSection();
                closeAllModals();

                const trackInput = document.getElementById('trackingInput');
                if (trackInput && res.order) trackInput.value = res.order.orderCode;
                openOrderTrackingModal();
                searchOrder();
            } catch (err) {
                alert(err.message || 'Không thể tạo đơn hàng lúc này. Vui lòng thử lại.');
            }
            return;
        }

        const products = window.SHDStore.getProducts();
        for (let idx = 0; idx < cart.length; idx++) {
            const item = cart[idx];
            const p = products.find(function (prod) { return prod.id === item.productId; });
            if (!p || p.displayStatus !== 'active') {
                alert('Mẫu ' + (item.clientName || item.name) + ' hiện tạm ngừng mở bán.');
                return;
            }
            if (window.SHDStore.getSizeStockBreakdown) {
                const info = window.SHDStore.getSizeStockBreakdown(p, item.size);
                if (info.available < Number(item.quantity)) {
                    alert('Mẫu ' + (item.clientName || p.clientName) + ' (Size ' + item.size + ') hiện chỉ còn ' + info.available + ' đôi khả dụng.');
                    return;
                }
            }
        }

        const payEl = document.getElementById('orderPaymentMethod');
        const paymentMethod = payEl ? payEl.value : 'COD';

        const orders = window.SHDStore.getOrders();
        const newCode = 'SHD-' + Math.floor(100000 + Math.random() * 900000);
        const subtotal = cart.reduce(function (s, i) { return s + Number(i.price || 0) * Number(i.quantity || 1); }, 0);
        const nowStr = new Date().toLocaleString('vi-VN');

        // Tự động cộng số lượng đúng size vào mục "Đang giữ chỗ" (chưa trừ tồn vật lý cho đến khi Admin chuyển sang Đang giao vận chuyển)
        cart.forEach(function (item) {
            const p = products.find(function (prod) { return prod.id === item.productId; });
            if (p && p.reservedSizes) {
                const sz = Number(item.size);
                const qty = Number(item.quantity || 1);
                p.reservedSizes[sz] = Number(p.reservedSizes[sz] || 0) + qty;
                if (window.SHDStore.appendStockLog) {
                    window.SHDStore.appendStockLog({
                        productId: p.id,
                        productName: p.name,
                        size: sz,
                        delta: 0,
                        reservedDelta: qty,
                        beforePhysical: Number(p.sizes[sz] || 0),
                        afterPhysical: Number(p.sizes[sz] || 0),
                        reason: 'Đơn hàng mới (giữ chỗ)',
                        note: 'Khách đặt đơn ' + newCode + ' từ trang cửa hàng',
                        actor: 'Khách hàng'
                    });
                }
            }
        });
        window.SHDStore.saveProducts(products);

        orders.unshift({
            id: Date.now(),
            orderCode: newCode,
            customerName: name,
            customerPhone: phone,
            shippingAddress: addr,
            paymentMethod: paymentMethod,
            paymentStatus: 'unpaid',
            carrier: '',
            trackingCode: '',
            status: 'pending',
            stockPhase: 'reserved',
            createdAt: nowStr,
            totalAmount: subtotal,
            items: cart.map(function (c) {
                const prod = products.find(function (pr) { return pr.id === c.productId; });
                return Object.assign({}, c, {
                    name: prod ? prod.name : (c.name || c.clientName),
                    clientName: c.clientName || (prod ? prod.clientName : c.name)
                });
            })
        });

        window.SHDStore.saveOrders(orders);
        window.SHDStore.saveCart([]);
        updateCartBadge();
        renderProductGrid();
        renderFlashSaleSection();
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

    async function searchOrder() {
        const input = document.getElementById('trackingInput');
        const box = document.getElementById('trackingResultBox');
        if (!input || !box) return;

        const rawQ = input.value.trim();
        const q = rawQ.toLowerCase();
        if (!q) {
            box.innerHTML = `<p style="color:var(--shd-muted);">Vui lòng nhập mã đơn hàng hoặc số điện thoại để tra cứu.</p>`;
            return;
        }

        let found = null;
        if (window.SHDStore.IS_PHP_MODE) {
            box.innerHTML = `<p style="color:var(--shd-muted);">Đang tra cứu đơn hàng từ máy chủ...</p>`;
            try {
                const res = await window.SHDStore.callApi('track_order', {
                    query: 'q=' + encodeURIComponent(rawQ)
                });
                found = res.order || null;
            } catch (err) {
                box.innerHTML = `<p style="color:var(--shd-accent); font-weight:600;">${escapeHtml(err.message)}</p>`;
                return;
            }
        } else {
            const orders = window.SHDStore.getOrders();
            found = orders.find(function (o) {
                return o.orderCode.toLowerCase() === q || o.customerPhone.toLowerCase() === q;
            });
        }

        if (!found) {
            box.innerHTML = `<p style="color:var(--shd-accent); font-weight:600;">Không tìm thấy đơn hàng với thông tin "${escapeHtml(input.value)}".</p>`;
            return;
        }

        const statusLabels = {
            pending: 'Chờ xác nhận',
            confirmed: 'Đã xác nhận & Đóng gói',
            shipping: 'Đang giao vận chuyển',
            completed: 'Giao thành công',
            cancelled: 'Đã hủy',
            returned: 'Hoàn trả'
        };
        const statusText = statusLabels[found.status] || 'Đang xử lý giao hàng';
        const shippingInfoHtml = (found.carrier || found.trackingCode)
            ? `<p style="font-size:0.86rem; margin-bottom:8px; color:var(--shd-primary);">Vận chuyển: <strong>${escapeHtml(found.carrier || 'Đang cập nhật')}</strong>${found.trackingCode ? (' · Mã vận đơn: <strong>' + escapeHtml(found.trackingCode) + '</strong>') : ''}</p>`
            : '';

        box.innerHTML = `
            <div style="background:var(--shd-surface); padding:18px; border-radius:14px; border:1px solid var(--shd-border);">
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <strong>Mã đơn: ${escapeHtml(found.orderCode)}</strong>
                    <span class="badge ${found.status === 'completed' ? 'badge-success' : (found.status === 'cancelled' || found.status === 'returned' ? 'badge-danger' : 'badge-primary')}">${escapeHtml(statusText)}</span>
                </div>
                <p style="font-size:0.88rem;">Người nhận: <strong>${escapeHtml(found.customerName)}</strong> (${escapeHtml(found.customerPhone)})</p>
                <p style="font-size:0.88rem; margin-bottom:8px;">Địa chỉ: ${escapeHtml(found.shippingAddress)}</p>
                ${shippingInfoHtml}
                <div style="border-top:1px solid var(--shd-border); padding-top:10px; font-weight:800; color:var(--shd-accent);">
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
        state.visibleLimit = 12;
        renderDynamicStyleFilters();
        renderProductGrid();
    }

    function setColorFilter(colorKey) {
        state.color = (state.color === colorKey) ? '' : colorKey;
        state.visibleLimit = 12;
        renderColorFilterChips();
        renderProductGrid();
    }

    function setTagFilter(tagVal) {
        state.tag = tagVal || '';
        state.visibleLimit = 12;
        renderProductGrid();
    }

    function setPriceFilter(rangeVal) {
        state.priceRange = rangeVal || '';
        state.visibleLimit = 12;
        renderProductGrid();
    }

    function resetFilters() {
        state.style = '';
        state.size = 0;
        state.color = '';
        state.tag = '';
        state.priceRange = '';
        state.keyword = '';
        state.sort = 'featured';
        state.visibleLimit = 12;

        const searchIn = document.getElementById('clientSearchInput');
        if (searchIn) searchIn.value = '';
        const sortSel = document.getElementById('clientSortSelect');
        if (sortSel) sortSel.value = 'featured';
        const tagSel = document.getElementById('clientTagFilter');
        if (tagSel) tagSel.value = '';
        const priceSel = document.getElementById('clientPriceFilter');
        if (priceSel) priceSel.value = '';

        renderDynamicStyleFilters();
        renderSizeFilterPills();
        renderColorFilterChips();
        renderProductGrid();
    }

    function startFlashCountdown() {
        const hEl = document.getElementById('cdHours');
        const mEl = document.getElementById('cdMinutes');
        const sEl = document.getElementById('cdSeconds');
        if (!hEl || !mEl || !sEl) return;

        let totalSec = 4 * 3600 + 38 * 60 + 45;
        setInterval(function () {
            if (totalSec <= 0) totalSec = 5 * 3600;
            totalSec--;
            const h = Math.floor(totalSec / 3600);
            const m = Math.floor((totalSec % 3600) / 60);
            const s = totalSec % 60;
            hEl.textContent = String(h).padStart(2, '0');
            mEl.textContent = String(m).padStart(2, '0');
            sEl.textContent = String(s).padStart(2, '0');
        }, 1000);
    }

    document.addEventListener('DOMContentLoaded', function () {
        applySiteBannerImages();
        renderCouponTickets();
        renderDynamicStyleFilters();
        renderFlashSaleSection();
        renderSizeFilterPills();
        renderColorFilterChips();
        renderProductGrid();
        updateCartBadge();
        startFlashCountdown();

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

        const sortSel = document.getElementById('clientSortSelect');
        if (sortSel) {
            sortSel.addEventListener('change', function () {
                state.sort = sortSel.value;
                renderProductGrid();
            });
        }

        const searchInput = document.getElementById('clientSearchInput');
        if (searchInput) {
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

        // Đồng bộ thời gian thực khi Admin cập nhật Banner, Thuộc tính động, Giá, Trạng thái hoặc Tồn kho ở tab khác
        window.addEventListener('storage', function (e) {
            if (!e.key || e.key.indexOf('shd_ega_') === 0) {
                applySiteBannerImages();
                renderDynamicStyleFilters();
                renderSizeFilterPills();
                renderColorFilterChips();
                renderFlashSaleSection();
                renderProductGrid();
                updateCartBadge();
            }
        });
    });

    window.SHDClientApp = {
        copyCoupon: copyCoupon,
        openProductModal: openProductModal,
        selectModalPhoto: selectModalPhoto,
        stepModalPhoto: stepModalPhoto,
        selectModalSize: selectModalSize,
        addSelectedToCart: addSelectedToCart,
        quickAddFirstAvailable: quickAddFirstAvailable,
        openCartDrawer: openCartDrawer,
        applyDrawerCoupon: applyDrawerCoupon,
        updateCartItemQty: updateCartItemQty,
        removeCartItem: removeCartItem,
        submitOrder: submitOrder,
        openSizeGuideModal: openSizeGuideModal,
        openOrderTrackingModal: openOrderTrackingModal,
        searchOrder: searchOrder,
        toggleSizeFilter: toggleSizeFilter,
        setStyleFilter: setStyleFilter,
        setColorFilter: setColorFilter,
        setTagFilter: setTagFilter,
        setPriceFilter: setPriceFilter,
        loadMoreProducts: loadMoreProducts,
        resetFilters: resetFilters,
        closeAllModals: closeAllModals
    };
})(window, document);
