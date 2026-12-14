<?php
/**
 * Cổng API JSON trung tâm kết nối giao diện SHD Shoes với cơ sở dữ liệu MySQL (api.php)
 * Kiến trúc Mức 3 không cố định: hỗ trợ thuộc tính động (Chất liệu/Mã đế/Màu/Phong cách/Size),
 * tồn kho 3 chỉ số (Vật lý/Giữ chỗ/Khả dụng), lịch sử xuất nhập kho, nhân bản, lưu trữ mềm và nhập Excel hàng loạt.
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
    if (!$raw) return [];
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

function apiInsertStockLog(PDO $pdo, array $entry): void
{
    $stmt = $pdo->prepare(
        "INSERT INTO stock_logs (product_id, product_name, size_number, delta, reserved_delta, before_physical, after_physical, reason, note, actor)
         VALUES (:pid, :pname, :sz, :delta, :rdelta, :bphys, :aphys, :reason, :note, :actor)"
    );
    $stmt->execute([
        'pid' => (int)($entry['productId'] ?? 0),
        'pname' => (string)($entry['productName'] ?? ''),
        'sz' => (int)($entry['size'] ?? 0),
        'delta' => (int)($entry['delta'] ?? 0),
        'rdelta' => (int)($entry['reservedDelta'] ?? 0),
        'bphys' => (int)($entry['beforePhysical'] ?? 0),
        'aphys' => (int)($entry['afterPhysical'] ?? 0),
        'reason' => (string)($entry['reason'] ?? 'Cập nhật kho'),
        'note' => (string)($entry['note'] ?? ''),
        'actor' => (string)($entry['actor'] ?? 'Hệ thống')
    ]);
}

function apiUpsertVariant(PDO $pdo, int $productId, string $skuCode, string $colorName, int $size, int $physicalQty, ?int $reservedQty = null): void
{
    $check = $pdo->prepare("SELECT id, reserved_qty FROM product_variants WHERE product_id = :pid AND size_number = :sz LIMIT 1");
    $check->execute(['pid' => $productId, 'sz' => $size]);
    $existing = $check->fetch();

    if ($existing) {
        $nextRes = $reservedQty !== null ? max(0, $reservedQty) : (int)$existing['reserved_qty'];
        $nextPhys = max($nextRes, $physicalQty);
        $upd = $pdo->prepare("UPDATE product_variants SET stock_qty = :qty, reserved_qty = :rqty, color_name = :color WHERE id = :id");
        $upd->execute(['qty' => $nextPhys, 'rqty' => $nextRes, 'color' => $colorName, 'id' => (int)$existing['id']]);
    } else {
        $nextRes = $reservedQty !== null ? max(0, $reservedQty) : 0;
        $nextPhys = max($nextRes, $physicalQty);
        $ins = $pdo->prepare(
            "INSERT INTO product_variants (product_id, variant_sku, color_name, color_hex, size_number, stock_qty, reserved_qty)
             VALUES (:pid, :vsku, :color, '#2E3092', :sz, :qty, :rqty)"
        );
        $ins->execute([
            'pid' => $productId,
            'vsku' => $skuCode . '-' . $size . '-' . random_int(10, 99),
            'color' => $colorName,
            'sz' => $size,
            'qty' => $nextPhys,
            'rqty' => $nextRes
        ]);
    }
}

function apiFullAdminPayload(PDO $pdo): array
{
    return [
        'ok' => true,
        'products' => shdFetchProductsFromDb($pdo, false),
        'siteImages' => shdFetchSiteImagesFromDb($pdo),
        'orders' => shdFetchOrdersFromDb($pdo),
        'attributes' => shdFetchAttributesFromDb($pdo),
        'stockLogs' => shdFetchStockLogsFromDb($pdo)
    ];
}

try {
    switch ($action) {
        // 1. Nạp dữ liệu công khai cho trang khách hàng (index.php)
        case 'bootstrap_client':
            jsonResponse([
                'ok' => true,
                'products' => shdFetchProductsFromDb($pdo, true),
                'siteImages' => shdFetchSiteImagesFromDb($pdo),
                'attributes' => shdFetchAttributesFromDb($pdo)
            ]);
            break;

        // 2. Nạp toàn bộ dữ liệu quản trị (admin.php)
        case 'bootstrap_admin':
            requireApiAdmin();
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 3. Khách hàng hoặc Admin tạo đơn hàng mới -> Giữ chỗ tồn kho (reserved_qty) an toàn bằng Transaction
        case 'place_order':
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                jsonResponse(['ok' => false, 'error' => 'Phương thức không hợp lệ.'], 405);
            }
            $body = getJsonBody();
            $customerName = sanitizeInput($body['customerName'] ?? '');
            $customerPhone = sanitizeInput($body['customerPhone'] ?? '');
            $shippingAddress = sanitizeInput($body['shippingAddress'] ?? '');
            $paymentMethod = sanitizeInput($body['paymentMethod'] ?? 'COD');
            $carrier = sanitizeInput($body['carrier'] ?? '');
            $actor = sanitizeInput($body['actor'] ?? 'Khách hàng');
            $items = is_array($body['items'] ?? null) ? $body['items'] : [];

            if ($customerName === '' || $customerPhone === '' || $shippingAddress === '' || empty($items)) {
                jsonResponse(['ok' => false, 'error' => 'Vui lòng điền đầy đủ thông tin người nhận và chọn ít nhất 1 đôi giày.'], 422);
            }

            $pdo->beginTransaction();
            $subtotal = 0;
            $verifiedItems = [];

            $prodStmt = $pdo->prepare("SELECT id, name, client_name, sale_price, thumbnail, body_color, display_status, is_archived FROM products WHERE id = :id AND status = 1 LIMIT 1");
            $varStmt = $pdo->prepare("SELECT id, stock_qty, reserved_qty FROM product_variants WHERE product_id = :pid AND size_number = :sz LIMIT 1 FOR UPDATE");

            foreach ($items as $reqItem) {
                $pid = (int)($reqItem['productId'] ?? 0);
                $sz = (int)($reqItem['size'] ?? 0);
                $qty = max(1, (int)($reqItem['quantity'] ?? 1));

                $prodStmt->execute(['id' => $pid]);
                $prod = $prodStmt->fetch();
                if (!$prod || (int)$prod['is_archived'] === 1 || $prod['display_status'] !== 'active') {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Một mẫu giày trong giỏ hàng hiện không còn mở bán.'], 400);
                }

                $varStmt->execute(['pid' => $pid, 'sz' => $sz]);
                $variant = $varStmt->fetch();
                $phys = $variant ? (int)$variant['stock_qty'] : 0;
                $resv = $variant ? (int)$variant['reserved_qty'] : 0;
                $avail = max(0, $phys - $resv);

                if (!$variant || $avail < $qty) {
                    $pdo->rollBack();
                    jsonResponse(['ok' => false, 'error' => 'Mẫu "' . $prod['client_name'] . '" size ' . $sz . ' chỉ còn ' . $avail . ' đôi khả dụng.'], 400);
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
                    'line_total' => $lineTotal,
                    'before_physical' => $phys
                ];
            }

            $orderCode = 'SHD-' . date('ymd') . random_int(100, 999);
            $insOrd = $pdo->prepare(
                "INSERT INTO orders (order_code, customer_name, customer_phone, shipping_address, subtotal_amount, shipping_fee, discount_amount, total_amount, payment_method, payment_status, carrier, tracking_code, order_status, stock_phase)
                 VALUES (:code, :cname, :cphone, :addr, :sub, 0, 0, :total, :pmethod, 'unpaid', :carrier, '', 'pending', 'reserved')"
            );
            $insOrd->execute([
                'code' => $orderCode,
                'cname' => $customerName,
                'cphone' => $customerPhone,
                'addr' => $shippingAddress,
                'sub' => $subtotal,
                'total' => $subtotal,
                'pmethod' => $paymentMethod ?: 'COD',
                'carrier' => $carrier
            ]);
            $orderId = (int)$pdo->lastInsertId();

            $insItem = $pdo->prepare(
                "INSERT INTO order_items (order_id, product_id, variant_id, product_name, client_name, product_thumbnail, color_name, size_number, unit_price, quantity, line_total)
                 VALUES (:oid, :pid, :vid, :pname, :cname, :thumb, :color, :sz, :price, :qty, :ltotal)"
            );
            $resvUpd = $pdo->prepare("UPDATE product_variants SET reserved_qty = reserved_qty + :qty WHERE id = :vid");

            foreach ($verifiedItems as $vi) {
                $insItem->execute([
                    'oid' => $orderId,
                    'pid' => $vi['product_id'],
                    'vid' => $vi['variant_id'],
                    'pname' => $vi['product_name'],
                    'cname' => $vi['client_name'],
                    'thumb' => $vi['thumbnail'],
                    'color' => $vi['color_name'],
                    'sz' => $vi['size_number'],
                    'price' => $vi['unit_price'],
                    'qty' => $vi['quantity'],
                    'ltotal' => $vi['line_total']
                ]);
                $resvUpd->execute(['qty' => $vi['quantity'], 'vid' => $vi['variant_id']]);
                apiInsertStockLog($pdo, [
                    'productId' => $vi['product_id'],
                    'productName' => $vi['product_name'],
                    'size' => $vi['size_number'],
                    'delta' => 0,
                    'reservedDelta' => $vi['quantity'],
                    'beforePhysical' => $vi['before_physical'],
                    'afterPhysical' => $vi['before_physical'],
                    'reason' => 'Đơn hàng mới (giữ chỗ)',
                    'note' => 'Tự động giữ chỗ cho đơn ' . $orderCode,
                    'actor' => $actor
                ]);
            }

            $pdo->commit();
            jsonResponse([
                'ok' => true,
                'order' => [
                    'id' => $orderId,
                    'orderCode' => $orderCode,
                    'customerName' => $customerName,
                    'customerPhone' => $customerPhone,
                    'shippingAddress' => $shippingAddress,
                    'totalAmount' => $subtotal,
                    'status' => 'pending'
                ]
            ]);
            break;

        // 4. Tra cứu đơn hàng công khai
        case 'track_order':
            $q = trim($_GET['q'] ?? '');
            if ($q === '') jsonResponse(['ok' => true, 'order' => null]);
            $stmt = $pdo->prepare("SELECT * FROM orders WHERE LOWER(order_code) = LOWER(:q) OR LOWER(customer_phone) = LOWER(:q2) ORDER BY id DESC LIMIT 1");
            $stmt->execute(['q' => $q, 'q2' => $q]);
            $o = $stmt->fetch();
            if (!$o) jsonResponse(['ok' => true, 'order' => null]);

            jsonResponse([
                'ok' => true,
                'order' => [
                    'orderCode' => $o['order_code'],
                    'customerName' => $o['customer_name'],
                    'customerPhone' => $o['customer_phone'],
                    'shippingAddress' => $o['shipping_address'],
                    'carrier' => $o['carrier'] ?? '',
                    'trackingCode' => $o['tracking_code'] ?? '',
                    'totalAmount' => (float)$o['total_amount'],
                    'status' => $o['order_status']
                ]
            ]);
            break;

        // 5. Lưu cấu hình thuộc tính động (Chất liệu, Mã đế, Màu sắc, Phong cách, Dải Size)
        case 'save_attributes':
            requireApiAdmin();
            $body = getJsonBody();
            $attrs = $body['attributes'] ?? $body;
            $allowedKeys = ['materials', 'soles', 'colors', 'styles', 'sizes'];
            $stmt = $pdo->prepare("INSERT INTO store_attributes (attr_key, attr_value) VALUES (:k, :v) ON DUPLICATE KEY UPDATE attr_value = VALUES(attr_value)");
            foreach ($allowedKeys as $k) {
                if (isset($attrs[$k])) {
                    $val = $attrs[$k];
                    if ($k === 'sizes' && is_array($val)) {
                        $val = array_values(array_unique(array_map('intval', $val)));
                        sort($val);
                    }
                    $stmt->execute(['k' => $k, 'v' => json_encode($val, JSON_UNESCAPED_UNICODE)]);
                }
            }
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 6. Tải ảnh thật lên thư mục assets/uploads/
        case 'upload_image':
            requireApiAdmin();
            $folder = ($_POST['folder'] ?? 'products') === 'banners' ? 'banners' : 'products';
            $targetDir = ROOT_PATH . '/assets/uploads/' . $folder . '/';
            if (!is_dir($targetDir)) @mkdir($targetDir, 0755, true);

            $allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
            $urls = [];
            $filesNormalized = [];
            if (isset($_FILES['file'])) {
                $filesNormalized[] = $_FILES['file'];
            } elseif (isset($_FILES['files']) && is_array($_FILES['files']['name'])) {
                $count = count($_FILES['files']['name']);
                for ($i = 0; $i < $count; $i++) {
                    $filesNormalized[] = [
                        'name' => $_FILES['files']['name'][$i],
                        'tmp_name' => $_FILES['files']['tmp_name'][$i],
                        'error' => $_FILES['files']['error'][$i],
                        'size' => $_FILES['files']['size'][$i]
                    ];
                }
            }

            foreach ($filesNormalized as $f) {
                if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) continue;
                $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
                if (!in_array($ext, $allowedExt, true)) continue;
                $fileName = 'shd_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
                if (move_uploaded_file($f['tmp_name'], $targetDir . $fileName)) {
                    $urls[] = 'assets/uploads/' . $folder . '/' . $fileName;
                }
            }
            if (empty($urls)) jsonResponse(['ok' => false, 'error' => 'Không có tệp ảnh hợp lệ được tải lên.'], 400);
            jsonResponse(['ok' => true, 'urls' => $urls]);
            break;

        // 7. Cập nhật 5 ảnh tiêu đề & bộ sưu tập trang chủ
        case 'save_site_image':
            requireApiAdmin();
            $body = getJsonBody();
            $key = sanitizeInput($body['imageKey'] ?? '');
            $url = trim($body['url'] ?? '');
            if ($key === '' || $url === '') jsonResponse(['ok' => false, 'error' => 'Thiếu khóa ảnh hoặc URL.'], 422);
            $stmt = $pdo->prepare("UPDATE site_images SET url = :url WHERE image_key = :k");
            $stmt->execute(['url' => $url, 'k' => $key]);
            jsonResponse(['ok' => true, 'siteImages' => shdFetchSiteImagesFromDb($pdo)]);
            break;

        // 8. Thêm mới sản phẩm giày
        case 'add_product':
            requireApiAdmin();
            $body = getJsonBody();
            $mat = sanitizeInput($body['material'] ?? 'PUT');
            $sole = sanitizeInput($body['sole'] ?? 'DG');
            $style = sanitizeInput($body['style'] ?? ($sole === 'LW' ? 'Thời trang' : 'Thể thao'));
            $bodyColor = sanitizeInput($body['bodyColor'] ?? 'White');
            $mainSole = sanitizeInput($body['mainSole'] ?? 'White');
            $subSole = sanitizeInput($body['subSole'] ?? '');
            $techName = trim($body['name'] ?? '') ?: implode(' ', array_filter([$mat, $sole, $bodyColor, $mainSole, $subSole]));
            $clientName = sanitizeInput($body['clientName'] ?? '') ?: ('Giày Sneaker SHD ' . $bodyColor . ' ' . $mainSole);
            $price = max(0, (float)($body['price'] ?? 690000));
            $origPrice = max(0, (float)($body['originalPrice'] ?? round($price * 1.25)));
            $costPrice = max(0, (float)($body['costPrice'] ?? round($price * 0.58)));
            $displayStatus = sanitizeInput($body['displayStatus'] ?? 'active');
            $marketingTag = sanitizeInput($body['marketingTag'] ?? 'new');
            $note = sanitizeInput($body['note'] ?? '');
            $actor = sanitizeInput($body['actor'] ?? 'Quản trị viên');
            $gallery = is_array($body['gallery'] ?? null) ? array_values(array_filter($body['gallery'])) : [];
            $thumb = $gallery[0] ?? 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85';
            if (empty($gallery)) $gallery = [$thumb];

            $skuCode = sanitizeInput($body['sku'] ?? '') ?: ('SHD-' . strtoupper(bin2hex(random_bytes(3))));
            $slug = createSlug($techName) . '-' . random_int(100, 999);

            $pdo->beginTransaction();
            $ins = $pdo->prepare(
                "INSERT INTO products (category_id, sku_code, name, client_name, slug, shoe_type, style, material_code, sole_code, body_color, main_sole, sub_sole, note, original_price, sale_price, cost_price, display_status, marketing_tag, is_archived, thumbnail, gallery_json, is_featured, is_flash_sale, checked, status)
                 VALUES (1, :sku, :name, :cname, :slug, 'Sneaker', :style, :mat, :sole, :bcolor, :msole, :ssole, :note, :oprice, :sprice, :cprice, :dstat, :mtag, 0, :thumb, :gal, :feat, :flash, 1, 1)"
            );
            $ins->execute([
                'sku' => $skuCode,
                'name' => $techName,
                'cname' => $clientName,
                'slug' => $slug,
                'style' => $style,
                'mat' => $mat,
                'sole' => $sole,
                'bcolor' => $bodyColor,
                'msole' => $mainSole,
                'ssole' => $subSole,
                'note' => $note,
                'oprice' => $origPrice,
                'sprice' => $price,
                'cprice' => $costPrice,
                'dstat' => $displayStatus,
                'mtag' => $marketingTag,
                'thumb' => $thumb,
                'gal' => json_encode($gallery, JSON_UNESCAPED_UNICODE),
                'feat' => $marketingTag === 'bestseller' ? 1 : 0,
                'flash' => $marketingTag === 'sale' ? 1 : 0
            ]);
            $newId = (int)$pdo->lastInsertId();

            $sizes = is_array($body['sizes'] ?? null) ? $body['sizes'] : [];
            foreach ($sizes as $szKey => $qtyVal) {
                $sz = (int)$szKey;
                $qty = max(0, (int)$qtyVal);
                if ($sz > 0 && $qty > 0) {
                    apiUpsertVariant($pdo, $newId, $skuCode, $bodyColor, $sz, $qty, 0);
                    apiInsertStockLog($pdo, [
                        'productId' => $newId,
                        'productName' => $techName,
                        'size' => $sz,
                        'delta' => $qty,
                        'beforePhysical' => 0,
                        'afterPhysical' => $qty,
                        'reason' => 'Nhập hàng mới',
                        'note' => 'Khởi tạo tồn kho mẫu giày mới',
                        'actor' => $actor
                    ]);
                }
            }
            $pdo->commit();
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 9. Cập nhật thông tin thương mại, thuộc tính, album ảnh và tồn kho sản phẩm
        case 'update_product':
            requireApiAdmin();
            $body = getJsonBody();
            $pid = (int)($body['id'] ?? 0);
            if ($pid <= 0) jsonResponse(['ok' => false, 'error' => 'Thiếu ID sản phẩm.'], 422);

            $stmt = $pdo->prepare("SELECT * FROM products WHERE id = :id LIMIT 1");
            $stmt->execute(['id' => $pid]);
            $curr = $stmt->fetch();
            if (!$curr) jsonResponse(['ok' => false, 'error' => 'Không tìm thấy sản phẩm.'], 404);

            $actor = sanitizeInput($body['actor'] ?? 'Quản trị viên');
            $pdo->beginTransaction();

            $gallery = isset($body['gallery']) && is_array($body['gallery']) && count($body['gallery']) > 0
                ? array_values(array_filter($body['gallery']))
                : json_decode($curr['gallery_json'] ?: '[]', true);
            $thumb = !empty($gallery) ? $gallery[0] : $curr['thumbnail'];

            $mtag = array_key_exists('marketingTag', $body) ? sanitizeInput($body['marketingTag']) : $curr['marketing_tag'];
            $upd = $pdo->prepare(
                "UPDATE products SET
                    sku_code = :sku,
                    name = :name,
                    client_name = :cname,
                    style = :style,
                    material_code = :mat,
                    sole_code = :sole,
                    body_color = :bcolor,
                    main_sole = :msole,
                    sub_sole = :ssole,
                    sale_price = :sprice,
                    original_price = :oprice,
                    cost_price = :cprice,
                    display_status = :dstat,
                    marketing_tag = :mtag,
                    is_featured = :feat,
                    is_flash_sale = :flash,
                    is_archived = :arch,
                    note = :note,
                    thumbnail = :thumb,
                    gallery_json = :gal
                 WHERE id = :id"
            );
            $upd->execute([
                'sku' => isset($body['sku']) && trim($body['sku']) !== '' ? sanitizeInput($body['sku']) : $curr['sku_code'],
                'name' => isset($body['name']) && trim($body['name']) !== '' ? sanitizeInput($body['name']) : $curr['name'],
                'cname' => isset($body['clientName']) ? sanitizeInput($body['clientName']) : $curr['client_name'],
                'style' => isset($body['style']) ? sanitizeInput($body['style']) : $curr['style'],
                'mat' => isset($body['material']) ? sanitizeInput($body['material']) : $curr['material_code'],
                'sole' => isset($body['sole']) ? sanitizeInput($body['sole']) : $curr['sole_code'],
                'bcolor' => isset($body['bodyColor']) ? sanitizeInput($body['bodyColor']) : $curr['body_color'],
                'msole' => isset($body['mainSole']) ? sanitizeInput($body['mainSole']) : $curr['main_sole'],
                'ssole' => array_key_exists('subSole', $body) ? sanitizeInput($body['subSole']) : $curr['sub_sole'],
                'sprice' => isset($body['price']) ? max(0, (float)$body['price']) : $curr['sale_price'],
                'oprice' => isset($body['originalPrice']) ? max(0, (float)$body['originalPrice']) : $curr['original_price'],
                'cprice' => isset($body['costPrice']) ? max(0, (float)$body['costPrice']) : $curr['cost_price'],
                'dstat' => isset($body['displayStatus']) ? sanitizeInput($body['displayStatus']) : $curr['display_status'],
                'mtag' => $mtag,
                'feat' => $mtag === 'bestseller' ? 1 : (int)$curr['is_featured'],
                'flash' => $mtag === 'sale' ? 1 : 0,
                'arch' => array_key_exists('isArchived', $body) ? ($body['isArchived'] ? 1 : 0) : (int)$curr['is_archived'],
                'note' => array_key_exists('note', $body) ? sanitizeInput($body['note']) : $curr['note'],
                'thumb' => $thumb,
                'gal' => json_encode($gallery, JSON_UNESCAPED_UNICODE),
                'id' => $pid
            ]);

            if (isset($body['sizes']) && is_array($body['sizes'])) {
                $oldStmt = $pdo->prepare("SELECT size_number, stock_qty, reserved_qty FROM product_variants WHERE product_id = :pid");
                $oldStmt->execute(['pid' => $pid]);
                $oldMap = [];
                foreach ($oldStmt->fetchAll() as $r) {
                    $oldMap[(int)$r['size_number']] = ['phys' => (int)$r['stock_qty'], 'resv' => (int)$r['reserved_qty']];
                }
                foreach ($body['sizes'] as $szKey => $qtyVal) {
                    $sz = (int)$szKey;
                    if ($sz <= 0) continue;
                    $oldPhys = $oldMap[$sz]['phys'] ?? 0;
                    $resv = $oldMap[$sz]['resv'] ?? 0;
                    $nextPhys = max($resv, (int)$qtyVal);
                    if ($nextPhys > 0 || isset($oldMap[$sz])) {
                        apiUpsertVariant($pdo, $pid, $curr['sku_code'], $curr['body_color'], $sz, $nextPhys, $resv);
                    }
                    if ($nextPhys !== $oldPhys) {
                        apiInsertStockLog($pdo, [
                            'productId' => $pid,
                            'productName' => $curr['name'],
                            'size' => $sz,
                            'delta' => $nextPhys - $oldPhys,
                            'beforePhysical' => $oldPhys,
                            'afterPhysical' => $nextPhys,
                            'reason' => $nextPhys > $oldPhys ? 'Nhập hàng mới' : 'Kiểm kê lệch',
                            'note' => 'Cập nhật từ cửa sổ chỉnh sửa sản phẩm',
                            'actor' => $actor
                        ]);
                    }
                }
            }

            $pdo->commit();
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 10. Điều chỉnh nhanh tồn kho (+ / -) kèm lý do & ghi stock_logs
        case 'adjust_stock':
            requireApiAdmin();
            $body = getJsonBody();
            $pid = (int)($body['productId'] ?? 0);
            $sz = (int)($body['size'] ?? 0);
            $delta = (int)($body['delta'] ?? 0);
            $reason = sanitizeInput($body['reason'] ?? 'Kiểm kê lệch');
            $note = sanitizeInput($body['note'] ?? '');
            $actor = sanitizeInput($body['actor'] ?? 'Quản trị viên');

            if ($pid <= 0 || $sz <= 0 || $delta === 0) {
                jsonResponse(['ok' => false, 'error' => 'Tham số điều chỉnh kho không hợp lệ.'], 422);
            }

            $pdo->beginTransaction();
            $pStmt = $pdo->prepare("SELECT id, sku_code, name, body_color FROM products WHERE id = :id LIMIT 1");
            $pStmt->execute(['id' => $pid]);
            $prod = $pStmt->fetch();
            if (!$prod) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Không tìm thấy sản phẩm.'], 404);
            }

            $vStmt = $pdo->prepare("SELECT id, stock_qty, reserved_qty FROM product_variants WHERE product_id = :pid AND size_number = :sz LIMIT 1 FOR UPDATE");
            $vStmt->execute(['pid' => $pid, 'sz' => $sz]);
            $var = $vStmt->fetch();
            $beforePhys = $var ? (int)$var['stock_qty'] : 0;
            $resv = $var ? (int)$var['reserved_qty'] : 0;
            $afterPhys = $beforePhys + $delta;

            if ($afterPhys < $resv) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Không thể giảm tồn vật lý thấp hơn số lượng đang giữ chỗ (' . $resv . ' đôi).'], 400);
            }

            apiUpsertVariant($pdo, $pid, $prod['sku_code'], $prod['body_color'], $sz, max(0, $afterPhys), $resv);
            apiInsertStockLog($pdo, [
                'productId' => $pid,
                'productName' => $prod['name'],
                'size' => $sz,
                'delta' => max(0, $afterPhys) - $beforePhys,
                'beforePhysical' => $beforePhys,
                'afterPhysical' => max(0, $afterPhys),
                'reason' => $reason,
                'note' => $note,
                'actor' => $actor
            ]);
            $pdo->commit();
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 11. Lưu trữ (xóa mềm) hoặc khôi phục mẫu giày
        case 'archive_product':
            requireApiAdmin();
            $body = getJsonBody();
            $pid = (int)($body['id'] ?? 0);
            $arch = !empty($body['isArchived']) ? 1 : 0;
            $stmt = $pdo->prepare("UPDATE products SET is_archived = :arch WHERE id = :id");
            $stmt->execute(['arch' => $arch, 'id' => $pid]);
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 12. Nhập hàng loạt sản phẩm từ Excel / CSV
        case 'bulk_import_products':
            requireApiAdmin();
            $body = getJsonBody();
            $rows = is_array($body['rows'] ?? null) ? $body['rows'] : [];
            $actor = sanitizeInput($body['actor'] ?? 'Quản trị viên');
            if (empty($rows)) jsonResponse(['ok' => false, 'error' => 'Không có dòng dữ liệu nào để nhập.'], 422);

            $pdo->beginTransaction();
            $findBySku = $pdo->prepare("SELECT * FROM products WHERE sku_code = :sku LIMIT 1");
            $findByName = $pdo->prepare("SELECT * FROM products WHERE LOWER(name) = LOWER(:name) LIMIT 1");

            foreach ($rows as $row) {
                $sku = sanitizeInput($row['sku'] ?? '');
                $name = sanitizeInput($row['name'] ?? '');
                if ($name === '' && $sku === '') continue;

                $existing = null;
                if ($sku !== '') {
                    $findBySku->execute(['sku' => $sku]);
                    $existing = $findBySku->fetch();
                }
                if (!$existing && $name !== '') {
                    $findByName->execute(['name' => $name]);
                    $existing = $findByName->fetch();
                }

                $sizes = is_array($row['sizes'] ?? null) ? $row['sizes'] : [];
                if ($existing) {
                    $pid = (int)$existing['id'];
                    $upd = $pdo->prepare("UPDATE products SET client_name = :cname, sale_price = :sp, original_price = :op, cost_price = :cp, display_status = :ds, marketing_tag = :mt, is_archived = 0 WHERE id = :id");
                    $upd->execute([
                        'cname' => sanitizeInput($row['clientName'] ?? '') ?: $existing['client_name'],
                        'sp' => isset($row['price']) && (float)$row['price'] > 0 ? (float)$row['price'] : $existing['sale_price'],
                        'op' => isset($row['originalPrice']) && (float)$row['originalPrice'] > 0 ? (float)$row['originalPrice'] : $existing['original_price'],
                        'cp' => isset($row['costPrice']) && (float)$row['costPrice'] > 0 ? (float)$row['costPrice'] : $existing['cost_price'],
                        'ds' => sanitizeInput($row['displayStatus'] ?? '') ?: $existing['display_status'],
                        'mt' => array_key_exists('marketingTag', $row) ? sanitizeInput($row['marketingTag']) : $existing['marketing_tag'],
                        'id' => $pid
                    ]);
                    foreach ($sizes as $szKey => $qtyVal) {
                        $sz = (int)$szKey;
                        if ($sz <= 0) continue;
                        apiUpsertVariant($pdo, $pid, $existing['sku_code'], $existing['body_color'], $sz, max(0, (int)$qtyVal));
                    }
                } else {
                    $mat = sanitizeInput($row['material'] ?? 'PUT');
                    $sole = sanitizeInput($row['sole'] ?? 'DG');
                    $style = sanitizeInput($row['style'] ?? ($sole === 'LW' ? 'Thời trang' : 'Thể thao'));
                    $bcolor = sanitizeInput($row['bodyColor'] ?? 'White');
                    $msole = sanitizeInput($row['mainSole'] ?? 'White');
                    $ssole = sanitizeInput($row['subSole'] ?? '');
                    $finalName = $name ?: implode(' ', array_filter([$mat, $sole, $bcolor, $msole, $ssole]));
                    $finalSku = $sku ?: ('SHD-' . strtoupper(bin2hex(random_bytes(3))));
                    $price = max(0, (float)($row['price'] ?? 680000));
                    $orig = max(0, (float)($row['originalPrice'] ?? round($price * 1.25)));
                    $cost = max(0, (float)($row['costPrice'] ?? round($price * 0.58)));
                    $thumb = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85';

                    $ins = $pdo->prepare(
                        "INSERT INTO products (category_id, sku_code, name, client_name, slug, shoe_type, style, material_code, sole_code, body_color, main_sole, sub_sole, note, original_price, sale_price, cost_price, display_status, marketing_tag, is_archived, thumbnail, gallery_json, checked, status)
                         VALUES (1, :sku, :name, :cname, :slug, 'Sneaker', :style, :mat, :sole, :bcolor, :msole, :ssole, :note, :op, :sp, :cp, :ds, :mt, 0, :thumb, :gal, 1, 1)"
                    );
                    $ins->execute([
                        'sku' => $finalSku,
                        'name' => $finalName,
                        'cname' => sanitizeInput($row['clientName'] ?? '') ?: ('Giày Sneaker SHD ' . $bcolor),
                        'slug' => createSlug($finalName) . '-' . random_int(100, 999),
                        'style' => $style,
                        'mat' => $mat,
                        'sole' => $sole,
                        'bcolor' => $bcolor,
                        'msole' => $msole,
                        'ssole' => $ssole,
                        'note' => sanitizeInput($row['note'] ?? ''),
                        'op' => $orig,
                        'sp' => $price,
                        'cp' => $cost,
                        'ds' => sanitizeInput($row['displayStatus'] ?? 'active'),
                        'mt' => sanitizeInput($row['marketingTag'] ?? 'new'),
                        'thumb' => $thumb,
                        'gal' => json_encode([$thumb], JSON_UNESCAPED_UNICODE)
                    ]);
                    $newPid = (int)$pdo->lastInsertId();
                    foreach ($sizes as $szKey => $qtyVal) {
                        $sz = (int)$szKey;
                        $qty = max(0, (int)$qtyVal);
                        if ($sz > 0 && $qty > 0) {
                            apiUpsertVariant($pdo, $newPid, $finalSku, $bcolor, $sz, $qty, 0);
                            apiInsertStockLog($pdo, [
                                'productId' => $newPid,
                                'productName' => $finalName,
                                'size' => $sz,
                                'delta' => $qty,
                                'beforePhysical' => 0,
                                'afterPhysical' => $qty,
                                'reason' => 'Nhập hàng mới',
                                'note' => 'Nhập hàng loạt từ tệp Excel/CSV',
                                'actor' => $actor
                            ]);
                        }
                    }
                }
            }
            $pdo->commit();
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 13. Đánh dấu kiểm hàng đối chiếu
        case 'toggle_check':
            requireApiAdmin();
            $body = getJsonBody();
            $stmt = $pdo->prepare("UPDATE products SET checked = :c WHERE id = :id");
            $stmt->execute(['c' => !empty($body['checked']) ? 1 : 0, 'id' => (int)($body['id'] ?? 0)]);
            jsonResponse(['ok' => true]);
            break;

        // 14. Chuyển vòng đời đơn hàng 6 trạng thái & tự động đồng bộ kho 3 pha trong MySQL
        case 'update_order_status':
            requireApiAdmin();
            $body = getJsonBody();
            $orderCode = sanitizeInput($body['orderCode'] ?? '');
            $nextStatus = sanitizeInput($body['status'] ?? '');
            $actor = sanitizeInput($body['actor'] ?? 'Quản trị viên');

            $phaseMap = [
                'pending' => 'reserved',
                'confirmed' => 'reserved',
                'shipping' => 'deducted',
                'completed' => 'deducted',
                'cancelled' => 'released',
                'returned' => 'released'
            ];
            if (!isset($phaseMap[$nextStatus])) {
                jsonResponse(['ok' => false, 'error' => 'Trạng thái đơn hàng không hợp lệ.'], 422);
            }

            $pdo->beginTransaction();
            $oStmt = $pdo->prepare("SELECT * FROM orders WHERE order_code = :code LIMIT 1 FOR UPDATE");
            $oStmt->execute(['code' => $orderCode]);
            $ord = $oStmt->fetch();
            if (!$ord) {
                $pdo->rollBack();
                jsonResponse(['ok' => false, 'error' => 'Không tìm thấy đơn hàng.'], 404);
            }

            $prevPhase = $ord['stock_phase'] ?: ($phaseMap[$ord['order_status']] ?? 'reserved');
            $nextPhase = $phaseMap[$nextStatus];

            if ($prevPhase !== $nextPhase) {
                $itStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id = :oid");
                $itStmt->execute(['oid' => (int)$ord['id']]);
                $items = $itStmt->fetchAll();

                $vStmt = $pdo->prepare("SELECT id, stock_qty, reserved_qty FROM product_variants WHERE product_id = :pid AND size_number = :sz LIMIT 1 FOR UPDATE");
                $updV = $pdo->prepare("UPDATE product_variants SET stock_qty = :sq, reserved_qty = :rq WHERE id = :vid");

                foreach ($items as $it) {
                    $pid = (int)$it['product_id'];
                    $sz = (int)$it['size_number'];
                    $qty = (int)$it['quantity'];
                    $vStmt->execute(['pid' => $pid, 'sz' => $sz]);
                    $var = $vStmt->fetch();
                    if (!$var) continue;

                    $bPhys = (int)$var['stock_qty'];
                    $bResv = (int)$var['reserved_qty'];
                    $aPhys = $bPhys;
                    $aResv = $bResv;
                    $reason = 'Kiểm kê lệch';

                    if ($prevPhase === 'reserved' && $nextPhase === 'deducted') {
                        $aPhys = max(0, $bPhys - $qty);
                        $aResv = max(0, $bResv - $qty);
                        $reason = 'Xuất kho giao vận chuyển';
                    } elseif ($prevPhase === 'reserved' && $nextPhase === 'released') {
                        $aResv = max(0, $bResv - $qty);
                        $reason = 'Hủy đơn - Giải phóng giữ chỗ';
                    } elseif ($prevPhase === 'deducted' && $nextPhase === 'released') {
                        $aPhys = $bPhys + $qty;
                        $reason = 'Hoàn kho đơn hủy/trả';
                    } elseif ($prevPhase === 'released' && $nextPhase === 'reserved') {
                        $aResv = $bResv + $qty;
                        $reason = 'Đơn hàng mới (giữ chỗ)';
                    } elseif ($prevPhase === 'released' && $nextPhase === 'deducted') {
                        $aPhys = max(0, $bPhys - $qty);
                        $reason = 'Xuất kho giao vận chuyển';
                    } elseif ($prevPhase === 'deducted' && $nextPhase === 'reserved') {
                        $aPhys = $bPhys + $qty;
                        $aResv = $bResv + $qty;
                        $reason = 'Kiểm kê lệch';
                    }

                    $updV->execute(['sq' => $aPhys, 'rq' => $aResv, 'vid' => (int)$var['id']]);
                    apiInsertStockLog($pdo, [
                        'productId' => $pid,
                        'productName' => $it['product_name'],
                        'size' => $sz,
                        'delta' => $aPhys - $bPhys,
                        'reservedDelta' => $aResv - $bResv,
                        'beforePhysical' => $bPhys,
                        'afterPhysical' => $aPhys,
                        'reason' => $reason,
                        'note' => 'Đơn ' . $orderCode . ' chuyển trạng thái ' . $nextStatus,
                        'actor' => $actor
                    ]);
                }
            }

            $payStatus = ($nextStatus === 'completed') ? 'paid' : $ord['payment_status'];
            $updOrd = $pdo->prepare("UPDATE orders SET order_status = :st, stock_phase = :ph, payment_status = :ps WHERE id = :id");
            $updOrd->execute(['st' => $nextStatus, 'ph' => $nextPhase, 'ps' => $payStatus, 'id' => (int)$ord['id']]);
            $pdo->commit();

            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 15. Cập nhật mã vận đơn, đơn vị vận chuyển, phương thức và trạng thái thanh toán
        case 'update_order_meta':
            requireApiAdmin();
            $body = getJsonBody();
            $orderCode = sanitizeInput($body['orderCode'] ?? '');
            $patch = is_array($body['patch'] ?? null) ? $body['patch'] : [];

            $allowed = ['carrier' => 'carrier', 'trackingCode' => 'tracking_code', 'paymentMethod' => 'payment_method', 'paymentStatus' => 'payment_status'];
            $sets = [];
            $params = ['code' => $orderCode];
            foreach ($allowed as $jsKey => $col) {
                if (array_key_exists($jsKey, $patch)) {
                    $sets[] = "`$col` = :$jsKey";
                    $params[$jsKey] = sanitizeInput($patch[$jsKey]);
                }
            }
            if (!empty($sets)) {
                $sql = "UPDATE orders SET " . implode(', ', $sets) . " WHERE order_code = :code";
                $pdo->prepare($sql)->execute($params);
            }
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        // 16. Khôi phục kho dữ liệu mẫu ban đầu
        case 'reset_inventory':
            requireApiAdmin();
            Database::autoImportSqlFile(ROOT_PATH . '/database/shd_shoes.sql');
            jsonResponse(apiFullAdminPayload($pdo));
            break;

        default:
            jsonResponse(['ok' => false, 'error' => 'Hành động API không hợp lệ.'], 400);
    }
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    jsonResponse(['ok' => false, 'error' => 'Lỗi máy chủ: ' . $e->getMessage()], 500);
}
