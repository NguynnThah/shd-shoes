<?php
/**
 * Các hàm nạp dữ liệu trực tiếp từ MySQL cho giao diện SHD Shoes (includes/store_bootstrap.php)
 * Dùng chung cho index.php, admin.php và api.php để đảm bảo đồng bộ tuyệt đối
 */

/**
 * Truy vấn danh sách sản phẩm kèm ma trận size 36-44 và album nhiều hình ảnh từ MySQL
 */
function shdFetchProductsFromDb(PDO $pdo, bool $forClientOnly = false): array
{
    $prodRows = $pdo->query("SELECT * FROM products WHERE status = 1 ORDER BY id ASC")->fetchAll();
    $varRows = $pdo->query("SELECT product_id, size_number, stock_qty FROM product_variants")->fetchAll();

    $sizeMap = [];
    foreach ($varRows as $vr) {
        $sizeMap[(int)$vr['product_id']][(int)$vr['size_number']] = (int)$vr['stock_qty'];
    }

    $result = [];
    foreach ($prodRows as $row) {
        $pid = (int)$row['id'];
        $sizes = [];
        for ($sz = 36; $sz <= 44; $sz++) {
            $qty = $sizeMap[$pid][$sz] ?? 0;
            $sizes[$sz] = $forClientOnly ? ($qty > 0 ? 1 : 0) : $qty;
        }

        $gallery = [];
        if (!empty($row['gallery_json'])) {
            $decoded = json_decode($row['gallery_json'], true);
            if (is_array($decoded)) {
                $gallery = array_values(array_filter($decoded, fn($u) => is_string($u) && trim($u) !== ''));
            }
        }
        if (empty($gallery) && !empty($row['thumbnail'])) {
            $gallery = [$row['thumbnail']];
        }

        $result[] = [
            'id' => $pid,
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
            'note' => $forClientOnly ? '' : ($row['note'] ?? ''),
            'price' => (float)$row['sale_price'],
            'originalPrice' => (float)$row['original_price'],
            'isFeatured' => (int)$row['is_featured'] === 1,
            'isFlashSale' => (int)$row['is_flash_sale'] === 1,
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

/**
 * Truy vấn danh sách 5 hình ảnh tiêu đề & bộ sưu tập từ bảng site_images
 */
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

/**
 * Truy vấn danh sách đơn hàng kèm chi tiết đôi giày cho trang quản trị
 */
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

    $orders = [];
    foreach ($orderRows as $o) {
        $oid = (int)$o['id'];
        $orders[] = [
            'id' => $oid,
            'orderCode' => $o['order_code'],
            'customerName' => $o['customer_name'],
            'customerPhone' => $o['customer_phone'],
            'shippingAddress' => $o['shipping_address'],
            'paymentMethod' => strtoupper($o['payment_method'] ?: 'COD'),
            'status' => $o['order_status'],
            'createdAt' => date('d/m/Y H:i', strtotime($o['created_at'])),
            'totalAmount' => (float)$o['total_amount'],
            'items' => $itemsByOrder[$oid] ?? []
        ];
    }
    return $orders;
}
