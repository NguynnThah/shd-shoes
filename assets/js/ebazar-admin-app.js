/**
 * Ứng dụng quản trị eBazar Admin cho SHD Shoes (assets/js/ebazar-admin-app.js)
 * Hiển thị chính xác 100% các bảng:
 * 1. GHI CHÚ DANH MỤC (4 chất liệu PUG/PUT/PUS/PVC, 4 mã đế MN/DG/CL/LW, hướng dẫn kiểm hàng)
 * 2. DANH MỤC GIÀY | TỒN KHO (21 mẫu x Size 36–44 = 333 đôi)
 * 3. ẢNH ĐỐI CHIẾU | 21 SẢN PHẨM
 * 4. MẪU ĐẾ | 4 MÃ
 * 5. Quản lý đơn đặt hàng & In hóa đơn
 */

(function (window, document) {
    'use strict';

    const filterState = {
        keyword: '',
        material: '',
        sole: '',
        style: ''
    };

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
                <div class="kpi-icon kpi-blue">21</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-info">
                    <span>Tổng tồn kho thực tế (Size 36–44)</span>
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
            const imgUri = window.SHDStore.renderShoeSvgDataUri(p);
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
                            <img src="${imgUri}" alt="${escapeHtml(p.name)}" style="width:42px; height:36px; object-fit:contain; border-radius:6px; border:1px solid var(--eb-border);">
                            <button type="button" class="btn btn-sm btn-outline" onclick="SHDAdminApp.openEditProductModal(${p.id})">Sửa size</button>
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
                    const imgUri = window.SHDStore.renderShoeSvgDataUri(p);
                    return `
                        <tr>
                            <td><strong>${idx + 1}</strong></td>
                            <td><strong>${escapeHtml(p.name)}</strong></td>
                            <td>
                                <div style="display:flex; align-items:center; gap:12px;">
                                    <img src="${imgUri}" alt="${escapeHtml(p.name)}" style="width:72px; height:60px; object-fit:contain; background:var(--eb-bg); border-radius:8px; border:1px solid var(--eb-border); padding:4px;">
                                    <label class="btn btn-sm btn-outline" style="cursor:pointer;">
                                        Đổi ảnh thật
                                        <input type="file" accept="image/*" style="display:none;" onchange="SHDAdminApp.uploadProductPhoto(${p.id}, this)">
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
                                <img src="${imgUri}" alt="Mẫu đế ${escapeHtml(s.code)}" style="width:150px; height:70px; object-fit:contain; border-radius:8px; border:1px solid var(--eb-border);">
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

    function openEditProductModal(productId) {
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (!p) return;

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
                <h3 style="color:var(--eb-primary);">Kiểm kho &amp; Cập nhật Size: ${escapeHtml(p.name)}</h3>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng</button>
            </div>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:16px; background:var(--eb-bg); padding:12px; border-radius:8px; font-size:0.88rem;">
                <div>Chất liệu: <strong>${escapeHtml(p.material)}</strong></div>
                <div>Mã đế: <strong>${escapeHtml(p.sole)}</strong></div>
                <div>Phong cách: <strong>${escapeHtml(p.style)}</strong></div>
                <div>Màu thân: <strong>${escapeHtml(p.bodyColor)}</strong></div>
                <div>Đế chính: <strong>${escapeHtml(p.mainSole)}</strong></div>
                <div>Đế phụ: <strong>${escapeHtml(p.subSole || 'Không có')}</strong></div>
            </div>
            <h4 style="margin-bottom:10px; color:var(--eb-primary);">Số lượng tồn kho theo từng Size (36–44):</h4>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-bottom:18px;">
                ${sizeInputsHtml}
            </div>
            <div class="form-group">
                <label>Ghi chú kiểm hàng</label>
                <input type="text" id="editProductNote" class="form-control" value="${escapeHtml(p.note || '')}">
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveEditedProduct(${p.id})">
                Lưu cập nhật tồn kho
            </button>
        `;

        openAdminModal();
    }

    function saveEditedProduct(productId) {
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (!p) return;

        document.querySelectorAll('.js-edit-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            p.sizes[sz] = Math.max(0, Number(inp.value || 0));
        });

        const noteEl = document.getElementById('editProductNote');
        if (noteEl) p.note = noteEl.value.trim();

        window.SHDStore.saveProducts(products);
        closeAdminModal();
        refreshAllAdminViews();
    }

    function openAddProductModal() {
        const body = document.getElementById('adminEditModalBody');
        if (!body) return;

        let sizeInputsHtml = '';
        for (let sz = 36; sz <= 44; sz++) {
            sizeInputsHtml += `
                <div>
                    <label style="font-size:0.8rem; font-weight:700;">Size ${sz}</label>
                    <input type="number" min="0" class="form-control js-new-size-input" data-size="${sz}" value="0">
                </div>
            `;
        }

        body.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; border-bottom:1px solid var(--eb-border); padding-bottom:12px;">
                <h3 style="color:var(--eb-primary);">Thêm mẫu giày mới (Theo công thức chuẩn SHD)</h3>
                <button type="button" class="btn btn-sm btn-accent" onclick="SHDAdminApp.closeAdminModal()">Đóng</button>
            </div>
            <p style="font-size:0.86rem; color:var(--eb-muted); margin-bottom:14px;">
                Tên sản phẩm sẽ tự động ghép theo quy chuẩn: <code>Chất liệu + Mã đế + Màu thân + Đế chính + Đế phụ</code>
            </p>
            <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:12px; margin-bottom:12px;">
                <div class="form-group">
                    <label>Chất liệu</label>
                    <select id="newMat" class="form-control">
                        <option value="PUG">PUG (PU Gloss)</option>
                        <option value="PUT">PUT (PU Textured)</option>
                        <option value="PUS">PUS (PU Shimmer)</option>
                        <option value="PVC">PVC</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Mã đế</label>
                    <select id="newSole" class="form-control">
                        <option value="MN">MN (Thể thao)</option>
                        <option value="DG">DG (Thể thao)</option>
                        <option value="CL">CL (Thể thao)</option>
                        <option value="LW">LW (Thời trang)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Màu thân</label>
                    <input type="text" id="newBodyColor" class="form-control" value="Gold">
                </div>
            </div>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:14px;">
                <div class="form-group">
                    <label>Đế chính (*)</label>
                    <input type="text" id="newMainSole" class="form-control" value="White">
                </div>
                <div class="form-group">
                    <label>Đế phụ (Để trống nếu đế 1 màu)</label>
                    <input type="text" id="newSubSole" class="form-control" placeholder="VD: Black / Orange">
                </div>
            </div>
            <h4 style="margin-bottom:8px; color:var(--eb-primary);">Nhập tồn kho theo từng Size (36–44):</h4>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin-bottom:18px;">
                ${sizeInputsHtml}
            </div>
            <button type="button" class="btn btn-accent btn-block" onclick="SHDAdminApp.saveNewProduct()">Thêm vào danh mục kho</button>
        `;

        openAdminModal();
    }

    function saveNewProduct() {
        const mat = document.getElementById('newMat').value;
        const sole = document.getElementById('newSole').value;
        const bodyColor = document.getElementById('newBodyColor').value.trim() || 'White';
        const mainSole = document.getElementById('newMainSole').value.trim() || 'White';
        const subSole = document.getElementById('newSubSole').value.trim();

        const generatedName = [mat, sole, bodyColor, mainSole, subSole].filter(Boolean).join(' ');
        const style = sole === 'LW' ? 'Thời trang' : 'Thể thao';

        const sizes = {};
        document.querySelectorAll('.js-new-size-input').forEach(function (inp) {
            const sz = Number(inp.getAttribute('data-size'));
            sizes[sz] = Math.max(0, Number(inp.value || 0));
        });

        const products = window.SHDStore.getProducts();
        const newId = products.reduce(function (m, p) { return Math.max(m, p.id); }, 0) + 1;

        products.push({
            id: newId,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: style,
            name: generatedName,
            clientName: 'Giày Sneaker SHD ' + bodyColor + ' ' + mainSole,
            material: mat,
            sole: sole,
            bodyColor: bodyColor,
            mainSole: mainSole,
            subSole: subSole,
            sizes: sizes,
            note: sole === 'LW' ? 'Đế thấp' : '',
            price: 690000,
            originalPrice: 890000,
            isFeatured: true,
            checked: false,
            customImage: ''
        });

        window.SHDStore.saveProducts(products);
        closeAdminModal();
        refreshAllAdminViews();
    }

    function toggleCheckStatus(productId, isChecked) {
        const products = window.SHDStore.getProducts();
        const p = products.find(function (item) { return item.id === productId; });
        if (p) {
            p.checked = Boolean(isChecked);
            window.SHDStore.saveProducts(products);
            renderKpiSummary();
            renderPhotoReferenceTab();
        }
    }

    function uploadProductPhoto(productId, fileInput) {
        if (!fileInput.files || !fileInput.files[0]) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            const products = window.SHDStore.getProducts();
            const p = products.find(function (item) { return item.id === productId; });
            if (p) {
                p.customImage = e.target.result;
                window.SHDStore.saveProducts(products);
                refreshAllAdminViews();
            }
        };
        reader.readAsDataURL(fileInput.files[0]);
    }

    function toggleOrderStatus(orderCode) {
        const orders = window.SHDStore.getOrders();
        const ord = orders.find(function (o) { return o.orderCode === orderCode; });
        if (ord) {
            ord.status = (ord.status === 'completed') ? 'pending' : 'completed';
            window.SHDStore.saveOrders(orders);
            renderOrdersTab();
        }
    }

    function resetOriginalData() {
        if (confirm('Khôi phục toàn bộ bảng kho về đúng 21 sản phẩm / 333 đôi gốc?')) {
            window.SHDStore.resetToOriginalInventory();
            refreshAllAdminViews();
        }
    }

    function refreshAllAdminViews() {
        renderKpiSummary();
        renderNotesTab();
        renderInventoryMatrixTab();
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
        toggleCheckStatus: toggleCheckStatus,
        uploadProductPhoto: uploadProductPhoto,
        toggleOrderStatus: toggleOrderStatus,
        resetOriginalData: resetOriginalData,
        closeAdminModal: closeAdminModal
    };
})(window, document);
