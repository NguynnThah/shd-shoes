/**
 * Xử lý tương tác giao diện phía khách hàng SHD Shoes (main.js)
 * Quản lý ngăn kéo giỏ hàng, chọn kích cỡ giày, bảng đo chân và chống lỗi đơ lớp phủ đen xám
 */

document.addEventListener('DOMContentLoaded', function () {
    const overlay = document.getElementById('shdGlobalOverlay');
    const cartDrawer = document.getElementById('shdCartDrawer');
    const sizeGuideModal = document.getElementById('shdSizeGuideModal');
    const mobileNav = document.getElementById('shdHeaderNav');

    // Hàm đóng toàn bộ lớp phủ mờ và cửa sổ bật lên an toàn tuyệt đối (chống lỗi màn hình đen xám)
    window.closeAllShdOverlays = function () {
        if (overlay) overlay.classList.remove('is-open');
        if (cartDrawer) cartDrawer.classList.remove('is-open');
        if (sizeGuideModal) sizeGuideModal.classList.remove('is-open');
        document.body.style.overflow = '';
    };

    // Mở ngăn kéo giỏ hàng trượt ngang
    window.openShdCartDrawer = function () {
        window.closeAllShdOverlays();
        if (overlay) overlay.classList.add('is-open');
        if (cartDrawer) cartDrawer.classList.add('is-open');
    };

    // Mở bảng quy đổi kích cỡ chân SHD
    window.openShdSizeGuide = function () {
        window.closeAllShdOverlays();
        if (overlay) overlay.classList.add('is-open');
        if (sizeGuideModal) sizeGuideModal.classList.add('is-open');
    };

    if (overlay) {
        overlay.addEventListener('click', window.closeAllShdOverlays);
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            window.closeAllShdOverlays();
        }
    });

    // Trước khi gửi bất kỳ biểu mẫu đặt hàng hay thêm vào giỏ nào, tự động gỡ lớp phủ mờ
    document.querySelectorAll('form').forEach(function (form) {
        form.addEventListener('submit', function () {
            window.closeAllShdOverlays();
        });
    });

    // Bật/tắt menu trên điện thoại di động
    const mobileMenuBtn = document.getElementById('shdMobileMenuBtn');
    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', function () {
            mobileNav.classList.toggle('is-open');
        });
    }

    // Xử lý chọn biến thể kích cỡ và màu sắc trên trang chi tiết đôi giày
    const variantButtons = document.querySelectorAll('.js-variant-option');
    const variantIdInput = document.getElementById('selectedVariantId');
    const stockDisplay = document.getElementById('selectedVariantStock');

    if (variantButtons.length > 0 && variantIdInput) {
        variantButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (btn.disabled) return;
                variantButtons.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');

                const vId = btn.getAttribute('data-variant-id');
                const vStock = btn.getAttribute('data-stock');
                const vColor = btn.getAttribute('data-color');
                const vSize = btn.getAttribute('data-size');

                variantIdInput.value = vId;
                if (stockDisplay) {
                    stockDisplay.textContent = 'Đã chọn: Màu ' + vColor + ' - Cỡ ' + vSize + ' (Còn ' + vStock + ' đôi tại kho)';
                }
            });
        });
    }

    // Đồng hồ đếm ngược chương trình Flash Sale trên trang chủ
    const cdHours = document.getElementById('cdHours');
    const cdMinutes = document.getElementById('cdMinutes');
    const cdSeconds = document.getElementById('cdSeconds');

    if (cdHours && cdMinutes && cdSeconds) {
        let remainingSeconds = 5 * 3600 + 42 * 60 + 19;
        setInterval(function () {
            if (remainingSeconds <= 0) remainingSeconds = 6 * 3600;
            remainingSeconds--;
            const hrs = Math.floor(remainingSeconds / 3600);
            const mins = Math.floor((remainingSeconds % 3600) / 60);
            const secs = remainingSeconds % 60;
            cdHours.textContent = String(hrs).padStart(2, '0');
            cdMinutes.textContent = String(mins).padStart(2, '0');
            cdSeconds.textContent = String(secs).padStart(2, '0');
        }, 1000);
    }
});
