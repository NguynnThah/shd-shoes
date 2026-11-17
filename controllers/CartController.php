<?php
/**
 * Bộ điều khiển xử lý giỏ hàng, kiểm tra tồn kho theo cỡ giày và đặt hàng (CartController.php)
 */

class CartController
{
    private CategoryModel $categoryModel;
    private ProductModel $productModel;
    private OrderModel $orderModel;
    private CouponModel $couponModel;

    public function __construct()
    {
        $this->categoryModel = new CategoryModel();
        $this->productModel = new ProductModel();
        $this->orderModel = new OrderModel();
        $this->couponModel = new CouponModel();
    }

    /**
     * Hiển thị trang giỏ hàng chi tiết
     */
    public function index(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();
        $cartItems = getCartItems();
        $subtotal = getCartSubtotal();
        $activeCoupons = $this->couponModel->getActiveCoupons();

        $pageTitle = 'Giỏ hàng của bạn - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/cart.php';
    }

    /**
     * Thêm một đôi giày (theo biến thể kích cỡ và màu sắc) vào giỏ hàng
     */
    public function add(): void
    {
        $productId = (int)($_POST['product_id'] ?? $_GET['product_id'] ?? 0);
        $variantId = (int)($_POST['variant_id'] ?? $_GET['variant_id'] ?? 0);
        $quantity = max(1, (int)($_POST['quantity'] ?? 1));
        $buyNow = isset($_POST['buy_now']) && $_POST['buy_now'] === '1';

        if ($variantId > 0) {
            $variant = $this->productModel->getVariantWithProduct($variantId);
        } else {
            $variants = $this->productModel->getVariantsByProductId($productId);
            $firstAvailable = null;
            foreach ($variants as $v) {
                if ((int)$v['stock_qty'] > 0) {
                    $firstAvailable = $v;
                    break;
                }
            }
            $variant = $firstAvailable ? $this->productModel->getVariantWithProduct((int)$firstAvailable['id']) : null;
        }

        if (!$variant || (int)$variant['stock_qty'] <= 0) {
            setFlash('warning', 'Cỡ giày này hiện đã hết hàng trong kho. Vui lòng chọn cỡ khác.');
            redirect('index.php?page=product-detail&id=' . $productId);
        }

        $cartKey = 'v_' . $variant['id'];
        if (!isset($_SESSION['shd_cart'][$cartKey])) {
            $_SESSION['shd_cart'][$cartKey] = [
                'cart_key' => $cartKey,
                'product_id' => (int)$variant['product_id'],
                'variant_id' => (int)$variant['id'],
                'name' => $variant['product_name'],
                'thumbnail' => $variant['thumbnail'],
                'color_name' => $variant['color_name'],
                'size_number' => (int)$variant['size_number'],
                'price' => (float)$variant['sale_price'],
                'max_stock' => (int)$variant['stock_qty'],
                'quantity' => 0
            ];
        }

        $newQty = min((int)$variant['stock_qty'], $_SESSION['shd_cart'][$cartKey]['quantity'] + $quantity);
        $_SESSION['shd_cart'][$cartKey]['quantity'] = $newQty;

        setFlash('success', 'Đã thêm "' . $variant['product_name'] . '" (Cỡ ' . $variant['size_number'] . ' - ' . $variant['color_name'] . ') vào giỏ hàng.');

        if ($buyNow) {
            redirect('index.php?page=checkout');
        }
        redirect('index.php?page=cart');
    }

    /**
     * Cập nhật số lượng đôi giày trong giỏ hàng
     */
    public function update(): void
    {
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($_POST['quantities']) && is_array($_POST['quantities'])) {
            foreach ($_POST['quantities'] as $cartKey => $qty) {
                $qty = (int)$qty;
                if (isset($_SESSION['shd_cart'][$cartKey])) {
                    if ($qty <= 0) {
                        unset($_SESSION['shd_cart'][$cartKey]);
                    } else {
                        $maxStock = (int)($_SESSION['shd_cart'][$cartKey]['max_stock'] ?? 20);
                        $_SESSION['shd_cart'][$cartKey]['quantity'] = min($maxStock, $qty);
                    }
                }
            }
            setFlash('success', 'Đã cập nhật số lượng giỏ hàng thành công.');
        }
        redirect('index.php?page=cart');
    }

    /**
     * Xóa một sản phẩm khỏi giỏ hàng
     */
    public function remove(): void
    {
        $key = $_GET['key'] ?? '';
        if ($key !== '' && isset($_SESSION['shd_cart'][$key])) {
            unset($_SESSION['shd_cart'][$key]);
            setFlash('success', 'Đã xóa sản phẩm khỏi giỏ hàng.');
        }
        redirect('index.php?page=cart');
    }

    /**
     * Kiểm tra và áp dụng mã giảm giá khuyến mãi
     */
    public function applyCoupon(): void
    {
        $code = sanitizeInput($_POST['coupon_code'] ?? '');
        $subtotal = getCartSubtotal();

        if ($code === '') {
            unset($_SESSION['shd_coupon']);
            setFlash('warning', 'Đã gỡ mã giảm giá.');
            redirect('index.php?page=cart');
        }

        $result = $this->couponModel->validateAndCalculate($code, $subtotal);
        if ($result['valid']) {
            $_SESSION['shd_coupon'] = [
                'code' => $result['code'],
                'discount' => $result['discount']
            ];
            setFlash('success', $result['message']);
        } else {
            unset($_SESSION['shd_coupon']);
            setFlash('error', $result['message']);
        }

        $returnPage = ($_POST['return_page'] ?? 'cart') === 'checkout' ? 'checkout' : 'cart';
        redirect('index.php?page=' . $returnPage);
    }

    /**
     * Hiển thị trang thanh toán và xử lý tạo đơn hàng vào cơ sở dữ liệu
     */
    public function checkout(): void
    {
        $categories = $this->categoryModel->getAllActiveWithCount();
        $cartItems = getCartItems();

        if (empty($cartItems)) {
            setFlash('warning', 'Giỏ hàng của bạn đang trống. Hãy chọn ít nhất 1 đôi giày trước khi thanh toán.');
            redirect('index.php?page=products');
        }

        $subtotal = getCartSubtotal();
        $shippingFee = ($subtotal >= FREE_SHIPPING_THRESHOLD) ? 0 : DEFAULT_SHIPPING_FEE;
        $discountAmount = 0;
        $couponCode = null;

        if (!empty($_SESSION['shd_coupon']['code'])) {
            $check = $this->couponModel->validateAndCalculate($_SESSION['shd_coupon']['code'], $subtotal);
            if ($check['valid']) {
                $discountAmount = (float)$check['discount'];
                $couponCode = $check['code'];
            } else {
                unset($_SESSION['shd_coupon']);
            }
        }

        $totalAmount = max(0, $subtotal + $shippingFee - $discountAmount);

        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $customerName = sanitizeInput($_POST['customer_name'] ?? '');
            $customerPhone = sanitizeInput($_POST['customer_phone'] ?? '');
            $customerEmail = sanitizeInput($_POST['customer_email'] ?? '');
            $shippingAddress = sanitizeInput($_POST['shipping_address'] ?? '');
            $orderNote = sanitizeInput($_POST['order_note'] ?? '');
            $paymentMethod = in_array($_POST['payment_method'] ?? 'cod', ['cod', 'bank_transfer'], true)
                ? $_POST['payment_method']
                : 'cod';

            if ($customerName === '' || $customerPhone === '' || $shippingAddress === '') {
                setFlash('error', 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng.');
            } else {
                try {
                    $user = currentUser();
                    $orderCode = $this->orderModel->createOrder([
                        'user_id' => $user['id'] ?? null,
                        'customer_name' => $customerName,
                        'customer_phone' => $customerPhone,
                        'customer_email' => $customerEmail,
                        'shipping_address' => $shippingAddress,
                        'order_note' => $orderNote,
                        'subtotal_amount' => $subtotal,
                        'shipping_fee' => $shippingFee,
                        'discount_amount' => $discountAmount,
                        'coupon_code' => $couponCode,
                        'total_amount' => $totalAmount,
                        'payment_method' => $paymentMethod
                    ], $cartItems);

                    $_SESSION['shd_cart'] = [];
                    unset($_SESSION['shd_coupon']);

                    setFlash('success', 'Đặt hàng thành công! Mã đơn hàng của bạn là: ' . $orderCode);
                    redirect('index.php?page=order-tracking&order_code=' . urlencode($orderCode));
                } catch (Exception $e) {
                    setFlash('error', 'Có lỗi xảy ra khi xử lý đơn hàng: ' . $e->getMessage());
                }
            }
        }

        $pageTitle = 'Thanh toán đơn hàng - ' . APP_NAME;
        require ROOT_PATH . '/views/client/pages/checkout.php';
    }
}
