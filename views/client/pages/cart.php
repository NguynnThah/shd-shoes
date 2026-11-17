<?php
/**
 * Trang giỏ hàng chi tiết của khách hàng (views/client/pages/cart.php)
 */
require ROOT_PATH . '/views/client/layouts/header.php';
$shippingFee = ($subtotal >= FREE_SHIPPING_THRESHOLD || $subtotal == 0) ? 0 : DEFAULT_SHIPPING_FEE;
$discount = (float)($_SESSION['shd_coupon']['discount'] ?? 0);
$finalTotal = max(0, $subtotal + $shippingFee - $discount);
?>

<section class="section-block">
    <div class="container">
        <div class="section-header">
            <div class="section-title-wrap">
                <h2>Giỏ hàng của bạn</h2>
                <p>Kiểm tra lại màu sắc, kích cỡ giày và áp dụng mã ưu đãi trước khi đặt hàng</p>
            </div>
            <a href="index.php?page=products" class="btn btn-outline btn-sm">Tiếp tục chọn thêm giày</a>
        </div>

        <?php if (empty($cartItems)): ?>
            <div class="card-box" style="text-align:center; padding:48px 20px;">
                <h3 style="color:var(--shd-primary); margin-bottom:10px;">Giỏ hàng của bạn hiện chưa có sản phẩm nào</h3>
                <p style="color:var(--shd-muted); margin-bottom:20px;">Hãy khám phá các dòng giày chạy bộ, bóng rổ và thời trang SHD đang khuyến mãi hấp dẫn.</p>
                <a href="index.php?page=products" class="btn btn-accent">Khám phá ngay</a>
            </div>
        <?php else: ?>
            <div class="catalog-layout" style="grid-template-columns: 1.6fr 1fr;">
                <div class="card-box">
                    <form method="POST" action="index.php?page=cart-update">
                        <div class="table-responsive">
                            <table class="shd-table">
                                <thead>
                                    <tr>
                                        <th>Sản phẩm giày SHD</th>
                                        <th>Phân loại cỡ</th>
                                        <th>Đơn giá</th>
                                        <th>Số lượng</th>
                                        <th>Thành tiền</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($cartItems as $key => $item): ?>
                                        <tr>
                                            <td>
                                                <div style="display:flex; align-items:center; gap:12px;">
                                                    <img src="<?= e($item['thumbnail']) ?>" alt="<?= e($item['name']) ?>" style="width:56px; height:56px; object-fit:contain; background:var(--shd-surface); border-radius:8px;">
                                                    <a href="index.php?page=product-detail&amp;id=<?= (int)$item['product_id'] ?>" style="font-weight:700;">
                                                        <?= e($item['name']) ?>
                                                    </a>
                                                </div>
                                            </td>
                                            <td>
                                                <span class="badge badge-primary"><?= e($item['color_name']) ?> - Cỡ <?= (int)$item['size_number'] ?></span>
                                            </td>
                                            <td style="font-weight:600;"><?= formatCurrency($item['price']) ?></td>
                                            <td>
                                                <input type="number" name="quantities[<?= e($key) ?>]" value="<?= (int)$item['quantity'] ?>" min="1" max="<?= (int)($item['max_stock'] ?? 20) ?>" class="form-control" style="width:78px;">
                                            </td>
                                            <td style="font-weight:800; color:var(--shd-accent);">
                                                <?= formatCurrency($item['price'] * $item['quantity']) ?>
                                            </td>
                                            <td>
                                                <a href="index.php?page=cart-remove&amp;key=<?= urlencode($key) ?>" style="color:var(--shd-accent); font-weight:600;">Xóa</a>
                                            </td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                        <div style="margin-top:18px; display:flex; justify-content:flex-end;">
                            <button type="submit" class="btn btn-outline btn-sm">Cập nhật số lượng giỏ hàng</button>
                        </div>
                    </form>
                </div>

                <!-- Khối áp mã giảm giá và tổng kết tiền -->
                <div class="card-box">
                    <h3 style="color:var(--shd-primary); margin-bottom:16px;">Tóm tắt đơn hàng</h3>

                    <form method="POST" action="index.php?page=cart-coupon" style="display:flex; gap:8px; margin-bottom:20px;">
                        <input type="hidden" name="return_page" value="cart">
                        <input type="text" name="coupon_code" value="<?= e($_SESSION['shd_coupon']['code'] ?? '') ?>" class="form-control" placeholder="Nhập mã giảm giá (VD: SHDWELCOME)">
                        <button type="submit" class="btn btn-primary btn-sm">Áp dụng</button>
                    </form>

                    <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                        <span>Tạm tính (<?= getCartCount() ?> đôi):</span>
                        <strong><?= formatCurrency($subtotal) ?></strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                        <span>Phí vận chuyển:</span>
                        <strong><?= $shippingFee === 0 ? 'Miễn phí' : formatCurrency($shippingFee) ?></strong>
                    </div>
                    <?php if ($discount > 0): ?>
                    <div style="display:flex; justify-content:space-between; margin-bottom:10px; color:var(--shd-success);">
                        <span>Giảm giá (<?= e($_SESSION['shd_coupon']['code']) ?>):</span>
                        <strong>-<?= formatCurrency($discount) ?></strong>
                    </div>
                    <?php endif; ?>

                    <div style="border-top:2px solid var(--shd-border); padding-top:14px; margin-top:14px; margin-bottom:20px; display:flex; justify-content:space-between; font-size:1.18rem; font-weight:800;">
                        <span>Tổng thanh toán:</span>
                        <span style="color:var(--shd-accent);"><?= formatCurrency($finalTotal) ?></span>
                    </div>

                    <a href="index.php?page=checkout" class="btn btn-accent btn-block">Tiến hành đặt hàng ngay</a>
                </div>
            </div>
        <?php endif; ?>
    </div>
</section>

<?php require ROOT_PATH . '/views/client/layouts/footer.php'; ?>
