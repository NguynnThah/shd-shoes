<?php
/**
 * Khung đầu trang hệ thống quản trị SHD Admin theo mẫu quản trị SHD (views/admin/layouts/header.php)
 */
$adminUser = currentUser();
$flashMsg = getFlash();
?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($pageTitle ?? 'SHD Admin - Hệ thống quản trị SHD Admin') ?></title>
    <link rel="stylesheet" href="assets/css/main.css">
    <link rel="stylesheet" href="assets/css/admin.css">
    <link rel="stylesheet" href="assets/css/responsive.css">
</head>
<body class="admin-body">
    <div class="admin-wrapper">
        <?php require ROOT_PATH . '/views/admin/layouts/sidebar.php'; ?>

        <div class="admin-main">
            <header class="admin-topbar">
                <div style="display:flex; align-items:center; gap:14px;">
                    <button type="button" class="btn btn-sm btn-outline" id="shdAdminToggleBtn">Menu</button>
                    <strong style="color:var(--shd-primary); font-size:1.02rem;">Hệ thống quản trị thương mại điện tử SHD </strong>
                </div>

                <div style="display:flex; align-items:center; gap:14px;">
                    <a href="index.php" class="btn btn-sm btn-outline" target="_blank">Xem cửa hàng khách</a>
                    <span style="font-size:0.9rem; font-weight:600; color:var(--shd-text);">
                        Quản trị: <?= e($adminUser['full_name'] ?? 'Admin') ?>
                    </span>
                    <a href="index.php?page=logout" class="btn btn-sm btn-accent">Đăng xuất</a>
                </div>
            </header>

            <main class="admin-content">
                <?php if ($flashMsg): ?>
                    <div class="flash-banner flash-<?= e($flashMsg['type']) ?>" style="margin-top:0; margin-bottom:20px;">
                        <span><?= e($flashMsg['message']) ?></span>
                    </div>
                <?php endif; ?>
