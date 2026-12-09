/**
 * Ứng dụng quản trị SHD Admin cho SHD Shoes (assets/js/shd-admin-app.js)
 * Hiển thị chính xác 100% các bảng:
 * 1. GHI CHÚ DANH MỤC (4 chất liệu PUG/PUT/PUS/PVC, 4 mã đế MN/DG/CL/LW, hướng dẫn kiểm hàng)
 * 2. DANH MỤC GIÀY | TỒN KHO (21 mẫu x Size 36–44 = 333 đôi)
 * 3. CẬP NHẬT HÌNH ẢNH WEB (Ảnh tiêu đề Hero Banner, 4 ảnh Bộ sưu tập & Album nhiều ảnh cho từng sản phẩm)
 * 4. ẢNH ĐỐI CHIẾU | 21 SẢN PHẨM
 * 5. MẪU ĐẾ | 4 MÃ
 * 6. Quản lý đơn đặt hàng & In hóa đơn
 */

(function (window, document) {
    'use strict';

    const filterState = {
        keyword: '',
        material: '',
        sole: '',
        style: ''
    };

    // Danh sách nhiều ảnh tạm thời đang chỉnh sửa trong cửa sổ Thêm/Sửa sản phẩm
    let modalGalleryDraft = [];

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function closeAdminModal() {
        const ov = document.getElementById('adminGlobalOverlay');
        const md = document.getElementById('adminEditModal');
        if (ov) ov.classList.remove('is-open');
        if (md) md.classList.remove('is-open');
    }

    function openAdminModal() {
        const ov = document.getElementById('adminGlobalOverlay');
        const md = document.getElementById('adminEditModal');
        if (ov) ov.classList.add('is-open');
        if (md) md.classList.add('is-open');
    }

    function switchTab(tabId) {
        document.querySelectorAll('.admin-tab-panel').forEach(function (panel) {
            panel.style.display = (panel.id === tabId) ? 'block' : 'none';
        });
        document.querySelectorAll('#adminSidebarNav [data-admin-tab]').forEach(function (link) {
            link.classList.toggle('active', link.getAttribute('data-admin-tab') === tabId);
        });
    }

    function renderKpiSummary() {
        const products = window.SHDStore.getProducts();
        const totalPairs = products.reduce(function (sum, p) {
            return sum + window.SHDStore.getProductTotalStock(p);
        }, 0);
        const checkedCount = products.filter(function (p) { return p.checked; }).length;

        const container = document.getElementById('adminKpiSummary');
        if (!container) return;

        container.innerHTML = `
            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Số lượng mẫu hiện có</span>
                    <strong>${products.length} sản phẩm</strong>
                </div>
                <div class="kpi-icon kpi-blue">${products.length}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Tổng tồn kho thực tế</span>
                    <strong style="color:var(--eb-accent);">${totalPairs} đôi</strong>
                </div>
                <div class="kpi-icon kpi-red">${totalPairs}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Phân loại Chất liệu &amp; Mã đế</span>
                    <strong>4 chất liệu · 4 mã đế</strong>
                </div>
                <div class="kpi-icon kpi-green">4x4</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Tiến độ kiểm hàng đối chiếu</span>
                    <strong>${checkedCount} / ${products.length} mẫu</strong>
                </div>
                <div class="kpi-icon kpi-amber">OK</div>
            </div>
        `;
    }

    function renderNotesTab() {
        const notesTable = document.getElementById('tableCatalogNotes');
        const matTable = document.getElementById('tableMaterialCodes');
        const soleTable = document.getElementById('tableSoleCodes');
        const rulesTable = document.getElementById('tableInspectionRules');

        if (notesTable) {
            notesTable.innerHTML = `
                <thead>
                    <tr>
                        <th>HẠNG MỤC</th>
                        <th>THÔNG TIN</th>
                    </tr>
                </thead>
                <tbody>
                    ${window.SHDStore.CATALOG_NOTES.map(function (row) {
                        return `<tr><td><strong>${escapeHtml(row.item)}</strong></td><td>${escapeHtml(row.info)}</td></tr>`;
                    }).join('')}
                </tbody>
            `;
        }

        if (matTable) {
            matTable.innerHTML = `
                <thead>
                    <tr>
                        <th>MÃ CHẤT LIỆU</th>
                        <th>TÊN</th>
                        <th>BỀ MẶT</th>
                        <th>MÀU THÂN HIỆN CÓ</th>
                    </tr>
                </thead>
                <tbody>
                    ${window.SHDStore.MATERIAL_CODES.map(function (m) {
                        return `
                            <tr>
                                <td><span class="badge badge-primary">${escapeHtml(m.code)}</span></td>
                                <td><strong>${escapeHtml(m.name)}</strong></td>
                                <td>${escapeHtml(m.surface)}</td>
                                <td>${escapeHtml(m.colors)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            `;
        }

        if (soleTable) {
            soleTable.innerHTML = `
                <thead>
                    <tr>
                        <th>MÃ ĐẾ</th>
                        <th>DÒNG GIÀY</th>
                        <th>ẢNH MẪU</th>
                        <th>ĐẶC ĐIỂM</th>
                    </tr>
                </thead>
                <tbody>
                    ${window.SHDStore.SOLE_CODES.map(function (s) {
                        return `
                            <tr>
                                <td><span class="badge badge-danger">${escapeHtml(s.code)}</span></td>
                                <td>${escapeHtml(s.line)}</td>
                                <td><a href="javascript:void(0)" onclick="SHDAdminApp.switchTab('tabSoleCheck')" style="color:var(--eb-secondary); text-decoration:underline;">${escapeHtml(s.sheetRef)}</a></td>
                                <td>${escapeHtml(s.feature)}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            `;
        }

        if (rulesTable) {
            rulesTable.innerHTML = `
                <thead>
                    <tr>
                        <th>KHI KIỂM HÀNG</th>
                        <th>CÁCH ĐỐI CHIẾU</th>
                        <th>ÁP DỤNG</th>
                        <th>GHI CHÚ</th>
                    </tr>
                </thead>
                <tbody>
                    ${window.SHDStore.INSPECTION_RULES.map(function (r) {
                        return `
                            <tr>
                                <td><strong>${escapeHtml(r.checkItem)}</strong></td>
                                <td>${escapeHtml(r.method)}</td>
                                <td><span class="badge badge-info">${escapeHtml(r.applyTo)}</span></td>
                                <td>${escapeHtml(r.note || '-')}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            `;
        }
    }

    function renderInventoryMatrixTab() {
        const allProducts = window.SHDStore.getProducts();
        const filtered = allProducts.filter(function (p) {
            if (filterState.material && p.material !== filterState.material) return false;
            if (filterState.sole && p.sole !== filterState.sole) return false;
            if (filterState.style && p.style !== filterState.style) return false;
            if (filterState.keyword) {
                const kw = filterState.keyword.toLowerCase();
                if (!p.name.toLowerCase().includes(kw) && !p.bodyColor.toLowerCase().includes(kw)) return false;
            }
            return true;
        });

        const sizeTotals = { 36: 0, 37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 };
        let grandTotal = 0;

        filtered.forEach(function (p) {
            for (let sz = 36; sz <= 44; sz++) {
                const val = Number((p.sizes && p.sizes[sz]) || 0);
                sizeTotals[sz] += val;
                grandTotal += val;
            }
        });

        const strip = document.getElementById('inventorySummaryStrip');
        if (strip) {
            strip.innerHTML = `
                <span>Danh mục / Tồn kho: <strong>Sneaker</strong></span>
                <span>Phong cách: <strong>Thể thao / Thời trang</strong></span>
                <span>Số mẫu đang hiển thị: <strong>${filtered.length} mẫu</strong></span>
                <span>Chất liệu: <strong>4 chất liệu</strong></span>
                <span>Mã đế: <strong>4 mã đế</strong></span>
                <span style="color:var(--eb-accent); font-size:1.05rem;">Tổng cộng: ${grandTotal} đôi</span>
            `;
        }

        const table = document.getElementById('tableInventoryMatrix');
        if (!table) return;

        const rowsHtml = filtered.map(function (p, idx) {
            const rowTotal = window.SHDStore.getProductTotalStock(p);
            const gallery = window.SHDStore.getProductGallery ? window.SHDStore.getProductGallery(p) : [window.SHDStore.renderShoeSvgDataUri(p)];
            const imgUri = gallery[0];
            let sizeCells = '';
            for (let sz = 36; sz <= 44; sz++) {
                const qty = Number((p.sizes && p.sizes[sz]) || 0);
                sizeCells += `<td style="text-align:center; font-weight:${qty > 0 ? '700' : '400'}; color:${qty > 0 ? 'var(--eb-primary)' : '#CBD5E1'};">${qty > 0 ? qty : ''}</td>`;
            }

            return `
                <tr>
                    <td>${idx + 1}</td>
                    <td>${escapeHtml(p.category)}</td>
                    <td>${escapeHtml(p.shoeType)}</td>
                    <td><span class="badge ${p.style === 'Thể thao' ? 'badge-primary' : 'badge-info'}">${escapeHtml(p.style)}</span></td>
                    <td><strong style="color:var(--eb-text);">${escapeHtml(p.name)}</strong></td>
                    <td><span class="badge badge-primary">${escapeHtml(p.material)}</span></td>
                    <td><span class="badge badge-danger">${escapeHtml(p.sole)}</span></td>
                    <td>${escapeHtml(p.bodyColor)}</td>
                    <td>${escapeHtml(p.mainSole)}</td>
                    <td>${escapeHtml(p.subSole || '')}</td>
                    ${sizeCells}
                    <td style="text-align:center; font-weight:800; color:var(--eb-accent); background:#FFF5F5;">${rowTotal}</td>
                    <td>
                        <div style="display:flex; align-items:center; gap:6px;">
                            <img src="${imgUri}" alt="${escapeHtml(p.name)}" style="width:42px; height:36px; object-fit:cover; border-radius:6px; border:1px solid var(--eb-border);">
                            <span class="badge badge-info" title="Số ảnh hiện có">${gallery.length} ảnh</span>
                            <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openEditProductModal(${p.id})">Sửa size &amp; Ảnh</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        let footerSizeCells = '';
        for (let sz = 36; sz <= 44; sz++) {
            footerSizeCells += `<td style="text-align:center; font-weight:800; color:var(--eb-primary); background:#EEF0FA;">${sizeTotals[sz]}</td>`;
        }

        table.innerHTML = `
            <thead>
                <tr>
                    <th>STT</th>
                    <th>DANH MỤC</th>
                    <th>KIỂU GIÀY</th>
                    <th>PHONG CÁCH</th>
                    <th>TÊN SẢN PHẨM</th>
                    <th>CHẤT LIỆU</th>
                    <th>MÃ ĐẾ</th>
                    <th>MÀU THÂN</th>
                    <th>ĐẾ CHÍNH</th>
                    <th>ĐẾ PHỤ</th>
                    <th style="text-align:center;">36</th>
                    <th style="text-align:center;">37</th>
                    <th style="text-align:center;">38</th>
                    <th style="text-align:center;">39</th>
                    <th style="text-align:center;">40</th>
                    <th style="text-align:center;">41</th>
                    <th style="text-align:center;">42</th>
                    <th style="text-align:center;">43</th>
                    <th style="text-align:center;">44</th>
                    <th style="text-align:center;">TỔNG</th>
                    <th>ẢNH &amp; THAO TÁC</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml}
                <tr>
                    <td colspan="10" style="font-weight:800; color:var(--eb-primary); background:#EEF0FA;">TỔNG CỘNG THEO TỪNG SIZE</td>
                    ${footerSizeCells}
                    <td style="text-align:center; font-weight:900; font-size:1.05rem; color:#FFFFFF; background:var(--eb-accent);">${grandTotal}</td>
                    <td style="background:#EEF0FA;"></td>
                </tr>
            </tbody>
        `;
    }

    /**
     * Render Tab Quản lý & Cập nhật Hình ảnh Website (Ảnh tiêu đề Hero + 4 Banner + Album nhiều ảnh từng sản phẩm)
     */
    function renderSiteImagesTab() {
        const bannerTable = document.getElementById('tableSiteBannersManager');
        const prodImgTable = document.getElementById('tableProductMultiImageManager');

        if (bannerTable && window.SHDStore.getSiteImages) {
            const siteImgs = window.SHDStore.getSiteImages();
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
            const products = window.SHDStore.getProducts();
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
                const newUrl = upRes.urls[0];
                const saveRes = await window.SHDStore.callApi('save_site_image', {
                    jsonBody: { imageKey: bannerKey, url: newUrl }
                });
                window.SHDStore.saveSiteImages(saveRes.siteImages);
                renderSiteImagesTab();
                alert('Đã tải ảnh lên máy chủ và cập nhật thành công!');
            } catch (err) {
                alert(err.message || 'Lỗi khi tải ảnh lên hosting.');
            }
            return;
        }

        const reader = new FileReader();
        reader.onload = function (e) {
            const siteImgs = window.SHDStore.getSiteImages();
            if (siteImgs[bannerKey]) {
                siteImgs[bannerKey].url = e.target.result;
                window.SHDStore.saveSiteImages(siteImgs);
                renderSiteImagesTab();
            }
        };
        reader.readAsDataURL(fileInput.files[0]);
    }

    async function saveSiteBannerUrl(bannerKey) {
        const inp = document.getElementById('bannerUrlInput_' + bannerKey);
        if (!inp || !inp.value.trim()) return;
        const cleanUrl = inp.value.trim();

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const saveRes = await window.SHDStore.callApi('save_site_image', {
                    jsonBody: { imageKey: bannerKey, url: cleanUrl }
                });
                window.SHDStore.saveSiteImages(saveRes.siteImages);
                renderSiteImagesTab();
                alert('Đã lưu đường dẫn ảnh tiêu đề vào cơ sở dữ liệu MySQL!');
            } catch (err) {
                alert(err.message || 'Không thể lưu URL ảnh.');
            }
            return;
        }

        const siteImgs = window.SHDStore.getSiteImages();
        if (siteImgs[bannerKey]) {
            siteImgs[bannerKey].url = cleanUrl;
            window.SHDStore.saveSiteImages(siteImgs);
            renderSiteImagesTab();
            alert('Đã cập nhật hình ảnh tiêu đề thành công! Hãy mở trang Khách hàng để xem.');
        }
    }

    async function uploadMultiplePhotosDirect(productId, fileInput) {
        if (!fileInput.files || fileInput.files.length === 0) return;
        const files = Array.from(fileInput.files);
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (!p) return;

        const currentGallery = window.SHDStore.getProductGallery(p).slice();

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const fd = new FormData();
                fd.append('folder', 'products');
                files.forEach(function (f) { fd.append('files[]', f); });
                const upRes = await window.SHDStore.callApi('upload_image', { formData: fd });
                const updatedGallery = upRes.urls.concat(currentGallery);
                const saveRes = await window.SHDStore.callApi('update_product', {
                    jsonBody: { id: productId, gallery: updatedGallery }
                });
                window.SHDStore.saveProducts(saveRes.products);
                refreshAllAdminViews();
            } catch (err) {
                alert(err.message || 'Lỗi khi tải nhiều ảnh lên hosting.');
            }
            return;
        }

        let loaded = 0;

        files.forEach(function (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                currentGallery.unshift(e.target.result);
                loaded++;
                if (loaded === files.length) {
                    p.gallery = currentGallery;
                    p.customImage = currentGallery[0];
                    window.SHDStore.saveProducts(products);
                    refreshAllAdminViews();
                }
            };
            reader.readAsDataURL(file);
        });
    }

    function renderPhotoReferenceTab() {
        const products = window.SHDStore.getProducts();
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
                ${products.map(function (p, idx) {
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

    function renderOrdersTab() {
        const orders = window.SHDStore.getOrders();
        const table = document.getElementById('tableAdminOrders');
        if (!table) return;

        table.innerHTML = `
            <thead>
                <tr>
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Địa chỉ giao</th>
                    <th>Chi tiết đôi giày</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Hành động</th>
                </tr>
            </thead>
            <tbody>
                ${orders.map(function (o) {
                    const itemsText = (o.items || []).map(function (i) {
                        return `${escapeHtml(i.name || i.clientName)} (Size ${i.size} x${i.quantity})`;
                    }).join('<br>');
                    return `
                        <tr>
                            <td><strong>${escapeHtml(o.orderCode)}</strong><div style="font-size:0.78rem; color:var(--eb-muted);">${escapeHtml(o.createdAt)}</div></td>
                            <td><strong>${escapeHtml(o.customerName)}</strong><div>${escapeHtml(o.customerPhone)}</div></td>
                            <td>${escapeHtml(o.shippingAddress)}</td>
                            <td style="font-size:0.85rem;">${itemsText}</td>
                            <td style="font-weight:800; color:var(--eb-accent);">${window.SHDStore.formatVnd(o.totalAmount)}</td>
                            <td>
                                <span class="badge ${o.status === 'completed' ? 'badge-success' : 'badge-warning'}">
                                    ${o.status === 'completed' ? 'Đã hoàn thành' : 'Chờ duyệt giao'}
                                </span>
                            </td>
                            <td>
                                <button type="button" class="btn btn-sm btn-primary" onclick="SHDAdminApp.toggleOrderStatus('${escapeHtml(o.orderCode)}')">
                                    Đổi trạng thái
                                </button>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        `;
    }

    /**
     * Hiển thị bộ quản lý nhiều ảnh ngay bên trong cửa sổ Thêm mới hoặc Sửa sản phẩm
     */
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
                    <strong style="color:var(--eb-primary); font-size:0.92rem;">Hình ảnh sản phẩm</strong>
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

    function openEditProductModal(productId) {
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (!p) return;

        modalGalleryDraft = window.SHDStore.getProductGallery(p).slice();

        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        let sizeInputsHtml = '';
        for (let sz = 36; sz <= 44; sz++) {
            const val = Number((p.sizes && p.sizes[sz]) || 0);
            sizeInputsHtml += `
                <div>
                    <label style="font-size:0.82rem; font-weight:700; display:block; margin-bottom:4px;">Size ${sz}</label>
                    <input type="number" min="0" class="form-control js-edit-size-input" data-size="${sz}" value="${val}">
                </div>
            `;
        }

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--eb-border); padding-bottom:12px;">
                <h3 style="color:var(--eb-primary);">Cập nhật Tồn kho &amp; Hình ảnh: ${escapeHtml(p.name)}</h3>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>
            ${buildMultiImageEditorBlockHtml()}
            <h4 style="margin-bottom:10px; color:var(--eb-primary);">Số lượng tồn kho theo từng Size:</h4>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin-bottom:16px;">
                ${sizeInputsHtml}
            </div>
            <div class="form-group">
                <label>Ghi chú kiểm hàng</label>
                <input type="text" id="editProductNote" class="form-control" value="${escapeHtml(p.note || '')}">
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveEditedProduct(${p.id})">
                Lưu cập nhật hình ảnh &amp; tồn kho
            </button>
        `;

        renderModalDraftGallery();
        openAdminModal();
    }

    async function saveEditedProduct(productId) {
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (!p) return;

        const sizesPayload = {};
        document.querySelectorAll('.js-edit-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            sizesPayload[sz] = Math.max(0, Number(inp.value || 0));
        });

        const noteEl = document.getElementById('editProductNote');
        const noteVal = noteEl ? noteEl.value.trim() : (p.note || '');

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const res = await window.SHDStore.callApi('update_product', {
                    jsonBody: {
                        id: productId,
                        sizes: sizesPayload,
                        gallery: modalGalleryDraft.slice(),
                        note: noteVal
                    }
                });
                window.SHDStore.saveProducts(res.products);
                closeAdminModal();
                refreshAllAdminViews();
            } catch (err) {
                alert(err.message || 'Không thể lưu cập nhật vào MySQL.');
            }
            return;
        }

        p.sizes = sizesPayload;
        if (modalGalleryDraft.length > 0) {
            p.gallery = modalGalleryDraft.slice();
            p.customImage = modalGalleryDraft[0];
        }
        p.note = noteVal;

        window.SHDStore.saveProducts(products);
        closeAdminModal();
        refreshAllAdminViews();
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
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--eb-border); padding-bottom:12px;">
                <h3 style="color:var(--eb-primary);">Thêm mẫu giày mới</h3>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng ✕</button>
            </div>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Tên hiển thị cho Khách hàng xem</label>
                    <input type="text" id="newClientName" class="form-control" placeholder="VD: Giày Sneaker SHD Gold Sport Pro">
                </div>
                <div class="form-group">
                    <label>Giá bán lẻ</label>
                    <input type="number" id="newSalePrice" class="form-control" value="690000">
                </div>
            </div>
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
            <h4 style="margin-bottom:8px; color:var(--eb-primary);">Nhập tồn kho theo từng Size:</h4>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin-bottom:18px;">
                ${sizeInputsHtml}
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveNewProduct()">Thêm sản phẩm &amp; Đăng hình ảnh lên Web</button>
        `;

        renderModalDraftGallery();
        openAdminModal();
    }

    async function saveNewProduct() {
        const mat = document.getElementById('newMat').value;
        const sole = document.getElementById('newSole').value;
        const bodyColor = document.getElementById('newBodyColor').value.trim() || 'White';
        const mainSole = document.getElementById('newMainSole').value.trim() || 'White';
        const subSole = document.getElementById('newSubSole').value.trim();
        const customClientTitle = (document.getElementById('newClientName').value || '').trim();
        const salePrice = Number(document.getElementById('newSalePrice').value || 690000);

        const generatedName = [mat, sole, bodyColor, mainSole, subSole].filter(Boolean).join(' ');
        const style = sole === 'LW' ? 'Thời trang' : 'Thể thao';

        const sizes = {};
        document.querySelectorAll('.js-new-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            sizes[sz] = Math.max(0, Number(inp.value || 0));
        });

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const res = await window.SHDStore.callApi('add_product', {
                    jsonBody: {
                        material: mat,
                        sole: sole,
                        bodyColor: bodyColor,
                        mainSole: mainSole,
                        subSole: subSole,
                        clientName: customClientTitle,
                        price: salePrice,
                        sizes: sizes,
                        gallery: modalGalleryDraft.slice()
                    }
                });
                window.SHDStore.saveProducts(res.products);
                closeAdminModal();
                refreshAllAdminViews();
            } catch (err) {
                alert(err.message || 'Không thể thêm sản phẩm vào MySQL.');
            }
            return;
        }

        const products = window.SHDStore.getProducts();
        const newId = products.reduce(function (m, p) { return Math.max(m, p.id); }, 0) + 1;

        products.push({
            id: newId,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: style,
            name: generatedName,
            clientName: customClientTitle || ('Giày Sneaker SHD ' + bodyColor + ' ' + mainSole),
            material: mat,
            sole: sole,
            bodyColor: bodyColor,
            mainSole: mainSole,
            subSole: subSole,
            sizes: sizes,
            note: sole === 'LW' ? 'Đế thấp' : '',
            price: salePrice,
            originalPrice: Math.round(salePrice * 1.25),
            isFeatured: true,
            isFlashSale: false,
            soldProgress: 80,
            rating: 5.0,
            reviews: 12,
            checked: true,
            gallery: modalGalleryDraft.slice(),
            customImage: modalGalleryDraft[0] || ''
        });

        window.SHDStore.saveProducts(products);
        closeAdminModal();
        refreshAllAdminViews();
    }

    async function toggleCheckStatus(productId, isChecked) {
        if (window.SHDStore.IS_PHP_MODE) {
            try {
                await window.SHDStore.callApi('toggle_check', {
                    jsonBody: { id: productId, checked: Boolean(isChecked) }
                });
            } catch (err) {
                alert(err.message || 'Không thể cập nhật trạng thái kiểm hàng.');
                return;
            }
        }
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (p) {
            p.checked = Boolean(isChecked);
            window.SHDStore.saveProducts(products);
            renderKpiSummary();
            renderPhotoReferenceTab();
        }
    }

    async function toggleOrderStatus(orderCode) {
        const orders = window.SHDStore.getOrders();
        const ord = orders.find(function (o) { return o.orderCode === orderCode; });
        if (!ord) return;
        const nextStatus = (ord.status === 'completed') ? 'pending' : 'completed';

        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const res = await window.SHDStore.callApi('update_order_status', {
                    jsonBody: { orderCode: orderCode, status: nextStatus }
                });
                window.SHDStore.saveOrders(res.orders);
                renderOrdersTab();
            } catch (err) {
                alert(err.message || 'Không thể cập nhật trạng thái đơn hàng.');
            }
            return;
        }

        ord.status = nextStatus;
        window.SHDStore.saveOrders(orders);
        renderOrdersTab();
    }

    async function resetOriginalData() {
        if (!confirm('Khôi phục toàn bộ bảng kho và hình ảnh về đúng 21 sản phẩm / 333 đôi gốc?')) {
            return;
        }
        if (window.SHDStore.IS_PHP_MODE) {
            try {
                const res = await window.SHDStore.callApi('reset_inventory', { jsonBody: {} });
                window.SHDStore.saveProducts(res.products);
                window.SHDStore.saveSiteImages(res.siteImages);
                window.SHDStore.saveOrders(res.orders);
                refreshAllAdminViews();
                alert('Đã khôi phục dữ liệu gốc 21 sản phẩm / 333 đôi trong MySQL!');
            } catch (err) {
                alert(err.message || 'Không thể khôi phục kho gốc.');
            }
            return;
        }
        window.SHDStore.resetToOriginalInventory();
        refreshAllAdminViews();
    }

    function refreshAllAdminViews() {
        renderKpiSummary();
        renderNotesTab();
        renderInventoryMatrixTab();
        renderSiteImagesTab();
        renderPhotoReferenceTab();
        renderSoleMoldReferenceTab();
        renderOrdersTab();
    }

    document.addEventListener('DOMContentLoaded', function () {
        refreshAllAdminViews();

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

        ['admFilterKeyword', 'admFilterMaterial', 'admFilterSole', 'admFilterStyle'].forEach(function (id) {
            const el = document.getElementById(id);
            if (!el) return;
            const evtName = (id === 'admFilterKeyword') ? 'input' : 'change';
            el.addEventListener(evtName, function () {
                filterState.keyword = (document.getElementById('admFilterKeyword').value || '').trim();
                filterState.material = document.getElementById('admFilterMaterial').value || '';
                filterState.sole = document.getElementById('admFilterSole').value || '';
                filterState.style = document.getElementById('admFilterStyle').value || '';
                renderInventoryMatrixTab();
            });
        });
    });

    window.SHDAdminApp = {
        switchTab: switchTab,
        openEditProductModal: openEditProductModal,
        saveEditedProduct: saveEditedProduct,
        openAddProductModal: openAddProductModal,
        saveNewProduct: saveNewProduct,
        handleDraftMultiFileSelect: handleDraftMultiFileSelect,
        addDraftPhotoByUrl: addDraftPhotoByUrl,
        setDraftMainPhoto: setDraftMainPhoto,
        removeDraftPhoto: removeDraftPhoto,
        uploadSiteBannerFile: uploadSiteBannerFile,
        saveSiteBannerUrl: saveSiteBannerUrl,
        uploadMultiplePhotosDirect: uploadMultiplePhotosDirect,
        toggleCheckStatus: toggleCheckStatus,
        toggleOrderStatus: toggleOrderStatus,
        resetOriginalData: resetOriginalData,
        closeAdminModal: closeAdminModal
    };
})(window, document);
