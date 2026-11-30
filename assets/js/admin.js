/**
 * Xử lý sự kiện trên bảng điều khiển quản trị SHD Admin theo mẫu quản trị SHD (admin.js)
 * Quản lý thanh điều hướng thu gọn, chế độ xem lưới/bảng và thêm dòng kích cỡ giày
 */

document.addEventListener('DOMContentLoaded', function () {
    const adminSidebar = document.getElementById('shdAdminSidebar');
    const sidebarToggleBtn = document.getElementById('shdAdminToggleBtn');

    if (sidebarToggleBtn && adminSidebar) {
        sidebarToggleBtn.addEventListener('click', function () {
            adminSidebar.classList.toggle('is-open');
        });
    }

    // Chuyển đổi giữa chế độ xem bảng (List View) và chế độ lưới thẻ (Grid View) của hệ thống quản trị
    const viewTableBtn = document.getElementById('btnViewTable');
    const viewGridBtn = document.getElementById('btnViewGrid');
    const blockTableView = document.getElementById('productTableView');
    const blockGridView = document.getElementById('productGridView');

    if (viewTableBtn && viewGridBtn && blockTableView && blockGridView) {
        viewTableBtn.addEventListener('click', function () {
            blockTableView.style.display = 'block';
            blockGridView.style.display = 'none';
            viewTableBtn.classList.add('btn-primary');
            viewTableBtn.classList.remove('btn-outline');
            viewGridBtn.classList.add('btn-outline');
            viewGridBtn.classList.remove('btn-primary');
        });

        viewGridBtn.addEventListener('click', function () {
            blockTableView.style.display = 'none';
            blockGridView.style.display = 'grid';
            viewGridBtn.classList.add('btn-primary');
            viewGridBtn.classList.remove('btn-outline');
            viewTableBtn.classList.add('btn-outline');
            viewTableBtn.classList.remove('btn-primary');
        });
    }

    // Thêm nhanh dòng biến thể kích cỡ giày (35-45) và màu sắc trong trang thêm/sửa sản phẩm
    const addVariantRowBtn = document.getElementById('btnAddVariantRow');
    const variantContainer = document.getElementById('variantMatrixContainer');

    if (addVariantRowBtn && variantContainer) {
        addVariantRowBtn.addEventListener('click', function () {
            const row = document.createElement('div');
            row.className = 'variant-matrix-row';
            row.innerHTML = `
                <input type="text" name="variant_color_name[]" class="form-control" placeholder="Tên màu (VD: Xanh chàm SHD)" required>
                <input type="color" name="variant_color_hex[]" class="form-control" value="#2E3092" style="height:42px; padding:4px;">
                <select name="variant_size[]" class="form-control">
                    <option value="36">Cỡ 36</option>
                    <option value="37">Cỡ 37</option>
                    <option value="38">Cỡ 38</option>
                    <option value="39">Cỡ 39</option>
                    <option value="40" selected>Cỡ 40</option>
                    <option value="41">Cỡ 41</option>
                    <option value="42">Cỡ 42</option>
                    <option value="43">Cỡ 43</option>
                    <option value="44">Cỡ 44</option>
                </select>
                <input type="number" name="variant_stock[]" class="form-control" value="15" min="0" placeholder="Tồn kho" required>
                <button type="button" class="btn btn-sm btn-accent js-remove-variant">Xóa</button>
            `;
            variantContainer.appendChild(row);
        });

        variantContainer.addEventListener('click', function (e) {
            if (e.target && e.target.classList.contains('js-remove-variant')) {
                const rows = variantContainer.querySelectorAll('.variant-matrix-row');
                if (rows.length > 1) {
                    e.target.closest('.variant-matrix-row').remove();
                } else {
                    alert('Mỗi mẫu giày SHD cần có ít nhất 1 biến thể kích cỡ và màu sắc.');
                }
            }
        });
    }
});
