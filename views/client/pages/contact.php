<?php
/**
 * Trang liên hệ và tư vấn chọn cỡ giày SHD (views/client/pages/contact.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
?>

<section class="section-block">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Liên hệ trung tâm trải nghiệm giày SHD</h2>
                <p>Đội ngũ chuyên viên SHD luôn sẵn sàng tư vấn chọn cỡ giày và hỗ trợ đổi trả</p>
            </div>
        </div>

        <div class="catalog-layout" style="grid-template-columns: 1fr 1.2fr;">
            <div class="card-box">
                <h3 style="color:var(--shd-primary); margin-bottom:14px;">Thông tin cửa hàng chính thức</h3>
                <p style="margin-bottom:12px;"><strong>Địa chỉ Showroom:</strong><br><?= e(STORE_ADDRESS) ?></p>
                <p style="margin-bottom:12px;"><strong>Tổng đài tư vấn &amp; Đổi size:</strong><br><span style="color:var(--shd-accent); font-weight:800; font-size:1.1rem;"><?= e(STORE_HOTLINE) ?></span> (08:00 - 22:00 hàng ngày)</p>
                <p style="margin-bottom:16px;"><strong>Hộp thư điện tử:</strong><br><?= e(STORE_EMAIL) ?></p>

                <div style="background:var(--shd-tint-blue); padding:16px; border-radius:10px; font-size:0.9rem;">
                    <strong style="color:var(--shd-primary);">Cam kết dịch vụ chính hãng SHD:</strong>
                    <p style="margin-top:6px; color:var(--shd-muted);">Hỗ trợ đo chiều dài bàn chân miễn phí tại cửa hàng và đổi kích cỡ giày trong vòng 30 ngày trên toàn quốc.</p>
                </div>
            </div>

            <div class="card-box">
                <h3 style="color:var(--shd-primary); margin-bottom:16px;">Gửi yêu cầu tư vấn cho SHD</h3>
                <form method="POST" action="index.php?page=contact" data-validate="true">
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                        <div class="form-group">
                            <label>Họ và tên của bạn (*)</label>
                            <input type="text" name="full_name" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label>Số điện thoại (*)</label>
                            <input type="text" name="phone" class="form-control" required>
                        </div>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                        <div class="form-group">
                            <label>Địa chỉ Email</label>
                            <input type="email" name="email" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>Chủ đề cần hỗ trợ</label>
                            <input type="text" name="subject" class="form-control" placeholder="Tư vấn chọn cỡ giày / Đổi size">
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Nội dung tin nhắn (*)</label>
                        <textarea name="message" rows="4" class="form-control" placeholder="Nhập chiều dài bàn chân của bạn hoặc mã đơn hàng cần hỗ trợ..." required></textarea>
                    </div>

                    <button type="submit" class="btn btn-accent">Gửi tin nhắn cho SHD</button>
                </form>
            </div>
        </div>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
