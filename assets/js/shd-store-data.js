/**
 * Kho dữ liệu trung tâm 2 tầng của hệ thống website bán giày SHD (assets/js/shd-store-data.js)
 * - Tầng Khách hàng (index.html): Chỉ hiển thị mẫu giày, màu sắc thân thiện, chọn size 36-44 và thông tin cơ bản.
 * - Tầng Quản trị (admin.html): Nạp chính xác 100% bảng dữ liệu kiểm kho (21 mẫu giày / 333 đôi / 4 chất liệu / 4 mã đế).
 */

(function (window) {
    'use strict';

    const STORAGE_KEY_PRODUCTS = 'shd_ghpages_products_v2';
    const STORAGE_KEY_SOLE_IMGS = 'shd_ghpages_sole_imgs_v2';
    const STORAGE_KEY_CART = 'shd_ghpages_cart_v2';
    const STORAGE_KEY_ORDERS = 'shd_ghpages_orders_v2';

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
        { code: 'PUG', name: 'PU Gloss', surface: 'PU bóng', colors: 'Gold', clientDesc: 'Da PU bóng cao cấp, bề mặt bắt sáng sang trọng và dễ vệ sinh' },
        { code: 'PUT', name: 'PU Textured', surface: 'PU vân', colors: 'Mint, Purple, Black, Blue, White', clientDesc: 'Da PU vân mịn tự nhiên, giữ form chuẩn và chống nhăn hiệu quả' },
        { code: 'PUS', name: 'PU Shimmer', surface: 'PU kim tuyến', colors: 'Gold, Silver', clientDesc: 'Bề mặt ánh kim tuyến nổi bật, trẻ trung và thu hút mọi ánh nhìn' },
        { code: 'PVC', name: 'PVC', surface: 'PVC', colors: 'Blue, Green, White', clientDesc: 'Chất liệu PVC dẻo dai, kháng nước nhẹ và bền bỉ khi vận động' }
    ];

    // 3. Bảng 4 mã khuôn đế (Dành riêng cho Admin - Sheet MẪU ĐẾ)
    const SOLE_CODES = [
        { code: 'MN', line: 'Thể thao', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Trắng nguyên khối', identify: 'Đế trắng nguyên khối', note: '', clientDesc: 'Đế thể thao trắng nguyên khối êm ái, tôn dáng năng động' },
        { code: 'DG', line: 'Thể thao', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Đế ghép, khuôn DG', identify: 'Đế ghép, mẫu DG', note: '', clientDesc: 'Đế thể thao đa lớp đàn hồi cao, phối màu trẻ trung bám đường tốt' },
        { code: 'CL', line: 'Thể thao', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Đế ghép, khuôn CL', identify: 'Đế ghép, mẫu CL', note: 'Khác khuôn DG', clientDesc: 'Đế thể thao lượn sóng êm nhẹ, nâng đỡ bàn chân suốt ngày dài' },
        { code: 'LW', line: 'Thời trang', sheetRef: 'Sheet MẪU ĐẾ', feature: 'Đế thấp', identify: 'Đế thấp', note: '', clientDesc: 'Đế phẳng thời trang thanh lịch, dễ phối đồ đi học, đi làm và dạo phố' }
    ];

    // 4. Bảng hướng dẫn Khi kiểm hàng (Dành riêng cho Admin)
    const INSPECTION_RULES = [
        { checkItem: 'Màu thân', method: 'So với ảnh mẫu', applyTo: 'Tất cả', note: '' },
        { checkItem: 'Màu đế', method: 'So màu chính và màu phối', applyTo: 'Đế phối màu', note: '' },
        { checkItem: 'Mẫu đế', method: 'So với sheet MẪU ĐẾ', applyTo: 'MN / DG / CL / LW', note: '' },
        { checkItem: 'Tồn kho', method: 'Kiểm từng size và cập nhật số lượng', applyTo: 'Tất cả', note: '' }
    ];

    // 5. Bảng màu HEX ánh xạ chuẩn từ tên màu trong kho để vẽ hình minh họa giày tự động
    const COLOR_MAP = {
        'Gold': { fill: '#D4AF37', stroke: '#AA820A', labelVi: 'Vàng Gold' },
        'Mint': { fill: '#6EE7B7', stroke: '#10B981', labelVi: 'Xanh Mint' },
        'Purple': { fill: '#C084FC', stroke: '#7E22CE', labelVi: 'Tím Pastel' },
        'Silver': { fill: '#CBD5E1', stroke: '#64748B', labelVi: 'Bạc Ánh Kim' },
        'Blue': { fill: '#2563EB', stroke: '#1D4ED8', labelVi: 'Xanh Dương' },
        'Green': { fill: '#10B981', stroke: '#047857', labelVi: 'Xanh Lá' },
        'White': { fill: '#FFFFFF', stroke: '#94A3B8', labelVi: 'Trắng Tinh Khiết' },
        'Black': { fill: '#1E293B', stroke: '#0F172A', labelVi: 'Đen Cá Tính' },
        'Light Blue': { fill: '#7DD3FC', stroke: '#0284C7', labelVi: 'Xanh Băng' },
        'Orange': { fill: '#F97316', stroke: '#C2410C', labelVi: 'Cam Năng Động' },
        'Gray': { fill: '#94A3B8', stroke: '#475569', labelVi: 'Xám Trung Tính' },
        'Blue Gray': { fill: '#64748B', stroke: '#334155', labelVi: 'Xanh Xám' },
        'Turquoise': { fill: '#2DD4BF', stroke: '#0D9488', labelVi: 'Xanh Ngọc' }
    };

    // 6. Danh sách 21 sản phẩm / 333 đôi khớp chính xác 100% từng con số với bảng kiểm kho
    const INITIAL_PRODUCTS = [
        {
            id: 1,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUG MN Gold White',
            clientName: 'Giày Sneaker SHD Gold White Classic',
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
            checked: true,
            customImage: ''
        },
        {
            id: 2,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUG DG Gold Light Blue Orange',
            clientName: 'Giày Sneaker SHD Gold Phối Xanh Cam',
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
            checked: true,
            customImage: ''
        },
        {
            id: 3,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUG DG Gold White Black',
            clientName: 'Giày Sneaker SHD Gold Đế Trắng Đen',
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
            checked: true,
            customImage: ''
        },
        {
            id: 4,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Mint Light Blue Orange',
            clientName: 'Giày Sneaker SHD Xanh Mint Phối Cam',
            material: 'PUT',
            sole: 'DG',
            bodyColor: 'Mint',
            mainSole: 'Light Blue',
            subSole: 'Orange',
            sizes: { 36: 0, 37: 0, 38: 8, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: '',
            price: 680000,
            originalPrice: 850000,
            isFeatured: false,
            checked: true,
            customImage: ''
        },
        {
            id: 5,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Mint White Black',
            clientName: 'Giày Sneaker SHD Xanh Mint Trắng Đen',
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
            checked: true,
            customImage: ''
        },
        {
            id: 6,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Mint White Gray',
            clientName: 'Giày Sneaker SHD Xanh Mint Trắng Xám',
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
            checked: true,
            customImage: ''
        },
        {
            id: 7,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Purple White Black',
            clientName: 'Giày Sneaker SHD Tím Pastel Trắng Đen',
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
            checked: true,
            customImage: ''
        },
        {
            id: 8,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT DG Purple White Gray',
            clientName: 'Giày Sneaker SHD Tím Pastel Trắng Xám',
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
            checked: true,
            customImage: ''
        },
        {
            id: 9,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT CL Mint White Blue',
            clientName: 'Giày Sneaker SHD Mint Đế Lượn Xanh',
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
            checked: true,
            customImage: ''
        },
        {
            id: 10,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUT CL Purple White Blue',
            clientName: 'Giày Sneaker SHD Tím Đế Lượn Xanh',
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
            checked: true,
            customImage: ''
        },
        {
            id: 11,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Gold White Black',
            clientName: 'Giày Sneaker SHD Vàng Ánh Kim Đế Đen',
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
            checked: true,
            customImage: ''
        },
        {
            id: 12,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Gold White Gray',
            clientName: 'Giày Sneaker SHD Vàng Ánh Kim Đế Xám',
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
            checked: true,
            customImage: ''
        },
        {
            id: 13,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Silver White Black',
            clientName: 'Giày Sneaker SHD Bạc Kim Tuyến Đế Đen',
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
            checked: true,
            customImage: ''
        },
        {
            id: 14,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PUS DG Silver White Gray',
            clientName: 'Giày Sneaker SHD Bạc Kim Tuyến Đế Xám',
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
            checked: true,
            customImage: ''
        },
        {
            id: 15,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG Blue Light Blue Orange',
            clientName: 'Giày Thể Thao SHD Xanh Dương Phối Cam',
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
            checked: true,
            customImage: ''
        },
        {
            id: 16,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG Green Light Blue Orange',
            clientName: 'Giày Thể Thao SHD Xanh Lá Phối Cam',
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
            checked: true,
            customImage: ''
        },
        {
            id: 17,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG White Orange Blue Gray',
            clientName: 'Giày Thể Thao SHD Trắng Đế Cam Xanh',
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
            checked: true,
            customImage: ''
        },
        {
            id: 18,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thể thao',
            name: 'PVC DG White Turquoise Black',
            clientName: 'Giày Thể Thao SHD Trắng Đế Xanh Ngọc',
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
            checked: true,
            customImage: ''
        },
        {
            id: 19,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thời trang',
            name: 'PUT LW Black White',
            clientName: 'Giày Thời Trang SHD Đen Đế Trắng',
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
            checked: true,
            customImage: ''
        },
        {
            id: 20,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thời trang',
            name: 'PUT LW Blue White',
            clientName: 'Giày Thời Trang SHD Xanh Dương Đế Trắng',
            material: 'PUT',
            sole: 'LW',
            bodyColor: 'Blue',
            mainSole: 'White',
            subSole: '',
            sizes: { 36: 0, 37: 5, 38: 8, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0 },
            note: 'Đế thấp',
            price: 620000,
            originalPrice: 790000,
            isFeatured: false,
            checked: true,
            customImage: ''
        },
        {
            id: 21,
            category: 'Giày',
            shoeType: 'Sneaker',
            style: 'Thời trang',
            name: 'PUT LW White White',
            clientName: 'Giày Thời Trang SHD Trắng Toàn Phần',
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
            checked: true,
            customImage: ''
        }
    ];

    /**
     * Tính tổng số đôi của một mẫu giày từ size 36 đến 44
     */
    function getProductTotalStock(product) {
        let sum = 0;
        for (let sz = 36; sz <= 44; sz++) {
            sum += Number((product.sizes && product.sizes[sz]) || 0);
        }
        return sum;
    }

    /**
     * Trả về danh sách các size đang còn hàng của một mẫu giày (Dùng cho trang Khách hàng)
     */
    function getAvailableSizesForClient(product) {
        const list = [];
        for (let sz = 36; sz <= 44; sz++) {
            const qty = Number((product.sizes && product.sizes[sz]) || 0);
            list.push({
                size: sz,
                available: qty > 0
            });
        }
        return list;
    }

    /**
     * Vẽ tự động hình ảnh đôi giày bằng SVG sắc nét theo đúng màu thân, màu đế chính, màu đế phụ và kiểu đế
     */
    function renderShoeSvgDataUri(product) {
        if (product.customImage && product.customImage.trim() !== '') {
            return product.customImage;
        }

        const bodyInfo = COLOR_MAP[product.bodyColor] || { fill: '#2E3092', stroke: '#1E2068' };
        const mainSoleInfo = COLOR_MAP[product.mainSole] || { fill: '#FFFFFF', stroke: '#CBD5E1' };
        const subSoleInfo = product.subSole
            ? (COLOR_MAP[product.subSole] || { fill: '#ED1B23', stroke: '#C81018' })
            : mainSoleInfo;

        const isLowSole = product.sole === 'LW';
        const isGlossOrShimmer = product.material === 'PUG' || product.material === 'PUS';
        const brandTagColor = (product.bodyColor === 'White' || product.bodyColor === 'Silver' || product.bodyColor === 'Mint')
            ? '#2E3092'
            : '#FFFFFF';

        const solePath = isLowSole
            ? `<rect x="85" y="382" width="430" height="42" rx="14" fill="${mainSoleInfo.fill}" stroke="${mainSoleInfo.stroke}" stroke-width="3"/>`
            : `<path d="M82 380 Q200 392 340 385 Q465 378 522 352 Q536 396 506 426 Q380 442 220 436 Q115 436 80 414 Z" fill="${mainSoleInfo.fill}" stroke="${mainSoleInfo.stroke}" stroke-width="3"/>`;

        const subSoleAccent = product.subSole
            ? `<path d="M95 412 Q250 430 500 414 L492 430 Q250 442 102 426 Z" fill="${subSoleInfo.fill}"/>
               <path d="M140 392 L235 392 L222 412 L130 412 Z" fill="${subSoleInfo.fill}" opacity="0.9"/>`
            : `<line x1="95" y1="406" x2="502" y2="406" stroke="${mainSoleInfo.stroke}" stroke-width="2" opacity="0.5"/>`;

        const shimmerOverlay = isGlossOrShimmer
            ? `<path d="M135 280 Q210 245 290 250" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
               <circle cx="240" cy="310" r="3" fill="#FFFFFF" opacity="0.85"/>
               <circle cx="320" cy="295" r="3.5" fill="#FFFFFF" opacity="0.85"/>
               <circle cx="380" cy="330" r="2.5" fill="#FFFFFF" opacity="0.85"/>`
            : '';

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 520" width="100%" height="100%">
            <defs>
                <linearGradient id="bg_${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#F8F9FC"/>
                    <stop offset="100%" stop-color="#EEF0FA"/>
                </linearGradient>
            </defs>
            <rect width="600" height="520" rx="24" fill="url(#bg_${product.id})"/>
            <path d="M70 150 L195 55 L285 120 L395 35 L515 145" fill="none" stroke="#2E3092" stroke-width="2.5" opacity="0.08"/>
            <ellipse cx="300" cy="442" rx="215" ry="18" fill="#0F172A" opacity="0.1"/>
            <!-- Thân giày -->
            <path d="M102 384 L122 242 Q158 238 198 272 Q242 276 294 208 L354 234 Q418 294 496 314 Q524 324 516 360 Q440 386 310 388 Q180 390 102 384 Z"
                  fill="${bodyInfo.fill}" stroke="${bodyInfo.stroke}" stroke-width="3.5"/>
            <!-- Đường nét ngọn núi SHD trên thân giày -->
            <path d="M195 368 L268 278 L308 324 L352 268 L418 368 Z" fill="#2E3092" opacity="0.22"/>
            ${shimmerOverlay}
            <!-- Dây giày -->
            <line x1="286" y1="228" x2="326" y2="243" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
            <line x1="310" y1="250" x2="350" y2="265" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
            <line x1="334" y1="272" x2="374" y2="287" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
            <!-- Đế chính & Đế phụ -->
            ${solePath}
            ${subSoleAccent}
            <!-- Nhãn thương hiệu SHD -->
            <text x="135" y="346" fill="${brandTagColor}" font-family="Arial, sans-serif" font-weight="900" font-style="italic" font-size="24">SHD</text>
        </svg>`;

        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }

    /**
     * Vẽ hình minh họa 4 mẫu khuôn đế cho bảng MẪU ĐẾ trong Admin
     */
    function renderSoleMoldSvgDataUri(soleCode) {
        const customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_SOLE_IMGS) || '{}');
        if (customMap[soleCode]) {
            return customMap[soleCode];
        }

        let mainColor = '#FFFFFF';
        let subColor = '#CBD5E1';
        let label = 'KHUÔN ĐẾ ' + soleCode;

        if (soleCode === 'MN') {
            mainColor = '#FFFFFF';
            subColor = '#E2E8F0';
            label = 'MN - ĐẾ TRẮNG NGUYÊN KHỐI';
        } else if (soleCode === 'DG') {
            mainColor = '#7DD3FC';
            subColor = '#F97316';
            label = 'DG - ĐẾ GHÉP KHUÔN DG';
        } else if (soleCode === 'CL') {
            mainColor = '#FFFFFF';
            subColor = '#2563EB';
            label = 'CL - ĐẾ GHÉP KHUÔN CL';
        } else if (soleCode === 'LW') {
            mainColor = '#FFFFFF';
            subColor = '#94A3B8';
            label = 'LW - ĐẾ THẤP THỜI TRANG';
        }

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="100%" height="100%">
            <rect width="480" height="220" rx="16" fill="#F8F9FC" stroke="#E2E8F0"/>
            <path d="M55 110 Q240 122 425 98 Q438 135 410 155 Q240 168 55 148 Z" fill="${mainColor}" stroke="#475569" stroke-width="3"/>
            <path d="M65 140 Q240 156 412 142 L405 156 Q240 168 70 152 Z" fill="${subColor}"/>
            <text x="240" y="52" text-anchor="middle" fill="#2E3092" font-family="Arial, sans-serif" font-weight="800" font-size="18">${label}</text>
        </svg>`;

        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }

    /**
     * Đọc danh sách 21 sản phẩm từ localStorage (hoặc khởi tạo từ dữ liệu gốc 333 đôi)
     */
    function getProducts() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed;
                }
            }
        } catch (e) {
            console.warn('Không thể đọc localStorage, dùng dữ liệu mặc định:', e);
        }
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
        return JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
    }

    /**
     * Lưu danh sách sản phẩm vào localStorage
     */
    function saveProducts(products) {
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
    }

    /**
     * Khôi phục về đúng trạng thái gốc 21 sản phẩm / 333 đôi
     */
    function resetToOriginalInventory() {
        localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
        localStorage.removeItem(STORAGE_KEY_SOLE_IMGS);
        return JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
    }

    /**
     * Chuyển đổi một sản phẩm sang định dạng thân thiện cho Khách hàng (ẩn thông số kho nội bộ)
     */
    function toClientViewProduct(product) {
        const bodyLabel = (COLOR_MAP[product.bodyColor] && COLOR_MAP[product.bodyColor].labelVi) || product.bodyColor;
        const mainSoleLabel = (COLOR_MAP[product.mainSole] && COLOR_MAP[product.mainSole].labelVi) || product.mainSole;
        const subSoleLabel = product.subSole
            ? ((COLOR_MAP[product.subSole] && COLOR_MAP[product.subSole].labelVi) || product.subSole)
            : '';

        const matObj = MATERIAL_CODES.find(function (m) { return m.code === product.material; });
        const soleObj = SOLE_CODES.find(function (s) { return s.code === product.sole; });

        return {
            id: product.id,
            title: product.clientName || ('Giày Sneaker SHD ' + bodyLabel),
            style: product.style,
            bodyColorKey: product.bodyColor,
            colorSummary: 'Thân ' + bodyLabel + ' · Đế ' + mainSoleLabel + (subSoleLabel ? (' phối ' + subSoleLabel) : ''),
            surfaceDesc: matObj ? matObj.clientDesc : 'Chất liệu cao cấp êm nhẹ, thoáng khí',
            soleDesc: soleObj ? soleObj.clientDesc : 'Đế cao su đàn hồi chống trượt',
            price: product.price || 680000,
            originalPrice: product.originalPrice || 850000,
            isFeatured: Boolean(product.isFeatured),
            image: renderShoeSvgDataUri(product),
            sizes: getAvailableSizesForClient(product)
        };
    }

    /**
     * Quản lý giỏ hàng của khách trên trình duyệt
     */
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

    /**
     * Quản lý danh sách đơn đặt hàng giữa trang khách và trang Admin
     */
    function getOrders() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_ORDERS);
            if (raw) return JSON.parse(raw);
        } catch (e) {}
        const sampleOrders = [
            {
                id: 1,
                orderCode: 'SHD-261101',
                customerName: 'Nguyễn Minh Hoàng',
                customerPhone: '0987654321',
                shippingAddress: '45 Lê Lợi, Quận Hải Châu, TP. Đà Nẵng',
                paymentMethod: 'COD',
                status: 'completed',
                createdAt: '16/11/2026 15:30',
                totalAmount: 1410000,
                items: [
                    { productId: 1, name: 'PUG MN Gold White', clientName: 'Giày Sneaker SHD Gold White Classic', size: 41, quantity: 1, price: 690000 },
                    { productId: 2, name: 'PUG DG Gold Light Blue Orange', clientName: 'Giày Sneaker SHD Gold Phối Xanh Cam', size: 39, quantity: 1, price: 720000 }
                ]
            }
        ];
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(sampleOrders));
        return sampleOrders;
    }

    function saveOrders(orders) {
        localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(orders));
    }

    function formatVnd(amount) {
        return Number(amount || 0).toLocaleString('vi-VN') + '₫';
    }

    window.SHDStore = {
        CATALOG_NOTES: CATALOG_NOTES,
        MATERIAL_CODES: MATERIAL_CODES,
        SOLE_CODES: SOLE_CODES,
        INSPECTION_RULES: INSPECTION_RULES,
        COLOR_MAP: COLOR_MAP,
        getProducts: getProducts,
        saveProducts: saveProducts,
        resetToOriginalInventory: resetToOriginalInventory,
        getProductTotalStock: getProductTotalStock,
        toClientViewProduct: toClientViewProduct,
        renderShoeSvgDataUri: renderShoeSvgDataUri,
        renderSoleMoldSvgDataUri: renderSoleMoldSvgDataUri,
        getCart: getCart,
        saveCart: saveCart,
        getOrders: getOrders,
        saveOrders: saveOrders,
        formatVnd: formatVnd
    };
})(window);
