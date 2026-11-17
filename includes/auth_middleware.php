<?php
/**
 * Chốt chặn kiểm tra quyền đăng nhập của người dùng và quản trị viên (Auth Middleware)
 */

/**
 * Lấy thông tin người dùng đang đăng nhập hiện tại từ phiên làm việc
 */
function currentUser(): ?array
{
    return $_SESSION['shd_user'] ?? null;
}

/**
 * Kiểm tra người dùng hiện tại đã đăng nhập hay chưa
 */
function isLoggedIn(): bool
{
    return !empty($_SESSION['shd_user']['id']);
}

/**
 * Kiểm tra người dùng hiện tại có phải là quản trị viên (admin) hay không
 */
function isAdmin(): bool
{
    return isLoggedIn() && (($_SESSION['shd_user']['role'] ?? '') === 'admin');
}

/**
 * Bắt buộc người dùng phải đăng nhập mới được truy cập trang cá nhân
 */
function requireClientLogin(): void
{
    if (!isLoggedIn()) {
        setFlash('warning', 'Vui lòng đăng nhập tài khoản để tiếp tục sử dụng tính năng này.');
        redirect('index.php?page=login');
    }
}

/**
 * Bắt buộc phải là tài khoản quản trị viên mới được phép truy cập vào cổng admin.php
 */
function requireAdminAccess(): void
{
    if (!isLoggedIn()) {
        setFlash('warning', 'Vui lòng đăng nhập bằng tài khoản quản trị viên để truy cập hệ thống SHD Admin.');
        redirect('index.php?page=login&redirect=admin');
    }

    if (!isAdmin()) {
        setFlash('error', 'Tài khoản của bạn không có quyền truy cập vào khu vực quản trị viên.');
        redirect('index.php');
    }
}
