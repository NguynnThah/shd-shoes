<?php
/**
 * Khung chân trang giao diện khách hàng SHD Shoes (views/client/layouts/footer.php)
 */
?>
    <footer class="site-footer">
        <div class="container">
            <div class="footer-grid">
                <div class="footer-col">
                    <div style="background:#FFFFFF; display:inline-block; padding:8px 14px; border-radius:10px; margin-bottom:16px;">
                        <img src="assets/brand/shd-logo.png" alt="Logo SHD" style="height:42px; width:auto;">
                    </div>
                    <p style="font-size:0.9rem; opacity:0.9; margin-bottom:12px;">
                        Thương hiệu giày thể thao và thời trang SHD - Vững chãi như đỉnh núi xanh, bứt phá tốc độ trên từng bước chạy.
                    </p>
                    <p style="font-size:0.88rem;">Địa chỉ: <?= e(STORE_ADDRESS) ?></p>
                    <p style="font-size:0.88rem;">Hotline: <strong><?= e(STORE_HOTLINE) ?></strong> | Email: <?= e(STORE_EMAIL) ?></p>
                </div>

                <div class="footer-col">
                    <h3>Danh mục dòng giày</h3>
                    <ul>
                        <li><a href="index.php?page=products&amp;gender=nam">Giày thể thao nam SHD</a></li>
                        <li><a href="index.php?page=products&amp;gender=nu">Giày thể thao nữ SHD</a></li>
                        <li><a href="index.php?page=products&amp;category_id=1">Giày chạy bộ SHD Run</a></li>
                        <li><a href="index.php?page=products&amp;category_id=3">Giày bóng rổ SHD Court</a></li>
                        <li><a href="index.php?page=products&amp;category_id=4">Giày leo núi &amp; dã ngoại</a></li>
                    </ul>
                </div>

                <div class="footer-col">
                    <h3>Chính sách khách hàng</h3>
                    <ul>
                        <li><a href="javascript:void(0)" onclick="openShdSizeGuide()">Hướng dẫn đo chân chọn cỡ giày</a></li>
                        <li><a href="index.php?page=order-tracking">Tra cứu hành trình đơn hàng</a></li>
                        <li><a href="index.php?page=contact">Chính sách đổi trả cỡ giày 30 ngày</a></li>
                        <li><a href="index.php?page=contact">Chính sách bảo hành keo chỉ trọn đời</a></li>
                    </ul>
                </div>

                <div class="footer-col">
                    <h3>Hỗ trợ &amp; Kết nối</h3>
                    <p style="font-size:0.88rem; opacity:0.9; margin-bottom:14px;">
                        Nhập mã <strong>SHDWELCOME</strong> ở bước giỏ hàng để được giảm ngay 100.000₫ cho đơn đầu tiên từ 800.000₫.
                    </p>
                    <a href="index.php?page=products" class="btn btn-accent">Khám phá bộ sưu tập mới</a>
                </div>
            </div>

            <div class="footer-bottom">
                &copy; <?= date('Y') ?> Bản quyền thuộc về thương hiệu giày thể thao SHD. Hệ thống vận hành theo mô hình PHP MVC &amp; MySQL.
            </div>
        </div>
    </footer>

    <script src="assets/js/main.js"></script>
    <script src="assets/js/validator.js"></script>
</body>
</html>
