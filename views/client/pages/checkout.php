<?php
/**
 * Trang điền thông tin nhận hàng và xác nhận thanh toán (views/client/pages/checkout.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
$user = currentUser();
?>

<section class="section-block">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Thanh toán &amp; Hoàn tất đơn đặt giày SHD</h2>
                <p>Điền thông tin người nhận để SHD giao đôi giày đúng kích cỡ đến tận tay bạn</p>
            </div>
        </div>

        <form method="POST" action="index.php?page=checkout" data-validate="true">
            <div class="catalog-layout" style="grid-template-columns: 1.35fr 1fr;">
                <div class="card-box">
                    <h3 style="color:var(--shd-primary); margin-bottom:18px;">Thông tin giao hàng</h3>

                    <div class="form-group">
                        <label>Họ và tên người nhận (*)</label>
                        <input type="text" name="customer_name" class="form-control" value="<?= e($user['full_name'] ?? '') ?>" placeholder="Nhập họ và tên đầy đủ" required>
                    </div>

                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px;">
                        <div class="form-group">
                            <label>Số điện thoại liên hệ (*)</label>
                            <input type="text" name="customer_phone" class="form-control" value="<?= e($user['phone'] ?? '') ?>" placeholder="Ví dụ: 0901234567" required>
                        </div>
                        <div class="form-group">
                            <label>Địa chỉ Email (nhận thông báo đơn)</label>
                            <input type="email" name="customer_email" class="form-control" value="<?= e($user['email'] ?? '') ?>" placeholder="email@domain.com">
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Địa chỉ nhận giày chi tiết (*)</label>
                        <input type="text" name="shipping_address" class="form-control" value="<?= e($user['address'] ?? '') ?>" placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" required>
                    </div>

                    <div class="form-group">
                        <label>Ghi chú đơn hàng (tùy chọn)</label>
                        <textarea name="order_note" rows="3" class="form-control" placeholder="Ghi chú thời gian giao hàng hoặc lưu ý thêm..."></textarea>
                    </div>

                    <h3 style="color:var(--shd-primary); margin:22px 0 14px;">Phương thức thanh toán</h3>
                    <div style="display:flex; flex-direction:column; gap:10px;">
                        <label style="padding:12px 16px; border:1px solid var(--shd-border); border-radius:8px; cursor:pointer; display:flex; align-items:center; gap:10px;">
                            <input type="radio" name="payment_method" value="cod" checked>
                            <span><strong>Thanh toán khi nhận hàng (COD)</strong> - Được mở hộp kiểm tra giày trước khi thanh toán.</span>
                        </label>
                        <label style="padding:12px 16px; border:1px solid var(--shd-border); border-radius:8px; cursor:pointer; display:flex; align-items:center; gap:10px;">
                            <input type="radio" name="payment_method" value="bank_transfer">
                            <span><strong>Chuyển khoản ngân hàng 24/7</strong> - Nội dung chuyển khoản ghi mã đơn hàng SHD.</span>
                        </label>
                    </div>
                </div>

                <!-- Tóm tắt các đôi giày đặt mua -->
                <div class="card-box">
                    <h3 style="color:var(--shd-primary); margin-bottom:16px;">Đơn hàng của bạn (<?= getCartCount() ?> đôi)</h3>

                    <?php foreach ($cartItems as $item): ?>
                        <div style="display:flex; justify-content:space-between; gap:10px; padding-bottom:12px; margin-bottom:12px; border-bottom:1px solid var(--shd-border); font-size:0.9rem;">
                            <div>
                                <strong><?= e($item['name']) ?></strong>
                                <div style="color:var(--shd-muted); font-size:0.82rem;">
                                    Màu: <?= e($item['color_name']) ?> | Cỡ: <?= (int)$item['size_number'] ?> | SL: <?= (int)$item['quantity'] ?>
                                </div>
                            </div>
                            <strong style="color:var(--shd-primary);"><?= formatCurrency($item['price'] * $item['quantity']) ?></strong>
                        </div>
                    <?php endforeach; ?>

                    <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                        <span>Tạm tính:</span>
                        <strong><?= formatCurrency($subtotal) ?></strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                        <span>Phí vận chuyển:</span>
                        <strong><?= $shippingFee === 0 ? 'Miễn phí' : formatCurrency($shippingFee) ?></strong>
                    </div>
                    <?php if ($discountAmount > 0): ?>
                    <div style="display:flex; justify-content:space-between; margin-bottom:8px; color:var(--shd-success);">
                        <span>Ưu đãi mã (<?= e($couponCode) ?>):</span>
                        <strong>-<?= formatCurrency($discountAmount) ?></strong>
                    </div>
                    <?php endif; ?>

                    <div style="border-top:2px solid var(--shd-border); padding-top:14px; margin:14px 0 22px; display:flex; justify-content:space-between; font-size:1.25rem; font-weight:800;">
                        <span>Tổng cộng:</span>
                        <span style="color:var(--shd-accent);"><?= formatCurrency($totalAmount) ?></span>
                    </div>

                    <button type="submit" class="btn btn-accent btn-block">Xác nhận đặt mua giày SHD</button>
                </div>
            </div>
        </form>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
