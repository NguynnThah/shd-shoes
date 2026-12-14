/**
 * Kho dữ liệu trung tâm 2 tầng chuẩn EGA Sneaker & SHD Admin (assets/js/shd-store-data.js)
 * - Tầng Khách hàng (index.html): Cung cấp ảnh chụp Sneaker thực tế sắc nét, tên thương mại, chọn size 36-44, mã giảm giá EGA Coupon.
 * - Tầng Quản trị (admin.html): Nạp chính xác 100% bảng dữ liệu kiểm kho (21 sản phẩm / 333 đôi / 4 chất liệu / 4 mã đế).
 */

(function (window) {
    'use strict';

    const STORAGE_KEY_PRODUCTS = 'shd_ega_products_v4';
    const STORAGE_KEY_SOLE_IMGS = 'shd_ega_sole_imgs_v4';
    const STORAGE_KEY_SITE_IMGS = 'shd_ega_site_imgs_v4';
    const STORAGE_KEY_CART = 'shd_ega_cart_v4';
    const STORAGE_KEY_ORDERS = 'shd_ega_orders_v4';
    const STORAGE_KEY_STOCK_LOGS = 'shd_ega_stock_logs_v4';
    const STORAGE_KEY_ATTRIBUTES = 'shd_ega_attributes_v5';
    const STORAGE_KEY_INIT_FLAG = 'shd_ega_initialized_v5';

    const ORDER_STATUS_META = {
        pending: { label: 'Chờ xác nhận', badge: 'badge-warning', phase: 'reserved' },
        confirmed: { label: 'Đã xác nhận & Đóng gói', badge: 'badge-info', phase: 'reserved' },
        shipping: { label: 'Đang giao vận chuyển', badge: 'badge-primary', phase: 'deducted' },
        completed: { label: 'Giao thành công', badge: 'badge-success', phase: 'deducted' },
        cancelled: { label: 'Đã hủy', badge: 'badge-danger', phase: 'released' },
        returned: { label: 'Hoàn trả', badge: 'badge-danger', phase: 'released' }
    };

    const DISPLAY_STATUS_META = {
        active: { label: 'Đang bán', badge: 'badge-success' },
        hidden: { label: 'Tạm ẩn', badge: 'badge-warning' },
        discontinued: { label: 'Ngừng bán', badge: 'badge-danger' }
    };

    const MARKETING_TAG_META = {
        '': { label: 'Không nhãn', badge: '' },
        new: { label: 'Mới về', badge: 'badge-info' },
        bestseller: { label: 'Bán chạy', badge: 'badge-primary' },
        sale: { label: 'Sale', badge: 'badge-danger' }
    };

    const STOCK_REASONS = [
        'Nhập hàng mới',
        'Kiểm kê lệch',
        'Hàng lỗi'
    ];

    const CARRIER_OPTIONS = [
        'Giao Hàng Nhanh (GHN)',
        'Giao Hàng Tiết Kiệm (GHTK)',
        'Viettel Post',
        'J&T Express',
        'Tự giao nội thành'
    ];

    // Chế độ kết nối máy chủ PHP + MySQL khi chạy trên hosting (index.php / admin.php)
    const IS_PHP_MODE = window.SHD_APP_MODE === 'php';
    const API_BASE = window.SHD_API_URL || 'api.php';
    const serverState = {
        products: (IS_PHP_MODE && window.SHD_INITIAL_BOOTSTRAP && Array.isArray(window.SHD_INITIAL_BOOTSTRAP.products))
            ? window.SHD_INITIAL_BOOTSTRAP.products
            : null,
        siteImages: (IS_PHP_MODE && window.SHD_INITIAL_BOOTSTRAP && window.SHD_INITIAL_BOOTSTRAP.siteImages)
            ? window.SHD_INITIAL_BOOTSTRAP.siteImages
            : null,
        orders: (IS_PHP_MODE && window.SHD_INITIAL_BOOTSTRAP && Array.isArray(window.SHD_INITIAL_BOOTSTRAP.orders))
            ? window.SHD_INITIAL_BOOTSTRAP.orders
            : null,
        attributes: (IS_PHP_MODE && window.SHD_INITIAL_BOOTSTRAP && window.SHD_INITIAL_BOOTSTRAP.attributes)
            ? window.SHD_INITIAL_BOOTSTRAP.attributes
            : null,
        stockLogs: (IS_PHP_MODE && window.SHD_INITIAL_BOOTSTRAP && Array.isArray(window.SHD_INITIAL_BOOTSTRAP.stockLogs))
            ? window.SHD_INITIAL_BOOTSTRAP.stockLogs
            : null
    };

    async function callApi(action, options) {
        const opts = options || {};
        const url = API_BASE + '?action=' + encodeURIComponent(action) + (opts.query ? ('&' + opts.query) : '');
        const fetchOpts = {
            method: opts.method || 'GET',
            credentials: 'same-origin',
            headers: opts.headers || {}
        };
        if (opts.jsonBody !== undefined) {
            fetchOpts.method = 'POST';
            fetchOpts.headers['Content-Type'] = 'application/json';
            fetchOpts.body = JSON.stringify(opts.jsonBody);
        } else if (opts.formData !== undefined) {
            fetchOpts.method = 'POST';
            fetchOpts.body = opts.formData;
        }
        const res = await fetch(url, fetchOpts);
        const data = await res.json();
        if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Không thể kết nối máy chủ dữ liệu SHD.');
        }
        return data;
    }

    // Cấu hình các hình ảnh tiêu đề (Hero Banner & 4 Banner Bộ sưu tập) trên trang chủ
    const DEFAULT_SITE_IMAGES = {
        heroBanner: {
            title: 'Ảnh tiêu đề chính đầu trang',
            subtitle: 'Hiển thị ở khối mở đầu trang chủ khách hàng',
            url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85'
        },
        collectionSport: {
            title: 'Ảnh bộ sưu tập: Sneaker Thể Thao',
            subtitle: 'Hiển thị ở thẻ bộ sưu tập số 1 trên trang chủ',
            url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80'
        },
        collectionFashion: {
            title: 'Ảnh bộ sưu tập: Sneaker Thời Trang',
            subtitle: 'Hiển thị ở thẻ bộ sưu tập số 2 trên trang chủ',
            url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80'
        },
        collectionGold: {
            title: 'Ảnh bộ sưu tập: Gold & Shimmer',
            subtitle: 'Hiển thị ở thẻ bộ sưu tập số 3 trên trang chủ',
            url: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=700&q=80'
        },
        collectionMint: {
            title: 'Ảnh bộ sưu tập: Phối Màu Mint & Pastel',
            subtitle: 'Hiển thị ở thẻ bộ sưu tập số 4 trên trang chủ',
            url: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=700&q=80'
        }
    };

    // 1. Ghi chú danh mục chuẩn (Dành riêng cho Admin)
    const CATALOG_NOTES = [
        { item: 'Danh mục', info: 'Giày / Sneaker / Thể thao, Thời trang' },
        { item: 'Tên sản phẩm', info: 'Chất liệu + Mã đế + Màu thân + Đế chính + Đế phụ' },
        { item: 'Đế phụ', info: 'Để trống nếu đế chỉ có một màu' },
        { item: 'Size', info: '36–44' },
        { item: 'Mã đế', info: 'MN / DG / CL / LW' },
        { item: 'Màu thân', info: 'Theo màu thân giày' },
        { item: 'Màu đế', info: 'Đế chính: màu nền; Đế phụ: màu phối' },
        { item: 'Ảnh sản phẩm', info: 'Xem sheet ẢNH ĐỐI CHIẾU' },
        { item: 'Tồn kho', info: 'Theo từng size ở sheet DANH MỤC' },
        { item: 'Số lượng hiện có', info: '21 sản phẩm / 333 đôi' }
    ];

    // 2. Bảng 4 mã chất liệu (Dành riêng cho Admin)
    const MATERIAL_CODES = [
        { code: 'PUG', name: 'PU Gloss', surface: 'PU bóng', colors: 'Gold', clientDesc: 'Da PU bóng cao cấp, bề mặt bắt sáng sang trọng và chống bám bụi' },
        { code: 'PUT', name: 'PU Textured', surface: 'PU vân', colors: 'Mint, Purple, Black, Blue, White', clientDesc: 'Da PU vân mịn tự nhiên, giữ phom chuẩn và thoáng khí' },
        { code: 'PUS', name: 'PU Shimmer', surface: 'PU kim tuyến', colors: 'Gold, Silver', clientDesc: 'Bề mặt ánh kim tuyến thời thượng, tạo điểm nhấn nổi bật' },
        { code: 'PVC', name: 'PVC', surface: 'PVC', colors: 'Blue, Green, White', clientDesc: 'Chất liệu PVC dẻo dai, kháng nước nhẹ và cực kỳ dễ vệ sinh' }
    ];

    // 3. Bảng 4 mã đế (Dành riêng cho Admin - Sheet MẪU ĐẾ)
    const SOLE_CODES = [
        { code: 'MN', line: 'Thể thao', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Trắng nguyên khối', identify: 'Đế trắng nguyên khối', note: '', clientDesc: 'Đế thể thao trắng nguyên khối êm nhẹ, tôn dáng năng động' },
        { code: 'DG', line: 'Thể thao', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Đế ghép, khuôn DG', identify: 'Đế ghép, mẫu DG', note: '', clientDesc: 'Đế thể thao đa lớp đàn hồi cao, rãnh chống trượt bám đường tốt' },
        { code: 'CL', line: 'Thể thao', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Đế ghép, khuôn CL', identify: 'Đế ghép, mẫu CL', note: 'Khác khuôn DG', clientDesc: 'Đế thể thao lượn sóng êm ái, hỗ trợ di chuyển cả ngày không mỏi' },
        { code: 'LW', line: 'Thời trang', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Đế thấp', identify: 'Đế thấp', note: '', clientDesc: 'Đế phẳng thời trang thanh lịch, dễ phối quần jeans, kaki hay đồ dạo phố' }
    ];

    // 4. Bảng hướng dẫn Khi kiểm hàng (Dành riêng cho Admin)
    const INSPECTION_RULES = [
        { checkItem: 'Màu thân', method: 'So với ảnh mẫu', applyTo: 'Tất cả', note: '' },
        { checkItem: 'Màu đế', method: 'So màu chính và màu phối', applyTo: 'Đế phối màu', note: '' },
        { checkItem: 'Mẫu đế', method: 'So với sheet MẪU ĐẾ', applyTo: 'MN / DG / CL / LW', note: '' },
        { checkItem: 'Tồn kho', method: 'Kiểm từng size và cập nhật số lượng', applyTo: 'Tất cả', note: '' }
    ];

    // 5. Danh sách mã giảm giá dạng thẻ vé đục lỗ chuẩn EGA Sneaker
    const EGA_COUPONS = [
        {
            code: 'SHDFREESHIP',
            title: 'Miễn phí vận chuyển',
            desc: 'Tự động miễn phí giao hàng toàn quốc cho đơn từ 500.000₫',
            discountType: 'freeship',
            discountValue: 30000,
            minOrder: 500000,
            expiry: '31/12/2026'
        },
        {
            code: 'SHD50K',
            title: 'Giảm ngay 50.000₫',
            desc: 'Áp dụng cho mọi đơn đặt mua giày Sneaker từ 600.000₫',
            discountType: 'fixed',
            discountValue: 50000,
            minOrder: 600000,
            expiry: '31/12/2026'
        },
        {
            code: 'SHDVIP100',
            title: 'Giảm ngay 100.000₫',
            desc: 'Ưu đãi đặc quyền cho đơn hàng từ 1.200.000₫ (Mua từ 2 đôi)',
            discountType: 'fixed',
            discountValue: 100000,
            minOrder: 1200000,
            expiry: '31/12/2026'
        },
        {
            code: 'SHDSPORT10',
            title: 'Ưu đãi giảm 10%',
            desc: 'Giảm 10% tối đa 150.000₫ cho bộ sưu tập Sneaker SHD mới',
            discountType: 'percent',
            discountValue: 10,
            minOrder: 800000,
            expiry: '31/12/2026'
        }
    ];

    // 6. Bảng ánh xạ mã màu thực tế
    const COLOR_MAP = {
        'Gold': { hex: '#D4AF37', hexSecondary: '#FEF08A', labelVi: 'Vàng Gold' },
        'Mint': { hex: '#34D399', hexSecondary: '#A7F3D0', labelVi: 'Xanh Mint' },
        'Purple': { hex: '#A855F7', hexSecondary: '#E9D5FF', labelVi: 'Tím Pastel' },
        'Silver': { hex: '#94A3B8', hexSecondary: '#E2E8F0', labelVi: 'Bạc Ánh Kim' },
        'Blue': { hex: '#2563EB', hexSecondary: '#BFDBFE', labelVi: 'Xanh Dương' },
        'Green': { hex: '#10B981', hexSecondary: '#A7F3D0', labelVi: 'Xanh Lá' },
        'White': { hex: '#FFFFFF', hexSecondary: '#F1F5F9', labelVi: 'Trắng Tinh Khiết' },
        'Black': { hex: '#1E293B', hexSecondary: '#475569', labelVi: 'Đen Cá Tính' },
        'Light Blue': { hex: '#38BDF8', hexSecondary: '#BAE6FD', labelVi: 'Xanh Băng' },
        'Orange': { hex: '#F97316', hexSecondary: '#FED7AA', labelVi: 'Cam Năng Động' },
        'Gray': { hex: '#64748B', hexSecondary: '#CBD5E1', labelVi: 'Xám Trung Tính' },
        'Blue Gray': { hex: '#475569', hexSecondary: '#94A3B8', labelVi: 'Xanh Xám' },
        'Turquoise': { hex: '#14B8A6', hexSecondary: '#99F6E4', labelVi: 'Xanh Ngọc' }
    };

    // Bộ ảnh chụp giày Sneaker studio thực tế độ phân giải cao (Unsplash Curated Sneaker Studio)
    const STUDIO_PHOTOS = {
        gold_1: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85',
        gold_2: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=85',
        gold_3: 'https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=85',
        mint_1: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=85',
        mint_2: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=85',
        purple_1: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=85',
        purple_2: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=85',
        silver_1: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=85',
        blue_1: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=85',
        green_1: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=85',
        white_1: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85',
        white_2: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=85',
        black_1: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=85'
    };

    // 7. Danh sách 21 sản phẩm / 333 đôi khớp chính xác 100% từng con số với bảng kiểm kho
    const INITIAL_PRODUCTS = [
        {
            id: 1,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUG MN Gold White',
            clientName: 'SHD Air Max Gold White Edition',
            material: 'PUG',
            sole: 'MN',
            bodyColor: 'Gold',
            mainSole: 'White',
            subSole: '',
            sizes: { 36: 0, 37: 0, 38: 0, 39: 0, 40: 11, 41: 10, 42: 10, 43: 15, 44: 0 },
            note: 'Đế trắng nguyên khối',
            price: 690000,
            originalPrice: 890000,
            isFeatured: true,
            isFlashSale: true,
            soldProgress: 84,
            rating: 4.9,
            reviews: 42,
            checked: true,
            photoUrl: STUDIO_PHOTOS.gold_1,
            customImage: ''
        },
        {
            id: 2,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUG DG Gold Light Blue Orange',
            clientName: 'SHD Velocity Gold Ice Orange',
            material: 'PUG',
            sole: 'DG',
            bodyColor: 'Gold',
            mainSole: 'Light Blue',
            subSole: 'Orange',
            sizes: { 36: 0, 37: 0, 38: 12, 39: 14, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 720000,
            originalPrice: 950000,
            isFeatured: true,
            isFlashSale: true,
            soldProgress: 78,
            rating: 4.9,
            reviews: 31,
            checked: true,
            photoUrl: STUDIO_PHOTOS.gold_2,
            customImage: ''
        },
        {
            id: 3,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUG DG Gold White Black',
            clientName: 'SHD Glossy Gold Contrast Black',
            material: 'PUG',
            sole: 'DG',
            bodyColor: 'Gold',
            mainSole: 'White',
            subSole: 'Black',
            sizes: { 36: 8, 37: 19, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 720000,
            originalPrice: 920000,
            isFeatured: true,
            isFlashSale: false,
            soldProgress: 65,
            rating: 4.8,
            reviews: 27,
            checked: true,
            photoUrl: STUDIO_PHOTOS.gold_3,
            customImage: ''
        },
        {
            id: 4,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Mint Light Blue Orange',
            clientName: 'SHD Fresh Mint Sunset Runner',
            material: 'PUT',
            sole: 'DG',
            bodyColor: 'Mint',
            mainSole: 'Light Blue',
            subSole: 'Orange',
            sizes: { 36: 0, 37: 0, 38: 8, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 680000,
            originalPrice: 850000,
            isFeatured: true,
            isFlashSale: true,
            soldProgress: 88,
            rating: 4.9,
            reviews: 19,
            checked: true,
            photoUrl: STUDIO_PHOTOS.mint_1,
            customImage: ''
        },
        {
            id: 5,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Mint White Black',
            clientName: 'SHD Mint Breeze Panda Sole',
            material: 'PUT',
            sole: 'DG',
            bodyColor: 'Mint',
            mainSole: 'White',
            subSole: 'Black',
            sizes: { 36: 0, 37: 9, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 680000,
            originalPrice: 850000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 60,
            rating: 4.8,
            reviews: 16,
            checked: true,
            photoUrl: STUDIO_PHOTOS.mint_2,
            customImage: ''
        },
        {
            id: 6,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Mint White Gray',
            clientName: 'SHD Mint Cloud Neutral Gray',
            material: 'PUT',
            sole: 'DG',
            bodyColor: 'Mint',
            mainSole: 'White',
            subSole: 'Gray',
            sizes: { 36: 5, 37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 680000,
            originalPrice: 850000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 72,
            rating: 4.7,
            reviews: 14,
            checked: true,
            photoUrl: STUDIO_PHOTOS.mint_1,
            customImage: ''
        },
        {
            id: 7,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Purple White Black',
            clientName: 'SHD Violet Pulse Black Trim',
            material: 'PUT',
            sole: 'DG',
            bodyColor: 'Purple',
            mainSole: 'White',
            subSole: 'Black',
            sizes: { 36: 0, 37: 0, 38: 3, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 680000,
            originalPrice: 850000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 81,
            rating: 4.9,
            reviews: 22,
            checked: true,
            photoUrl: STUDIO_PHOTOS.purple_1,
            customImage: ''
        },
        {
            id: 8,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Purple White Gray',
            clientName: 'SHD Lavender Mist Soft Gray',
            material: 'PUT',
            sole: 'DG',
            bodyColor: 'Purple',
            mainSole: 'White',
            subSole: 'Gray',
            sizes: { 36: 0, 37: 4, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 680000,
            originalPrice: 850000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 74,
            rating: 4.8,
            reviews: 18,
            checked: true,
            photoUrl: STUDIO_PHOTOS.purple_2,
            customImage: ''
        },
        {
            id: 9,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT CL Mint White Blue',
            clientName: 'SHD Wave CL Mint Cobalt',
            material: 'PUT',
            sole: 'CL',
            bodyColor: 'Mint',
            mainSole: 'White',
            subSole: 'Blue',
            sizes: { 36: 0, 37: 0, 38: 0, 39: 6, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: 'Khuôn CL, khác DG',
            price: 710000,
            originalPrice: 890000,
            isFeatured: true,
            isFlashSale: false,
            soldProgress: 69,
            rating: 4.9,
            reviews: 25,
            checked: true,
            photoUrl: STUDIO_PHOTOS.mint_2,
            customImage: ''
        },
        {
            id: 10,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT CL Purple White Blue',
            clientName: 'SHD Wave CL Purple Royal',
            material: 'PUT',
            sole: 'CL',
            bodyColor: 'Purple',
            mainSole: 'White',
            subSole: 'Blue',
            sizes: { 36: 0, 37: 0, 38: 0, 39: 3, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: 'Khuôn CL, khác DG',
            price: 710000,
            originalPrice: 890000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 77,
            rating: 4.8,
            reviews: 15,
            checked: true,
            photoUrl: STUDIO_PHOTOS.purple_1,
            customImage: ''
        },
        {
            id: 11,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Gold White Black',
            clientName: 'SHD Shimmer Star Gold Black',
            material: 'PUS',
            sole: 'DG',
            bodyColor: 'Gold',
            mainSole: 'White',
            subSole: 'Black',
            sizes: { 36: 0, 37: 0, 38: 9, 39: 25, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 750000,
            originalPrice: 980000,
            isFeatured: true,
            isFlashSale: true,
            soldProgress: 91,
            rating: 5.0,
            reviews: 39,
            checked: true,
            photoUrl: STUDIO_PHOTOS.gold_1,
            customImage: ''
        },
        {
            id: 12,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Gold White Gray',
            clientName: 'SHD Shimmer Star Gold Platinum',
            material: 'PUS',
            sole: 'DG',
            bodyColor: 'Gold',
            mainSole: 'White',
            subSole: 'Gray',
            sizes: { 36: 0, 37: 15, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 750000,
            originalPrice: 980000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 64,
            rating: 4.9,
            reviews: 21,
            checked: true,
            photoUrl: STUDIO_PHOTOS.gold_3,
            customImage: ''
        },
        {
            id: 13,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Silver White Black',
            clientName: 'SHD Metallic Silver Carbon',
            material: 'PUS',
            sole: 'DG',
            bodyColor: 'Silver',
            mainSole: 'White',
            subSole: 'Black',
            sizes: { 36: 0, 37: 0, 38: 1, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 750000,
            originalPrice: 980000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 95,
            rating: 4.9,
            reviews: 28,
            checked: true,
            photoUrl: STUDIO_PHOTOS.silver_1,
            customImage: ''
        },
        {
            id: 14,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Silver White Gray',
            clientName: 'SHD Metallic Silver Pure',
            material: 'PUS',
            sole: 'DG',
            bodyColor: 'Silver',
            mainSole: 'White',
            subSole: 'Gray',
            sizes: { 36: 0, 37: 1, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 750000,
            originalPrice: 980000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 94,
            rating: 4.8,
            reviews: 19,
            checked: true,
            photoUrl: STUDIO_PHOTOS.silver_1,
            customImage: ''
        },
        {
            id: 15,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG Blue Light Blue Orange',
            clientName: 'SHD Hydro Cobalt Blaze',
            material: 'PVC',
            sole: 'DG',
            bodyColor: 'Blue',
            mainSole: 'Light Blue',
            subSole: 'Orange',
            sizes: { 36: 0, 37: 15, 38: 3, 39: 8, 40: 5, 41: 5, 42: 0, 43: 4, 44: 4 },
            note: '',
            price: 650000,
            originalPrice: 820000,
            isFeatured: true,
            isFlashSale: true,
            soldProgress: 86,
            rating: 5.0,
            reviews: 54,
            checked: true,
            photoUrl: STUDIO_PHOTOS.blue_1,
            customImage: ''
        },
        {
            id: 16,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG Green Light Blue Orange',
            clientName: 'SHD Emerald Trail Blaze',
            material: 'PVC',
            sole: 'DG',
            bodyColor: 'Green',
            mainSole: 'Light Blue',
            subSole: 'Orange',
            sizes: { 36: 0, 37: 1, 38: 4, 39: 5, 40: 0, 41: 2, 42: 2, 43: 3, 44: 3 },
            note: '',
            price: 650000,
            originalPrice: 820000,
            isFeatured: true,
            isFlashSale: false,
            soldProgress: 75,
            rating: 4.9,
            reviews: 33,
            checked: true,
            photoUrl: STUDIO_PHOTOS.green_1,
            customImage: ''
        },
        {
            id: 17,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG White Orange Blue Gray',
            clientName: 'SHD White Solar Horizon',
            material: 'PVC',
            sole: 'DG',
            bodyColor: 'White',
            mainSole: 'Orange',
            subSole: 'Blue Gray',
            sizes: { 36: 0, 37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 3, 43: 3, 44: 5 },
            note: '',
            price: 650000,
            originalPrice: 820000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 70,
            rating: 4.8,
            reviews: 24,
            checked: true,
            photoUrl: STUDIO_PHOTOS.white_1,
            customImage: ''
        },
        {
            id: 18,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG White Turquoise Black',
            clientName: 'SHD White Aqua Core',
            material: 'PVC',
            sole: 'DG',
            bodyColor: 'White',
            mainSole: 'Turquoise',
            subSole: 'Black',
            sizes: { 36: 7, 37: 3, 38: 2, 39: 2, 40: 0, 41: 6, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 650000,
            originalPrice: 820000,
            isFeatured: true,
            isFlashSale: true,
            soldProgress: 82,
            rating: 4.9,
            reviews: 36,
            checked: true,
            photoUrl: STUDIO_PHOTOS.white_2,
            customImage: ''
        },
        {
            id: 19,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thời trang',
            name: 'PUT LW Black White',
            clientName: 'SHD Court Low Classic Black',
            material: 'PUT',
            sole: 'LW',
            bodyColor: 'Black',
            mainSole: 'White',
            subSole: '',
            sizes: { 36: 0, 37: 0, 38: 0, 39: 0, 40: 4, 41: 8, 42: 4, 43: 4, 44: 0 },
            note: 'Đế thấp',
            price: 620000,
            originalPrice: 790000,
            isFeatured: true,
            isFlashSale: false,
            soldProgress: 79,
            rating: 4.9,
            reviews: 48,
            checked: true,
            photoUrl: STUDIO_PHOTOS.black_1,
            customImage: ''
        },
        {
            id: 20,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thời trang',
            name: 'PUT LW Blue White',
            clientName: 'SHD Court Low Navy White',
            material: 'PUT',
            sole: 'LW',
            bodyColor: 'Blue',
            mainSole: 'White',
            subSole: '',
            sizes: { 36: 5, 37: 8, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: 'Đế thấp',
            price: 620000,
            originalPrice: 790000,
            isFeatured: false,
            isFlashSale: false,
            soldProgress: 73,
            rating: 4.8,
            reviews: 29,
            checked: true,
            photoUrl: STUDIO_PHOTOS.blue_1,
            customImage: ''
        },
        {
            id: 21,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thời trang',
            name: 'PUT LW White White',
            clientName: 'SHD Court Low Triple White',
            material: 'PUT',
            sole: 'LW',
            bodyColor: 'White',
            mainSole: 'White',
            subSole: '',
            sizes: { 36: 0, 37: 0, 38: 0, 39: 0, 40: 4, 41: 4, 42: 5, 43: 4, 44: 0 },
            note: 'Đế thấp',
            price: 620000,
            originalPrice: 790000,
            isFeatured: true,
            isFlashSale: false,
            soldProgress: 89,
            rating: 5.0,
            reviews: 62,
            checked: true,
            photoUrl: STUDIO_PHOTOS.white_1,
            customImage: ''
        }
    ];

    function getDefaultAttributes() {
        return {
            materials: JSON.parse(JSON.stringify(MATERIAL_CODES)),
            soles: SOLE_CODES.map(function (s) {
                const defaultImg = s.code === 'MN' ? STUDIO_PHOTOS.white_1
                    : (s.code === 'DG' ? STUDIO_PHOTOS.gold_2
                        : (s.code === 'CL' ? STUDIO_PHOTOS.mint_2 : STUDIO_PHOTOS.black_1));
                return Object.assign({ imageUrl: defaultImg }, s);
            }),
            colors: Object.keys(COLOR_MAP).map(function (k) {
                return { key: k, labelVi: COLOR_MAP[k].labelVi, hex: COLOR_MAP[k].hex };
            }),
            styles: ['Thể thao', 'Thời trang'],
            sizes: [36, 37, 38, 39, 40, 41, 42, 43, 44]
        };
    }

    function normalizeAttributes(raw) {
        const def = getDefaultAttributes();
        const a = Object.assign({}, def, raw || {});
        a.materials = Array.isArray(a.materials) && a.materials.length > 0 ? a.materials : def.materials;
        a.soles = Array.isArray(a.soles) && a.soles.length > 0 ? a.soles : def.soles;
        a.colors = Array.isArray(a.colors) && a.colors.length > 0 ? a.colors : def.colors;
        a.styles = Array.isArray(a.styles) && a.styles.length > 0 ? a.styles : def.styles;
        const sizeList = Array.isArray(a.sizes) && a.sizes.length > 0 ? a.sizes : def.sizes;
        a.sizes = Array.from(new Set(sizeList.map(Number).filter(function (n) { return Number.isFinite(n) && n > 0; })))
            .sort(function (x, y) { return x - y; });
        return a;
    }

    function getAttributes() {
        if (IS_PHP_MODE && serverState.attributes) {
            return normalizeAttributes(serverState.attributes);
        }
        try {
            const raw = localStorage.getItem(STORAGE_KEY_ATTRIBUTES);
            if (raw) {
                return normalizeAttributes(JSON.parse(raw));
            }
        } catch (e) {}
        const def = getDefaultAttributes();
        localStorage.setItem(STORAGE_KEY_ATTRIBUTES, JSON.stringify(def));
        return def;
    }

    function saveAttributes(attrs) {
        const normalized = normalizeAttributes(attrs);
        if (IS_PHP_MODE) {
            serverState.attributes = normalized;
            return normalized;
        }
        localStorage.setItem(STORAGE_KEY_ATTRIBUTES, JSON.stringify(normalized));
        return normalized;
    }

    function getSizes() {
        return getAttributes().sizes;
    }

    function getColorMap() {
        const map = {};
        getAttributes().colors.forEach(function (c) {
            map[c.key] = { hex: c.hex || '#2E3092', labelVi: c.labelVi || c.key };
        });
        return map;
    }

    function getDynamicCatalogNotes(productsList) {
        const attrs = getAttributes();
        const activeProds = (productsList || getProducts()).filter(function (p) { return !p.isArchived; });
        const totalPairs = activeProds.reduce(function (sum, p) { return sum + getProductTotalStock(p); }, 0);
        const minSz = attrs.sizes.length > 0 ? attrs.sizes[0] : 36;
        const maxSz = attrs.sizes.length > 0 ? attrs.sizes[attrs.sizes.length - 1] : 44;
        return [
            { item: 'Danh mục & Phong cách', info: 'Giày / Sneaker / ' + attrs.styles.join(', ') },
            { item: 'Công thức mã sản phẩm', info: 'Chất liệu + Mã đế + Màu thân + Đế chính + Đế phụ' },
            { item: 'Đế phụ', info: 'Để trống nếu đế chỉ có một màu' },
            { item: 'Dải Size đang áp dụng', info: minSz + '–' + maxSz + ' (' + attrs.sizes.length + ' cỡ linh hoạt)' },
            { item: 'Danh sách mã chất liệu', info: attrs.materials.map(function (m) { return m.code; }).join(' / ') },
            { item: 'Danh sách mã đế', info: attrs.soles.map(function (s) { return s.code; }).join(' / ') },
            { item: 'Màu sắc đang cấu hình', info: attrs.colors.length + ' màu sắc (có thể thêm mới tự do)' },
            { item: 'Quy mô kho hiện tại', info: activeProds.length + ' mẫu đang quản lý / ' + totalPairs + ' đôi vật lý' }
        ];
    }

    function createEmptySizeMap(sizesList) {
        const obj = {};
        (sizesList || getSizes()).forEach(function (sz) { obj[sz] = 0; });
        return obj;
    }

    function getAllSizeKeysForProduct(product) {
        const set = new Set(getSizes());
        if (product && product.sizes) {
            Object.keys(product.sizes).forEach(function (k) {
                const n = Number(k);
                if (Number.isFinite(n) && n > 0) set.add(n);
            });
        }
        if (product && product.reservedSizes) {
            Object.keys(product.reservedSizes).forEach(function (k) {
                const n = Number(k);
                if (Number.isFinite(n) && n > 0) set.add(n);
            });
        }
        return Array.from(set).sort(function (a, b) { return a - b; });
    }

    function normalizeProduct(product) {
        const p = Object.assign({}, product);
        const price = Number(p.price || 680000);
        const originalPrice = Number(p.originalPrice || Math.round(price * 1.25 / 10000) * 10000);
        const defaultCost = Math.round((price * 0.58) / 10000) * 10000;

        p.sku = p.sku && String(p.sku).trim() !== ''
            ? String(p.sku).trim()
            : ('SHD-' + String(p.id || 0).padStart(3, '0'));
        p.price = price;
        p.originalPrice = originalPrice;
        p.costPrice = (p.costPrice !== undefined && p.costPrice !== null && p.costPrice !== '')
            ? Number(p.costPrice)
            : defaultCost;
        p.displayStatus = p.displayStatus && DISPLAY_STATUS_META[p.displayStatus] ? p.displayStatus : 'active';
        p.isArchived = Boolean(p.isArchived);
        if (p.marketingTag === undefined || p.marketingTag === null) {
            p.marketingTag = p.isFlashSale ? 'sale' : (p.isFeatured ? 'bestseller' : 'new');
        }

        const allKeys = getAllSizeKeysForProduct(p);
        const normSizes = {};
        const normReserved = {};
        allKeys.forEach(function (sz) {
            normSizes[sz] = Math.max(0, Number((p.sizes && p.sizes[sz]) || 0));
            normReserved[sz] = Math.max(0, Number((p.reservedSizes && p.reservedSizes[sz]) || 0));
        });
        p.sizes = normSizes;
        p.reservedSizes = normReserved;
        return p;
    }

    function normalizeOrder(order) {
        const o = Object.assign({}, order);
        const st = ORDER_STATUS_META[o.status] ? o.status : 'pending';
        o.status = st;
        o.stockPhase = o.stockPhase || ORDER_STATUS_META[st].phase;
        o.paymentMethod = o.paymentMethod || 'COD';
        o.paymentStatus = o.paymentStatus || (st === 'completed' ? 'paid' : 'unpaid');
        o.carrier = o.carrier || '';
        o.trackingCode = o.trackingCode || '';
        o.items = Array.isArray(o.items) ? o.items : [];
        return o;
    }

    function getSizeStockBreakdown(product, sz) {
        const physical = Math.max(0, Number((product.sizes && product.sizes[sz]) || 0));
        const reserved = Math.max(0, Number((product.reservedSizes && product.reservedSizes[sz]) || 0));
        const available = Math.max(0, physical - reserved);
        return { physical: physical, reserved: reserved, available: available };
    }

    function getProductTotalStock(product) {
        let sum = 0;
        getAllSizeKeysForProduct(product).forEach(function (sz) {
            sum += Math.max(0, Number((product.sizes && product.sizes[sz]) || 0));
        });
        return sum;
    }

    function getProductReservedTotal(product) {
        let sum = 0;
        getAllSizeKeysForProduct(product).forEach(function (sz) {
            sum += Math.max(0, Number((product.reservedSizes && product.reservedSizes[sz]) || 0));
        });
        return sum;
    }

    function getProductAvailableTotal(product) {
        let sum = 0;
        getAllSizeKeysForProduct(product).forEach(function (sz) {
            sum += getSizeStockBreakdown(product, sz).available;
        });
        return sum;
    }

    function getAvailableSizesForClient(product) {
        return getSizes().map(function (sz) {
            const info = getSizeStockBreakdown(product, sz);
            return {
                size: sz,
                available: info.available > 0
            };
        });
    }

    /**
     * Trả về danh sách nhiều ảnh (Album Gallery) của một mẫu giày
     */
    function getProductGallery(product) {
        const list = [];
        if (Array.isArray(product.gallery) && product.gallery.length > 0) {
            product.gallery.forEach(function (img) {
                if (img && String(img).trim() !== '' && !list.includes(img)) {
                    list.push(img);
                }
            });
        }
        if (product.customImage && product.customImage.trim() !== '' && !list.includes(product.customImage)) {
            list.unshift(product.customImage);
        }
        if (product.photoUrl && product.photoUrl.trim() !== '' && !list.includes(product.photoUrl)) {
            list.push(product.photoUrl);
        }
        // Bổ sung tự động 2 góc chụp phụ mặc định nếu sản phẩm mới chỉ có 1 ảnh để khách xem được nhiều góc
        const fallbackAngles = [
            STUDIO_PHOTOS.white_2,
            STUDIO_PHOTOS.gold_2,
            STUDIO_PHOTOS.mint_2
        ];
        for (let i = 0; i < fallbackAngles.length && list.length < 3; i++) {
            if (!list.includes(fallbackAngles[i])) {
                list.push(fallbackAngles[i]);
            }
        }
        return list;
    }

    /**
     * Trả về ảnh bìa chính của sản phẩm giày
     */
    function renderShoeSvgDataUri(product) {
        const gallery = getProductGallery(product);
        return gallery[0] || STUDIO_PHOTOS.white_1;
    }

    /**
     * Lấy cấu hình hình ảnh tiêu đề & banner trên trang chủ
     */
    function getSiteImages() {
        if (IS_PHP_MODE && serverState.siteImages) {
            return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_SITE_IMAGES)), serverState.siteImages);
        }
        try {
            const raw = localStorage.getItem(STORAGE_KEY_SITE_IMGS);
            if (raw) {
                const parsed = JSON.parse(raw);
                return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_SITE_IMAGES)), parsed);
            }
        } catch (e) {}
        return JSON.parse(JSON.stringify(DEFAULT_SITE_IMAGES));
    }

    /**
     * Lưu cấu hình hình ảnh tiêu đề & banner
     */
    function saveSiteImages(siteImgs) {
        if (IS_PHP_MODE) {
            serverState.siteImages = siteImgs;
            return;
        }
        localStorage.setItem(STORAGE_KEY_SITE_IMGS, JSON.stringify(siteImgs));
    }

    function renderSoleMoldSvgDataUri(soleCode) {
        const customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_SOLE_IMGS) || '{}');
        if (customMap[soleCode]) {
            return customMap[soleCode];
        }
        const foundSole = getAttributes().soles.find(function (s) { return s.code === soleCode; });
        if (foundSole && foundSole.imageUrl) {
            return foundSole.imageUrl;
        }
        if (soleCode === 'MN') return STUDIO_PHOTOS.white_1;
        if (soleCode === 'DG') return STUDIO_PHOTOS.gold_2;
        if (soleCode === 'CL') return STUDIO_PHOTOS.mint_2;
        return STUDIO_PHOTOS.black_1;
    }

    function buildSeedProducts() {
        const list = JSON.parse(JSON.stringify(INITIAL_PRODUCTS)).map(normalizeProduct);
        // Đồng bộ giữ chỗ mặc định cho đơn chờ xác nhận mẫu SHD-261202 (Tồn vật lý vẫn giữ nguyên đúng 333 đôi)
        const p1 = list.find(function (x) { return x.id === 1; });
        const p21 = list.find(function (x) { return x.id === 21; });
        if (p1) p1.reservedSizes[41] = 1;
        if (p21) p21.reservedSizes[42] = 1;
        return list;
    }

    function getProducts() {
        if (IS_PHP_MODE && Array.isArray(serverState.products)) {
            return serverState.products.map(normalizeProduct);
        }
        try {
            const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
            const isInit = localStorage.getItem(STORAGE_KEY_INIT_FLAG) === '1';
            if (raw) {
                const parsed = JSON.parse(raw);
                // Không còn ép >= 21 mẫu: hỗ trợ thêm hoặc xóa/lưu trữ tự do số lượng bất kỳ
                if (Array.isArray(parsed) && (isInit || parsed.length > 0)) {
                    if (!isInit) localStorage.setItem(STORAGE_KEY_INIT_FLAG, '1');
                    return parsed.map(normalizeProduct);
                }
            }
        } catch (e) {}
        const seeded = buildSeedProducts();
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(seeded));
        localStorage.setItem(STORAGE_KEY_INIT_FLAG, '1');
        return seeded;
    }

    function saveProducts(products) {
        const normalized = products.map(normalizeProduct);
        if (IS_PHP_MODE) {
            serverState.products = normalized;
            return;
        }
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(normalized));
        localStorage.setItem(STORAGE_KEY_INIT_FLAG, '1');
    }

    function getInitialStockLogs() {
        return [
            {
                id: 2,
                createdAt: '14/12/2026 09:15',
                productId: 1,
                productName: 'PUG MN Gold White',
                size: 41,
                delta: 0,
                reservedDelta: 1,
                beforePhysical: 10,
                afterPhysical: 10,
                reason: 'Đơn hàng mới (giữ chỗ)',
                note: 'Tự động giữ chỗ cho đơn SHD-261202',
                actor: 'Hệ thống'
            },
            {
                id: 1,
                createdAt: '14/12/2026 09:15',
                productId: 21,
                productName: 'PUT LW White White',
                size: 42,
                delta: 0,
                reservedDelta: 1,
                beforePhysical: 5,
                afterPhysical: 5,
                reason: 'Đơn hàng mới (giữ chỗ)',
                note: 'Tự động giữ chỗ cho đơn SHD-261202',
                actor: 'Hệ thống'
            }
        ];
    }

    function getStockLogs() {
        if (IS_PHP_MODE && Array.isArray(serverState.stockLogs)) {
            return serverState.stockLogs;
        }
        try {
            const raw = localStorage.getItem(STORAGE_KEY_STOCK_LOGS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (e) {}
        const seed = getInitialStockLogs();
        localStorage.setItem(STORAGE_KEY_STOCK_LOGS, JSON.stringify(seed));
        return seed;
    }

    function saveStockLogs(logs) {
        if (IS_PHP_MODE) {
            serverState.stockLogs = logs;
            return;
        }
        localStorage.setItem(STORAGE_KEY_STOCK_LOGS, JSON.stringify(logs));
    }

    function appendStockLog(entry) {
        const logs = getStockLogs();
        const item = Object.assign({
            id: Date.now() + Math.floor(Math.random() * 1000),
            createdAt: new Date().toLocaleString('vi-VN'),
            productId: 0,
            productName: '',
            size: 0,
            delta: 0,
            reservedDelta: 0,
            beforePhysical: 0,
            afterPhysical: 0,
            reason: 'Nhập hàng mới',
            note: '',
            actor: 'Quản trị viên'
        }, entry || {});
        logs.unshift(item);
        if (logs.length > 300) logs.length = 300;
        saveStockLogs(logs);
        return item;
    }

    function resetToOriginalInventory() {
        localStorage.setItem(STORAGE_KEY_ATTRIBUTES, JSON.stringify(getDefaultAttributes()));
        const seeded = buildSeedProducts();
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(seeded));
        localStorage.setItem(STORAGE_KEY_INIT_FLAG, '1');
        localStorage.removeItem(STORAGE_KEY_SOLE_IMGS);
        localStorage.removeItem(STORAGE_KEY_SITE_IMGS);
        localStorage.removeItem(STORAGE_KEY_ORDERS);
        localStorage.setItem(STORAGE_KEY_STOCK_LOGS, JSON.stringify(getInitialStockLogs()));
        return seeded;
    }

    function toClientViewProduct(product) {
        const dynamicColors = getColorMap();
        const attrs = getAttributes();
        const bodyInfo = dynamicColors[product.bodyColor] || { hex: '#2E3092', labelVi: product.bodyColor };
        const mainSoleInfo = dynamicColors[product.mainSole] || { hex: '#FFFFFF', labelVi: product.mainSole };
        const subSoleInfo = product.subSole
            ? (dynamicColors[product.subSole] || { hex: '#ED1B23', labelVi: product.subSole })
            : null;

        const matObj = attrs.materials.find(function (m) { return m.code === product.material; });
        const soleObj = attrs.soles.find(function (s) { return s.code === product.sole; });

        const swatches = [bodyInfo.hex, mainSoleInfo.hex];
        if (subSoleInfo) swatches.push(subSoleInfo.hex);

        const gallery = getProductGallery(product);

        return {
            id: product.id,
            sku: product.sku || '',
            title: product.clientName || ('Giày Sneaker SHD ' + bodyInfo.labelVi),
            style: product.style,
            isArchived: Boolean(product.isArchived),
            displayStatus: product.isArchived ? 'discontinued' : (product.displayStatus || 'active'),
            marketingTag: product.marketingTag || '',
            bodyColorKey: product.bodyColor,
            colorSummary: 'Phối màu: ' + bodyInfo.labelVi + ' · Đế ' + mainSoleInfo.labelVi + (subSoleInfo ? (' / ' + subSoleInfo.labelVi) : ''),
            swatches: swatches,
            surfaceDesc: matObj ? matObj.clientDesc : 'Bề mặt da cao cấp êm nhẹ, thoáng khí',
            soleDesc: soleObj ? soleObj.clientDesc : 'Đế cao su đàn hồi chống trượt',
            price: product.price || 680000,
            originalPrice: product.originalPrice || 850000,
            isFeatured: Boolean(product.isFeatured),
            isFlashSale: Boolean(product.isFlashSale) || product.marketingTag === 'sale',
            soldProgress: product.soldProgress || 75,
            rating: product.rating || 4.9,
            reviews: product.reviews || 24,
            image: gallery[0],
            gallery: gallery,
            sizes: getAvailableSizesForClient(product)
        };
    }

    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY_CART) || '[]');
        } catch (e) {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(cart));
    }

    function getOrders() {
        if (IS_PHP_MODE && Array.isArray(serverState.orders)) {
            return serverState.orders.map(normalizeOrder);
        }
        try {
            const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed.map(normalizeOrder);
            }
        } catch (e) {}
        const sampleOrders = [
            {
                id: 2,
                orderCode: 'SHD-261202',
                customerName: 'Trần Thị Thu Hà',
                customerPhone: '0912345678',
                shippingAddress: '128 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh',
                paymentMethod: 'Chuyển khoản',
                paymentStatus: 'unpaid',
                carrier: 'Viettel Post',
                trackingCode: '',
                status: 'pending',
                stockPhase: 'reserved',
                createdAt: '14/12/2026 09:15',
                totalAmount: 1310000,
                items: [
                    { productId: 1, name: 'PUG MN Gold White', clientName: 'SHD Air Max Gold White Edition', size: 41, quantity: 1, price: 690000 },
                    { productId: 21, name: 'PUT LW White White', clientName: 'SHD Court Low Triple White', size: 42, quantity: 1, price: 620000 }
                ]
            },
            {
                id: 1,
                orderCode: 'SHD-261101',
                customerName: 'Nguyễn Minh Hoàng',
                customerPhone: '0987654321',
                shippingAddress: '45 Lê Lợi, Quận Hải Châu, TP. Đà Nẵng',
                paymentMethod: 'COD',
                paymentStatus: 'paid',
                carrier: 'Giao Hàng Nhanh (GHN)',
                trackingCode: 'GHN88261101',
                status: 'completed',
                stockPhase: 'deducted',
                createdAt: '16/11/2026 15:30',
                totalAmount: 1410000,
                items: [
                    { productId: 1, name: 'PUG MN Gold White', clientName: 'SHD Air Max Gold White Edition', size: 41, quantity: 1, price: 690000 },
                    { productId: 2, name: 'PUG DG Gold Light Blue Orange', clientName: 'SHD Velocity Gold Ice Orange', size: 39, quantity: 1, price: 720000 }
                ]
            }
        ].map(normalizeOrder);
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(sampleOrders));
        return sampleOrders;
    }

    function saveOrders(orders) {
        const normalized = orders.map(normalizeOrder);
        if (IS_PHP_MODE) {
            serverState.orders = normalized;
            return;
        }
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(normalized));
    }

    function formatVnd(amount) {
        return Number(amount || 0).toLocaleString('vi-VN') + '₫';
    }

    window.SHDStore = {
        IS_PHP_MODE: IS_PHP_MODE,
        callApi: callApi,
        STORAGE_KEYS: {
            PRODUCTS: STORAGE_KEY_PRODUCTS,
            ORDERS: STORAGE_KEY_ORDERS,
            SITE_IMGS: STORAGE_KEY_SITE_IMGS,
            SOLE_IMGS: STORAGE_KEY_SOLE_IMGS,
            STOCK_LOGS: STORAGE_KEY_STOCK_LOGS,
            ATTRIBUTES: STORAGE_KEY_ATTRIBUTES
        },
        ORDER_STATUS_META: ORDER_STATUS_META,
        DISPLAY_STATUS_META: DISPLAY_STATUS_META,
        MARKETING_TAG_META: MARKETING_TAG_META,
        STOCK_REASONS: STOCK_REASONS,
        CARRIER_OPTIONS: CARRIER_OPTIONS,
        CATALOG_NOTES: CATALOG_NOTES,
        MATERIAL_CODES: MATERIAL_CODES,
        SOLE_CODES: SOLE_CODES,
        INSPECTION_RULES: INSPECTION_RULES,
        EGA_COUPONS: EGA_COUPONS,
        COLOR_MAP: COLOR_MAP,
        getAttributes: getAttributes,
        saveAttributes: saveAttributes,
        getSizes: getSizes,
        getColorMap: getColorMap,
        getDynamicCatalogNotes: getDynamicCatalogNotes,
        getAllSizeKeysForProduct: getAllSizeKeysForProduct,
        normalizeProduct: normalizeProduct,
        normalizeOrder: normalizeOrder,
        getSizeStockBreakdown: getSizeStockBreakdown,
        getProducts: getProducts,
        saveProducts: saveProducts,
        resetToOriginalInventory: resetToOriginalInventory,
        getProductTotalStock: getProductTotalStock,
        getProductReservedTotal: getProductReservedTotal,
        getProductAvailableTotal: getProductAvailableTotal,
        getProductGallery: getProductGallery,
        getSiteImages: getSiteImages,
        saveSiteImages: saveSiteImages,
        toClientViewProduct: toClientViewProduct,
        renderShoeSvgDataUri: renderShoeSvgDataUri,
        renderSoleMoldSvgDataUri: renderSoleMoldSvgDataUri,
        getCart: getCart,
        saveCart: saveCart,
        getOrders: getOrders,
        saveOrders: saveOrders,
        getStockLogs: getStockLogs,
        saveStockLogs: saveStockLogs,
        appendStockLog: appendStockLog,
        formatVnd: formatVnd
    };
})(window);
