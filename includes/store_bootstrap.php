<?php
/**
 * Các hàm nạp dữ liệu động trực tiếp từ MySQL cho hệ thống SHD Shoes (includes/store_bootstrap.php)
 * Không cố định số lượng mẫu, chất liệu, mã đế, màu sắc, phong cách hay dải size.
 */

function shdGetDefaultAttributes(): array
{
    return [
        'materials' => [
            ['code' => 'PUG', 'name' => 'PU Gloss', 'surface' => 'PU bóng', 'colors' => 'Gold', 'clientDesc' => 'Da PU bóng cao cấp, bề mặt bắt sáng sang trọng và chống bám bụi'],
            ['code' => 'PUT', 'name' => 'PU Textured', 'surface' => 'PU vân', 'colors' => 'Mint, Purple, Black, Blue, White', 'clientDesc' => 'Da PU vân mịn tự nhiên, giữ phom chuẩn và thoáng khí'],
            ['code' => 'PUS', 'name' => 'PU Shimmer', 'surface' => 'PU kim tuyến', 'colors' => 'Gold, Silver', 'clientDesc' => 'Bề mặt ánh kim tuyến thời thượng, tạo điểm nhấn nổi bật'],
            ['code' => 'PVC', 'name' => 'PVC', 'surface' => 'PVC', 'colors' => 'Blue, Green, White', 'clientDesc' => 'Chất liệu PVC dẻo dai, kháng nước nhẹ và cực kỳ dễ vệ sinh']
        ],
        'soles' => [
            ['code' => 'MN', 'line' => 'Thể thao', 'sheetRef' => 'Mẫu đế', 'feature' => 'Trắng nguyên khối', 'identify' => 'Đế trắng nguyên khối', 'note' => '', 'clientDesc' => 'Đế thể thao trắng nguyên khối êm nhẹ, tôn dáng năng động', 'imageUrl' => 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85'],
            ['code' => 'DG', 'line' => 'Thể thao', 'sheetRef' => 'Mẫu đế', 'feature' => 'Đế ghép, khuôn DG', 'identify' => 'Đế ghép, mẫu DG', 'note' => '', 'clientDesc' => 'Đế thể thao đa lớp đàn hồi cao, rãnh chống trượt bám đường tốt', 'imageUrl' => 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85'],
            ['code' => 'CL', 'line' => 'Thể thao', 'sheetRef' => 'Mẫu đế', 'feature' => 'Đế ghép, khuôn CL', 'identify' => 'Đế ghép, mẫu CL', 'note' => 'Khác khuôn DG', 'clientDesc' => 'Đế thể thao lượn sóng êm ái, hỗ trợ di chuyển cả ngày không mỏi', 'imageUrl' => 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85'],
            ['code' => 'LW', 'line' => 'Thời trang', 'sheetRef' => 'Mẫu đế', 'feature' => 'Đế thấp', 'identify' => 'Đế thấp', 'note' => '', 'clientDesc' => 'Đế phẳng thời trang thanh lịch, dễ phối quần jeans, kaki hay đồ dạo phố', 'imageUrl' => 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=85']
        ],
        'colors' => [
            ['key' => 'Gold', 'labelVi' => 'Vàng Gold', 'hex' => '#D4AF37'],
            ['key' => 'Mint', 'labelVi' => 'Xanh Mint', 'hex' => '#34D399'],
            ['key' => 'Purple', 'labelVi' => 'Tím Pastel', 'hex' => '#A855F7'],
            ['key' => 'Silver', 'labelVi' => 'Bạc Ánh Kim', 'hex' => '#94A3B8'],
            ['key' => 'Blue', 'labelVi' => 'Xanh Dương', 'hex' => '#2563EB'],
            ['key' => 'Green', 'labelVi' => 'Xanh Lá', 'hex' => '#10B981'],
            ['key' => 'White', 'labelVi' => 'Trắng Tinh Khiết', 'hex' => '#FFFFFF'],
            ['key' => 'Black', 'labelVi' => 'Đen Cá Tính', 'hex' => '#1E293B'],
            ['key' => 'Light Blue', 'labelVi' => 'Xanh Băng', 'hex' => '#38BDF8'],
            ['key' => 'Orange', 'labelVi' => 'Cam Năng Động', 'hex' => '#F97316'],
            ['key' => 'Gray', 'labelVi' => 'Xám Trung Tính', 'hex' => '#64748B'],
            ['key' => 'Blue Gray', 'labelVi' => 'Xanh Xám', 'hex' => '#475569'],
            ['key' => 'Turquoise', 'labelVi' => 'Xanh Ngọc', 'hex' => '#14B8A6']
        ],
        'styles' => ['Thể thao', 'Thời trang'],
        'sizes' => [36, 37, 38, 39, 40, 41, 42, 43, 44]
    ];
}

function shdFetchAttributesFromDb(PDO $pdo): array
{
    $defaults = shdGetDefaultAttributes();
    try {
        $rows = $pdo->query("SELECT attr_key, attr_value FROM store_attributes")->fetchAll();
        foreach ($rows as $r) {
            $decoded = json_decode($r['attr_value'], true);
            if ($decoded !== null && array_key_exists($r['attr_key'], $defaults)) {
                $defaults[$r['attr_key']] = $decoded;
            }
        }
    } catch (Throwable $e) {
        // Bảng chưa có dữ liệu tùy chỉnh -> trả mặc định
    }
    if (!empty($defaults['sizes'])) {
        $defaults['sizes'] = array_values(array_unique(array_map('intval', $defaults['sizes'])));
        sort($defaults['sizes']);
    }
    return $defaults;
}

function shdFetchProductsFromDb(PDO $pdo, bool $forClientOnly = false): array
{
    $attrs = shdFetchAttributesFromDb($pdo);
    $configuredSizes = $attrs['sizes'];

    $sql = $forClientOnly
        ? "SELECT * FROM products WHERE status = 1 AND is_archived = 0 AND display_status = 'active' ORDER BY id ASC"
        : "SELECT * FROM products WHERE status = 1 ORDER BY id ASC";
    $prodRows = $pdo->query($sql)->fetchAll();
    $varRows = $pdo->query("SELECT product_id, size_number, stock_qty, reserved_qty FROM product_variants")->fetchAll();

    $sizeMap = [];
    $reservedMap = [];
    foreach ($varRows as $vr) {
        $pid = (int)$vr['product_id'];
        $sz = (int)$vr['size_number'];
        $sizeMap[$pid][$sz] = (int)$vr['stock_qty'];
        $reservedMap[$pid][$sz] = (int)($vr['reserved_qty'] ?? 0);
    }

    $result = [];
    foreach ($prodRows as $row) {
        $pid = (int)$row['id'];
        $allSizes = $configuredSizes;
        if (!empty($sizeMap[$pid])) {
            foreach (array_keys($sizeMap[$pid]) as $szKey) {
                if (!in_array((int)$szKey, $allSizes, true)) {
                    $allSizes[] = (int)$szKey;
                }
            }
            sort($allSizes);
        }

        $sizes = [];
        $reservedSizes = [];
        foreach ($allSizes as $sz) {
            $phys = $sizeMap[$pid][$sz] ?? 0;
            $resv = $reservedMap[$pid][$sz] ?? 0;
            $avail = max(0, $phys - $resv);
            if ($forClientOnly) {
                $sizes[$sz] = $avail > 0 ? 1 : 0;
                $reservedSizes[$sz] = 0;
            } else {
                $sizes[$sz] = $phys;
                $reservedSizes[$sz] = $resv;
            }
        }

        $gallery = [];
        if (!empty($row['gallery_json'])) {
            $decoded = json_decode($row['gallery_json'], true);
            if (is_array($decoded)) {
                $gallery = array_values(array_filter($decoded, function ($u) {
                    return is_string($u) && trim($u) !== '';
                }));
            }
        }
        if (empty($gallery) && !empty($row['thumbnail'])) {
            $gallery = [$row['thumbnail']];
        }

        $salePrice = (float)$row['sale_price'];
        $costPrice = isset($row['cost_price']) && (float)$row['cost_price'] > 0
            ? (float)$row['cost_price']
            : round($salePrice * 0.58 / 10000) * 10000;

        $marketingTag = $row['marketing_tag'] ?? '';
        if ($marketingTag === '' && (int)$row['is_flash_sale'] === 1) {
            $marketingTag = 'sale';
        } elseif ($marketingTag === '' && (int)$row['is_featured'] === 1) {
            $marketingTag = 'bestseller';
        }

        $result[] = [
            'id' => $pid,
            'sku' => $row['sku_code'] ?: ('SHD-' . str_pad((string)$pid, 3, '0', STR_PAD_LEFT)),
            'category' => 'Giày',
            'shoeType' => $row['shoe_type'] ?: 'Sneaker',
            'style' => $row['style'] ?: 'Thể thao',
            'name' => $forClientOnly ? ($row['client_name'] ?: $row['name']) : $row['name'],
            'clientName' => $row['client_name'] ?: $row['name'],
            'material' => $row['material_code'] ?: 'PUT',
            'sole' => $row['sole_code'] ?: 'DG',
            'bodyColor' => $row['body_color'] ?: 'White',
            'mainSole' => $row['main_sole'] ?: 'White',
            'subSole' => $row['sub_sole'] ?? '',
            'sizes' => $sizes,
            'reservedSizes' => $reservedSizes,
            'note' => $forClientOnly ? '' : ($row['note'] ?? ''),
            'price' => $salePrice,
            'originalPrice' => (float)$row['original_price'],
            'costPrice' => $forClientOnly ? 0 : $costPrice,
            'displayStatus' => $row['display_status'] ?: 'active',
            'marketingTag' => $marketingTag,
            'isArchived' => (int)($row['is_archived'] ?? 0) === 1,
            'isFeatured' => (int)$row['is_featured'] === 1,
            'isFlashSale' => (int)$row['is_flash_sale'] === 1 || $marketingTag === 'sale',
            'soldProgress' => (int)($row['sold_progress'] ?? 75),
            'rating' => (float)($row['rating_avg'] ?? 4.9),
            'reviews' => (int)($row['rating_count'] ?? 24),
            'checked' => (int)($row['checked'] ?? 1) === 1,
            'photoUrl' => $row['thumbnail'],
            'customImage' => $gallery[0] ?? $row['thumbnail'],
            'gallery' => $gallery
        ];
    }

    return $result;
}

function shdFetchSiteImagesFromDb(PDO $pdo): array
{
    $rows = $pdo->query("SELECT image_key, title, subtitle, url FROM site_images")->fetchAll();
    $map = [];
    foreach ($rows as $r) {
        $map[$r['image_key']] = [
            'title' => $r['title'],
            'subtitle' => $r['subtitle'],
            'url' => $r['url']
        ];
    }
    return $map;
}

function shdFetchOrdersFromDb(PDO $pdo): array
{
    $orderRows = $pdo->query("SELECT * FROM orders ORDER BY id DESC")->fetchAll();
    $itemRows = $pdo->query("SELECT * FROM order_items ORDER BY id ASC")->fetchAll();

    $itemsByOrder = [];
    foreach ($itemRows as $it) {
        $itemsByOrder[(int)$it['order_id']][] = [
            'productId' => (int)$it['product_id'],
            'name' => $it['product_name'],
            'clientName' => $it['client_name'] ?: $it['product_name'],
            'size' => (int)$it['size_number'],
            'quantity' => (int)$it['quantity'],
            'price' => (float)$it['unit_price']
        ];
    }

    $phaseByStatus = [
        'pending' => 'reserved',
        'confirmed' => 'reserved',
        'shipping' => 'deducted',
        'completed' => 'deducted',
        'cancelled' => 'released',
        'returned' => 'released'
    ];

    $orders = [];
    foreach ($orderRows as $o) {
        $oid = (int)$o['id'];
        $st = $o['order_status'] ?: 'pending';
        $orders[] = [
            'id' => $oid,
            'orderCode' => $o['order_code'],
            'customerName' => $o['customer_name'],
            'customerPhone' => $o['customer_phone'],
            'shippingAddress' => $o['shipping_address'],
            'paymentMethod' => $o['payment_method'] ?: 'COD',
            'paymentStatus' => $o['payment_status'] ?: ($st === 'completed' ? 'paid' : 'unpaid'),
            'carrier' => $o['carrier'] ?? '',
            'trackingCode' => $o['tracking_code'] ?? '',
            'status' => $st,
            'stockPhase' => $o['stock_phase'] ?: ($phaseByStatus[$st] ?? 'reserved'),
            'createdAt' => date('d/m/Y H:i', strtotime($o['created_at'])),
            'totalAmount' => (float)$o['total_amount'],
            'items' => $itemsByOrder[$oid] ?? []
        ];
    }
    return $orders;
}

function shdFetchStockLogsFromDb(PDO $pdo): array
{
    try {
        $rows = $pdo->query("SELECT * FROM stock_logs ORDER BY id DESC LIMIT 300")->fetchAll();
        $logs = [];
        foreach ($rows as $r) {
            $logs[] = [
                'id' => (int)$r['id'],
                'createdAt' => date('d/m/Y H:i', strtotime($r['created_at'])),
                'productId' => (int)$r['product_id'],
                'productName' => $r['product_name'],
                'size' => (int)$r['size_number'],
                'delta' => (int)$r['delta'],
                'reservedDelta' => (int)$r['reserved_delta'],
                'beforePhysical' => (int)$r['before_physical'],
                'afterPhysical' => (int)$r['after_physical'],
                'reason' => $r['reason'],
                'note' => $r['note'] ?? '',
                'actor' => $r['actor'] ?? 'Hệ thống'
            ];
        }
        return $logs;
    } catch (Throwable $e) {
        return [];
    }
}
