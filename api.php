<?php
/**
 * Cổng API JSON trung tâm kết nối giao diện SHD Shoes với cơ sở dữ liệu MySQL (api.php)
 * Phục vụ đồng bộ thời gian thực cho cả trang khách hàng (index.php) và trang quản trị (admin.php)
 */

define('SHD_IS_API', true);
require_once __DIR__ . '/config.php';
require_once ROOT_PATH . '/includes/store_bootstrap.php';

header('Content-Type: application/json; charset=utf-8');

$pdo = Database::getConnection();
$action = $_GET['action'] ?? $_POST['action'] ?? '';

function jsonResponse(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function requireApiAdmin(): void
{
    if (!isAdmin()) {
        jsonResponse([
            'ok' => false,
            'error' => 'Phiên đăng nhập quản trị viên đã hết hạn hoặc bạn không có quyền thực hiện thao tác này.'
        ], 401);
    }
}

try {
    switch ($action) {
        // 1. Nạp dữ liệu công khai cho trang khách hàng (index.php)
        case 'bootstrap_client':
            jsonResponse([
                'ok' => true,
                'products' => shdFetchProductsFromDb($pdo, true),
                'siteImages' => shdFetchSiteImagesFromDb($pdo)
            ]);
            break;

        // 2. Khách hàng đặt mua giày -> Lưu vào MySQL và trừ kho theo từng size bằng Transaction
        case 'place_order':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                jsonResponse(['ok' => false, 'error' => 'Phương thức không hợp lệ.'], 405);
            }
            $body = getJsonBody();
            $customerName = sanitizeInput($body['customerName'] ?? '');
            $customerPhone = sanitizeInput($body['customerPhone'] ?? '');
            $shippingAddress = sanitizeInput($body['shippingAddress'] ?? '');
            $couponCode = strtoupper(sanitizeInput($body['couponCode'] ?? ''));
            $items = is_array($body['items'] ?? null) ? $body['items'] : [];

            if ($customerName === '' || $customerPhone === '' || $shippingAddress === '' || empty($items)) {
                jsonResponse(['ok' => false, 'error' => 'Vui lòng điền đầy đủ thông tin người nhận và chọn ít nhất 1 đôi giày.'], 422);
            }

            $pdo->beginTransaction();
            $subtotal = 0;
            $verifiedItems = [];

            $prodStmt = $pdo->prepare("SELECT id, name, client_name, sale_price, thumbnail, body_color FROM products WHERE id = :id AND status = 1 LIMIT 1");
            $varStmt = $pdo->prepare("SELECT id, stock_qty FROM product_variants WHERE product_id = :pid AND size_number = :sz LIMIT 1 FOR UPDATE");

            foreach ($items as $reqItem) {
                $pid = (int)($reqItem['productId'] ?? 0);
                $sz = (int)($reqItem['size'] ?? 0);
                $qty = max(1, (int)($reqItem['quantity'] ?? 1));

                $prodStmt->execute(['id' => $pid]);
                $prod = $prodStmt->fetch();
                if (!$prod) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Một mẫu giày trong giỏ hàng không còn tồn tại.'], 400);
                }

                $varStmt->execute(['pid' => $pid, 'sz' => $sz]);
                $variant = $varStmt->fetch();
                if (!$variant || (int)$variant['stock_qty'] < $qty) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Mẫu "' . $prod['client_name'] . '" cỡ ' . $sz . ' hiện không đủ hàng trong kho.'], 400);
                }

                $unitPrice = (float)$prod['sale_price'];
                $lineTotal = $unitPrice * $qty;
                $subtotal += $lineTotal;

                $verifiedItems[] = [
                    'product_id' => $pid,
                    'variant_id' => (int)$variant['id'],
                    'product_name' => $prod['name'],
                    'client_name' => $prod['client_name'],
                    'thumbnail' => $prod['thumbnail'],
                    'color_name' => $prod['body_color'],
                    'size_number' => $sz,
                    'unit_price' => $unitPrice,
                    'quantity' => $qty,
                    'line_total' => $lineTotal
                ];
            }

            // Tính phí giao hàng & mã giảm giá phía máy chủ (chống sửa giá từ trình duyệt)
            $shippingFee = ($subtotal >= FREE_SHIPPING_THRESHOLD) ? 0 : DEFAULT_SHIPPING_FEE;
            $discountAmount = 0;
            $appliedCoupon = null;

            if ($couponCode !== '') {
                $cpStmt = $pdo->prepare("SELECT * FROM coupons WHERE code = :code AND status = 1 LIMIT 1");
                $cpStmt->execute(['code' => $couponCode]);
                $cp = $cpStmt->fetch();
                if ($cp && strtotime($cp['expiry_date']) >= strtotime(date('Y-m-d')) && (int)$cp['used_count'] < (int)$cp['usage_limit'] && $subtotal >= (float)$cp['min_order_amount']) {
                    if ($cp['discount_type'] === 'percent') {
                        $discountAmount = min(150000, round($subtotal * ((float)$cp['discount_value'] / 100)));
                    } else {
                        $discountAmount = (float)$cp['discount_value'];
                    }
                    $appliedCoupon = $cp['code'];
                    $pdo->prepare("UPDATE coupons SET used_count = used_count + 1 WHERE id = :id")->execute(['id' => (int)$cp['id']]);
                }
            }

            $totalAmount = max(0, $subtotal + $shippingFee - $discountAmount);
            $orderCode = 'SHD-' . date('ymd') . strtoupper(substr(bin2hex(random_bytes(2)), 0, 4));

            $insOrder = $pdo->prepare(
                "INSERT INTO orders (order_code, user_id, customer_name, customer_phone, shipping_address, subtotal_amount, shipping_fee, discount_amount, coupon_code, total_amount, payment_method, payment_status, order_status)
                 VALUES (:order_code, :user_id, :customer_name, :customer_phone, :shipping_address, :subtotal_amount, :shipping_fee, :discount_amount, :coupon_code, :total_amount, 'cod', 'unpaid', 'pending')"
            );
            $insOrder->execute([
                'order_code' => $orderCode,
                'user_id' => currentUser()['id'] ?? null,
                'customer_name' => $customerName,
                'customer_phone' => $customerPhone,
                'shipping_address' => $shippingAddress,
                'subtotal_amount' => $subtotal,
                'shipping_fee' => $shippingFee,
                'discount_amount' => $discountAmount,
                'coupon_code' => $appliedCoupon,
                'total_amount' => $totalAmount
            ]);

            $orderId = (int)$pdo->lastInsertId();
            $insItem = $pdo->prepare(
                "INSERT INTO order_items (order_id, product_id, variant_id, product_name, client_name, product_thumbnail, color_name, size_number, unit_price, quantity, line_total)
                 VALUES (:order_id, :product_id, :variant_id, :product_name, :client_name, :product_thumbnail, :color_name, :size_number, :unit_price, :quantity, :line_total)"
            );
            $updStock = $pdo->prepare("UPDATE product_variants SET stock_qty = GREATEST(0, stock_qty - :q1), sold_qty = sold_qty + :q2 WHERE id = :vid");

            foreach ($verifiedItems as $vi) {
                $insItem->execute([
                    'order_id' => $orderId,
                    'product_id' => $vi['product_id'],
                    'variant_id' => $vi['variant_id'],
                    'product_name' => $vi['product_name'],
                    'client_name' => $vi['client_name'],
                    'product_thumbnail' => $vi['thumbnail'],
                    'color_name' => $vi['color_name'],
                    'size_number' => $vi['size_number'],
                    'unit_price' => $vi['unit_price'],
                    'quantity' => $vi['quantity'],
                    'line_total' => $vi['line_total']
                ]);
                $updStock->execute([
                    'q1' => $vi['quantity'],
                    'q2' => $vi['quantity'],
                    'vid' => $vi['variant_id']
                ]);
            }

            $pdo->commit();

            jsonResponse([
                'ok' => true,
                'order' => [
                    'orderCode' => $orderCode,
                    'customerName' => $customerName,
                    'customerPhone' => $customerPhone,
                    'shippingAddress' => $shippingAddress,
                    'totalAmount' => $totalAmount,
                    'status' => 'pending',
                    'createdAt' => date('d/m/Y H:i')
                ]
            ]);
            break;

        // 3. Tra cứu đơn hàng thật trong MySQL
        case 'track_order':
            $q = sanitizeInput($_GET['q'] ?? '');
            if ($q === '') {
                jsonResponse(['ok' => false, 'error' => 'Vui lòng nhập mã đơn hàng hoặc số điện thoại.'], 422);
            }
            $stmt = $pdo->prepare("SELECT * FROM orders WHERE order_code = :q1 OR customer_phone = :q2 ORDER BY id DESC LIMIT 1");
            $stmt->execute(['q1' => $q, 'q2' => $q]);
            $order = $stmt->fetch();
            if (!$order) {
                jsonResponse(['ok' => true, 'order' => null]);
            }
            $itemsStmt = $pdo->prepare("SELECT product_name, client_name, size_number, quantity, unit_price FROM order_items WHERE order_id = :oid");
            $itemsStmt->execute(['oid' => (int)$order['id']]);
            jsonResponse([
                'ok' => true,
                'order' => [
                    'orderCode' => $order['order_code'],
                    'customerName' => $order['customer_name'],
                    'customerPhone' => $order['customer_phone'],
                    'shippingAddress' => $order['shipping_address'],
                    'totalAmount' => (float)$order['total_amount'],
                    'status' => $order['order_status'],
                    'createdAt' => date('d/m/Y H:i', strtotime($order['created_at'])),
                    'items' => $itemsStmt->fetchAll()
                ]
            ]);
            break;

        // =====================================================================
        // CÁC ĐIỂM CUỐI DÀNH RIÊNG CHO QUẢN TRỊ VIÊN (YÊU CẦU ĐĂNG NHẬP ADMIN)
        // =====================================================================

        case 'bootstrap_admin':
            requireApiAdmin();
            jsonResponse([
                'ok' => true,
                'products' => shdFetchProductsFromDb($pdo, false),
                'siteImages' => shdFetchSiteImagesFromDb($pdo),
                'orders' => shdFetchOrdersFromDb($pdo),
                'adminUser' => currentUser()
            ]);
            break;

        // Tải lên 1 hoặc nhiều tệp ảnh thật vào thư mục assets/uploads/ trên hosting
        case 'upload_image':
            requireApiAdmin();
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                jsonResponse(['ok' => false, 'error' => 'Phương thức không hợp lệ.'], 405);
            }
            $folder = ($_POST['folder'] ?? 'products') === 'banners' ? 'banners' : 'products';
            $uploadedUrls = [];

            if (!empty($_FILES['files']) && is_array($_FILES['files']['name'])) {
                $totalFiles = count($_FILES['files']['name']);
                for ($i = 0; $i < $totalFiles; $i++) {
                    $singleFile = [
                        'name' => $_FILES['files']['name'][$i],
                        'type' => $_FILES['files']['type'][$i],
                        'tmp_name' => $_FILES['files']['tmp_name'][$i],
                        'error' => $_FILES['files']['error'][$i],
                        'size' => $_FILES['files']['size'][$i]
                    ];
                    if ((int)$singleFile['size'] > 6 * 1024 * 1024) {
                        continue;
                    }
                    $saved = uploadImageFile($singleFile, $folder);
                    if ($saved) {
                        $uploadedUrls[] = $saved;
                    }
                }
            } elseif (!empty($_FILES['file'])) {
                $saved = uploadImageFile($_FILES['file'], $folder);
                if ($saved) {
                    $uploadedUrls[] = $saved;
                }
            }

            if (empty($uploadedUrls)) {
                jsonResponse(['ok' => false, 'error' => 'Không tải lên được ảnh. Hãy chọn tệp JPG, PNG hoặc WEBP dung lượng dưới 6MB.'], 400);
            }
            jsonResponse(['ok' => true, 'urls' => $uploadedUrls]);
            break;

        // Lưu ảnh tiêu đề hoặc ảnh bộ sưu tập vào bảng site_images trong MySQL
        case 'save_site_image':
            requireApiAdmin();
            $body = getJsonBody();
            $key = sanitizeInput($body['imageKey'] ?? '');
            $url = trim((string)($body['url'] ?? ''));
            if ($key === '' || $url === '') {
                jsonResponse(['ok' => false, 'error' => 'Thiếu thông tin vị trí ảnh hoặc đường dẫn ảnh.'], 422);
            }
            $stmt = $pdo->prepare("UPDATE site_images SET url = :url WHERE image_key = :k");
            $stmt->execute(['url' => $url, 'k' => $key]);
            jsonResponse(['ok' => true, 'siteImages' => shdFetchSiteImagesFromDb($pdo)]);
            break;

        // Thêm mẫu giày mới kèm album nhiều ảnh và tồn kho từng size 36-44 vào MySQL
        case 'add_product':
            requireApiAdmin();
            $body = getJsonBody();
            $material = strtoupper(sanitizeInput($body['material'] ?? 'PUT'));
            $sole = strtoupper(sanitizeInput($body['sole'] ?? 'DG'));
            $bodyColor = sanitizeInput($body['bodyColor'] ?? 'White') ?: 'White';
            $mainSole = sanitizeInput($body['mainSole'] ?? 'White') ?: 'White';
            $subSole = sanitizeInput($body['subSole'] ?? '');
            $clientName = sanitizeInput($body['clientName'] ?? '');
            $price = max(10000, (float)($body['price'] ?? 690000));
            $sizes = is_array($body['sizes'] ?? null) ? $body['sizes'] : [];
            $gallery = is_array($body['gallery'] ?? null) ? array_values(array_filter($body['gallery'])) : [];

            $generatedName = trim(implode(' ', array_filter([$material, $sole, $bodyColor, $mainSole, $subSole])));
            if ($clientName === '') {
                $clientName = 'Giày Sneaker SHD ' . $bodyColor . ' ' . $mainSole;
            }
            $style = ($sole === 'LW') ? 'Thời trang' : 'Thể thao';
            $categoryId = ($style === 'Thời trang') ? 2 : 1;
            $defaultPhoto = 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85';
            if (empty($gallery)) {
                $gallery = [$defaultPhoto];
            }
            $thumbnail = $gallery[0];

            $pdo->beginTransaction();
            $nextNum = (int)$pdo->query("SELECT COALESCE(MAX(id), 0) + 1 FROM products")->fetchColumn();
            $skuCode = 'SHD-' . str_pad((string)$nextNum, 2, '0', STR_PAD_LEFT) . '-' . strtoupper(substr(bin2hex(random_bytes(2)), 0, 3));
            $slug = createSlug($generatedName) . '-' . $nextNum;

            $insProd = $pdo->prepare(
                "INSERT INTO products (category_id, sku_code, name, client_name, slug, shoe_type, style, material_code, sole_code, body_color, main_sole, sub_sole, note, original_price, sale_price, thumbnail, gallery_json, is_featured, is_flash_sale, checked, status)
                 VALUES (:category_id, :sku_code, :name, :client_name, :slug, 'Sneaker', :style, :material_code, :sole_code, :body_color, :main_sole, :sub_sole, :note, :original_price, :sale_price, :thumbnail, :gallery_json, 1, 0, 1, 1)"
            );
            $insProd->execute([
                'category_id' => $categoryId,
                'sku_code' => $skuCode,
                'name' => $generatedName,
                'client_name' => $clientName,
                'slug' => $slug,
                'style' => $style,
                'material_code' => $material,
                'sole_code' => $sole,
                'body_color' => $bodyColor,
                'main_sole' => $mainSole,
                'sub_sole' => $subSole,
                'note' => ($sole === 'LW') ? 'Đế thấp' : '',
                'original_price' => round($price * 1.25),
                'sale_price' => $price,
                'thumbnail' => $thumbnail,
                'gallery_json' => json_encode($gallery, JSON_UNESCAPED_UNICODE)
            ]);

            $productId = (int)$pdo->lastInsertId();
            $insVar = $pdo->prepare(
                "INSERT INTO product_variants (product_id, variant_sku, color_name, color_hex, size_number, stock_qty)
                 VALUES (:pid, :vsku, :cname, '#2E3092', :sz, :qty)"
            );

            for ($sz = 36; $sz <= 44; $sz++) {
                $qty = max(0, (int)($sizes[$sz] ?? $sizes[(string)$sz] ?? 0));
                if ($qty > 0) {
                    $insVar->execute([
                        'pid' => $productId,
                        'vsku' => $skuCode . '-' . $sz,
                        'cname' => $bodyColor,
                        'sz' => $sz,
                        'qty' => $qty
                    ]);
                }
            }

            $pdo->commit();
            jsonResponse(['ok' => true, 'products' => shdFetchProductsFromDb($pdo, false)]);
            break;

        // Cập nhật tồn kho từng size 36-44, ghi chú kiểm hàng & album nhiều ảnh của 1 sản phẩm
        case 'update_product':
            requireApiAdmin();
            $body = getJsonBody();
            $productId = (int)($body['id'] ?? 0);
            if ($productId <= 0) {
                jsonResponse(['ok' => false, 'error' => 'Mã sản phẩm không hợp lệ.'], 422);
            }

            $prodStmt = $pdo->prepare("SELECT sku_code, body_color, thumbnail FROM products WHERE id = :id LIMIT 1");
            $prodStmt->execute(['id' => $productId]);
            $existing = $prodStmt->fetch();
            if (!$existing) {
                jsonResponse(['ok' => false, 'error' => 'Không tìm thấy sản phẩm trong CSDL.'], 404);
            }

            $sizes = is_array($body['sizes'] ?? null) ? $body['sizes'] : null;
            $gallery = is_array($body['gallery'] ?? null) ? array_values(array_filter($body['gallery'])) : null;
            $note = isset($body['note']) ? sanitizeInput($body['note']) : null;

            $pdo->beginTransaction();

            $updates = [];
            $params = ['id' => $productId];
            if ($gallery !== null && !empty($gallery)) {
                $updates[] = "thumbnail = :thumb";
                $updates[] = "gallery_json = :gjson";
                $params['thumb'] = $gallery[0];
                $params['gjson'] = json_encode($gallery, JSON_UNESCAPED_UNICODE);
            }
            if ($note !== null) {
                $updates[] = "note = :note";
                $params['note'] = $note;
            }
            if (!empty($updates)) {
                $sqlUpd = "UPDATE products SET " . implode(', ', $updates) . " WHERE id = :id";
                $pdo->prepare($sqlUpd)->execute($params);
            }

            if ($sizes !== null) {
                $upsertVar = $pdo->prepare(
                    "INSERT INTO product_variants (product_id, variant_sku, color_name, color_hex, size_number, stock_qty)
                     VALUES (:pid, :vsku, :cname, '#2E3092', :sz, :qty)
                     ON DUPLICATE KEY UPDATE stock_qty = VALUES(stock_qty)"
                );
                for ($sz = 36; $sz <= 44; $sz++) {
                    $qty = max(0, (int)($sizes[$sz] ?? $sizes[(string)$sz] ?? 0));
                    $upsertVar->execute([
                        'pid' => $productId,
                        'vsku' => $existing['sku_code'] . '-' . $sz,
                        'cname' => $existing['body_color'],
                        'sz' => $sz,
                        'qty' => $qty
                    ]);
                }
            }

            $pdo->commit();
            jsonResponse(['ok' => true, 'products' => shdFetchProductsFromDb($pdo, false)]);
            break;

        // Tích dấu đã kiểm khớp sản phẩm
        case 'toggle_check':
            requireApiAdmin();
            $body = getJsonBody();
            $productId = (int)($body['id'] ?? 0);
            $checked = !empty($body['checked']) ? 1 : 0;
            $pdo->prepare("UPDATE products SET checked = :c WHERE id = :id")->execute(['c' => $checked, 'id' => $productId]);
            jsonResponse(['ok' => true]);
            break;

        // Cập nhật trạng thái đơn hàng trong MySQL
        case 'update_order_status':
            requireApiAdmin();
            $body = getJsonBody();
            $orderCode = sanitizeInput($body['orderCode'] ?? '');
            $status = sanitizeInput($body['status'] ?? 'completed');
            if (!in_array($status, ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'], true)) {
                $status = 'pending';
            }
            $payStatus = ($status === 'completed') ? 'paid' : 'unpaid';
            $pdo->prepare("UPDATE orders SET order_status = :st, payment_status = :pst WHERE order_code = :code")
                ->execute(['st' => $status, 'pst' => $payStatus, 'code' => $orderCode]);
            jsonResponse(['ok' => true, 'orders' => shdFetchOrdersFromDb($pdo)]);
            break;

        // Khôi phục dữ liệu kho gốc 21 mẫu / 333 đôi trong MySQL
        case 'reset_inventory':
            requireApiAdmin();
            $res = Database::autoImportSqlFile(ROOT_PATH . '/database/shd_shoes.sql');
            if (!$res['success']) {
                jsonResponse(['ok' => false, 'error' => $res['message']], 500);
            }
            $pdoFresh = Database::getConnection();
            jsonResponse([
                'ok' => true,
                'products' => shdFetchProductsFromDb($pdoFresh, false),
                'siteImages' => shdFetchSiteImagesFromDb($pdoFresh),
                'orders' => shdFetchOrdersFromDb($pdoFresh)
            ]);
            break;

        default:
            jsonResponse(['ok' => false, 'error' => 'Hành động API không hợp lệ.'], 404);
    }
} catch (Throwable $e) {
    if ($pdo && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    jsonResponse([
        'ok' => false,
        'error' => APP_DEBUG ? $e->getMessage() : 'Có lỗi xảy ra trên máy chủ. Vui lòng thử lại.'
    ], 500);
}
