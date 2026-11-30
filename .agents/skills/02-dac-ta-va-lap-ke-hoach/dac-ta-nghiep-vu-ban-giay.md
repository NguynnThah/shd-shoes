# Đặc tả nghiệp vụ và phân tách dữ liệu hiển thị (Khách hàng vs Quản trị) - SHD Shoes

Tài liệu này định nghĩa quy tắc phân tách thông tin hiển thị giữa **giao diện khách hàng (Storefront)** và **giao diện quản trị (Admin SHD Admin)**, đồng thời khóa chặt bộ dữ liệu kho thực tế **21 mẫu giày / 333 đôi** triển khai trên nền tảng **GitHub Pages**.

## 1. Nguyên tắc phân tách thông tin hiển thị (Rất quan trọng)

### 1.1. Giao diện Khách hàng (`index.html` - Theo mẫu ND Shoes)
- **Mục tiêu**: Mang lại trải nghiệm mua sắm thời trang, gọn gàng, dễ hiểu; **tuyệt đối không phơi bày các thông số kiểm kho nội bộ** hay số lượng tồn kho từng ô như bảng kiểm hàng.
- **Những thông tin khách hàng xem**:
  - Hình ảnh mẫu giày trực quan, sắc nét.
  - Tên mẫu giày thân thiện kèm dòng giày (**Sneaker Thể thao** hoặc **Sneaker Thời trang**).
  - Các nút chọn **Size giày (từ 36 đến 44)**: chỉ hiển thị trạng thái còn chọn được hoặc hết size, không hiện con số tồn kho nội bộ gây rối mắt.
  - **Thông tin cơ bản của giày**: màu sắc dễ gọi (Vàng Gold, Xanh Mint, Tím Purple, Bạc Silver, Xanh Blue, Xanh lá Green, Trắng, Đen), chất liệu bề mặt dễ hiểu (da PU bóng, da PU vân, da kim tuyến, PVC bền nhẹ), kiểu dáng đế (đế thể thao êm ái, đế thấp thời trang), giá bán và chính sách đổi size/bảo hành của SHD.

### 1.2. Giao diện Quản trị (`admin.html` - Theo mẫu quản trị SHD)
- **Mục tiêu**: Dành cho người quản lý và kiểm kho của SHD, **bắt buộc nạp chính xác 100% từng ký tự và con số** từ bảng dữ liệu kho thực tế.
- **Những thông tin nạp chính xác vào Admin**:
  - Tổng quy mô: **21 sản phẩm / 333 đôi**.
  - Công thức tên mã hàng nội bộ: `Chất liệu + Mã đế + Màu thân + Đế chính + Đế phụ` (Để trống đế phụ nếu đế chỉ có một màu).
  - Bảng **4 mã chất liệu** (`PUG`, `PUT`, `PUS`, `PVC`) và **4 mã đế** (`MN`, `DG`, `CL`, `LW`).
  - Bảng **Ma trận tồn kho từng size (36–44)** của đúng 21 mẫu giày và dòng tổng cộng từng size (`25, 75, 42, 63, 24, 35, 24, 33, 12` = `333 đôi`).
  - Bảng **Ảnh đối chiếu (21 sản phẩm)**, **Mẫu đế (4 mã)** và **Hướng dẫn khi kiểm hàng** (cách đối chiếu màu thân, màu đế chính/phụ, mẫu đế và tồn kho).

---

## 2. Dữ liệu nội bộ nạp chính xác vào trang Quản trị (Admin)

### 2.1. Bảng 4 mã chất liệu

| Mã chất liệu | Tên | Bề mặt | Màu thân hiện có |
| :--- | :--- | :--- | :--- |
| **PUG** | PU Gloss | PU bóng | Gold |
| **PUT** | PU Textured | PU vân | Mint, Purple, Black, Blue, White |
| **PUS** | PU Shimmer | PU kim tuyến | Gold, Silver |
| **PVC** | PVC | PVC | Blue, Green, White |

### 2.2. Bảng 4 mã đế

| Mã đế | Dòng giày | Ảnh mẫu | Đặc điểm / Nhận diện | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **MN** | Thể thao | Sheet MẪU ĐẾ | Trắng nguyên khối | Đế trắng nguyên khối |
| **DG** | Thể thao | Sheet MẪU ĐẾ | Đế ghép, khuôn DG | Đế ghép, mẫu DG |
| **CL** | Thể thao | Sheet MẪU ĐẾ | Đế ghép, khuôn CL | Khác khuôn DG |
| **LW** | Thời trang | Sheet MẪU ĐẾ | Đế thấp | Đế thấp |

### 2.3. Bảng quy tắc khi kiểm hàng

| Khi kiểm hàng | Cách đối chiếu | Áp dụng | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Màu thân** | So với ảnh mẫu | Tất cả | |
| **Màu đế** | So màu chính và màu phối | Đế phối màu | Đế chính: màu nền; Đế phụ: màu phối |
| **Mẫu đế** | So với sheet MẪU ĐẾ | MN / DG / CL / LW | |
| **Tồn kho** | Kiểm từng size và cập nhật số lượng | Tất cả | Theo từng size ở sheet DANH MỤC |

### 2.4. Bảng tồn kho chi tiết 21 mẫu giày (333 đôi) trong Admin

| STT | Danh mục | Kiểu giày | Phong cách | Tên sản phẩm | Chất liệu | Mã đế | Màu thân | Đế chính | Đế phụ | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | Tổng | Ghi chú kiểm hàng |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Giày | Sneaker | Thể thao | `PUG MN Gold White` | PUG | MN | Gold | White | | | | | | 11 | 10 | 10 | 15 | | **46** | Đế trắng nguyên khối |
| 2 | Giày | Sneaker | Thể thao | `PUG DG Gold Light Blue Orange` | PUG | DG | Gold | Light Blue | Orange | | | 12 | 14 | | | | | | **26** | |
| 3 | Giày | Sneaker | Thể thao | `PUG DG Gold White Black` | PUG | DG | Gold | White | Black | 8 | 19 | | | | | | | | **27** | |
| 4 | Giày | Sneaker | Thể thao | `PUT DG Mint Light Blue Orange` | PUT | DG | Mint | Light Blue | Orange | | | 8 | | | | | | | **8** | |
| 5 | Giày | Sneaker | Thể thao | `PUT DG Mint White Black` | PUT | DG | Mint | White | Black | | 9 | | | | | | | | **9** | |
| 6 | Giày | Sneaker | Thể thao | `PUT DG Mint White Gray` | PUT | DG | Mint | White | Gray | 5 | | | | | | | | | **5** | |
| 7 | Giày | Sneaker | Thể thao | `PUT DG Purple White Black` | PUT | DG | Purple | White | Black | | | 3 | | | | | | | **3** | |
| 8 | Giày | Sneaker | Thể thao | `PUT DG Purple White Gray` | PUT | DG | Purple | White | Gray | | 4 | | | | | | | | **4** | |
| 9 | Giày | Sneaker | Thể thao | `PUT CL Mint White Blue` | PUT | CL | Mint | White | Blue | | | | 6 | | | | | | **6** | Khuôn CL, khác DG |
| 10 | Giày | Sneaker | Thể thao | `PUT CL Purple White Blue` | PUT | CL | Purple | White | Blue | | | | 3 | | | | | | **3** | Khuôn CL, khác DG |
| 11 | Giày | Sneaker | Thể thao | `PUS DG Gold White Black` | PUT/PUS | DG | Gold | White | Black | | | 9 | 25 | | | | | | **34** | Chất liệu PUS |
| 12 | Giày | Sneaker | Thể thao | `PUS DG Gold White Gray` | PUS | DG | Gold | White | Gray | | 15 | | | | | | | | **15** | |
| 13 | Giày | Sneaker | Thể thao | `PUS DG Silver White Black` | PUS | DG | Silver | White | Black | | | 1 | | | | | | | **1** | |
| 14 | Giày | Sneaker | Thể thao | `PUS DG Silver White Gray` | PUS | DG | Silver | White | Gray | | 1 | | | | | | | | **1** | |
| 15 | Giày | Sneaker | Thể thao | `PVC DG Blue Light Blue Orange` | PVC | DG | Blue | Light Blue | Orange | | 15 | 3 | 8 | 5 | 5 | | 4 | 4 | **44** | |
| 16 | Giày | Sneaker | Thể thao | `PVC DG Green Light Blue Orange` | PVC | DG | Green | Light Blue | Orange | | 1 | 4 | 5 | | 2 | 2 | 3 | 3 | **20** | |
| 17 | Giày | Sneaker | Thể thao | `PVC DG White Orange Blue Gray` | PVC | DG | White | Orange | Blue Gray | | | | | | | 3 | 3 | 5 | **11** | |
| 18 | Giày | Sneaker | Thể thao | `PVC DG White Turquoise Black` | PVC | DG | White | Turquoise | Black | 7 | 3 | 2 | 2 | | 6 | | | | **20** | |
| 19 | Giày | Sneaker | Thời trang | `PUT LW Black White` | PUT | LW | Black | White | | | | | | 4 | 8 | 4 | 4 | | **20** | Đế thấp |
| 20 | Giày | Sneaker | Thời trang | `PUT LW Blue White` | PUT | LW | Blue | White | | 5 | 8 | | | | | | | | **13** | Đế thấp |
| 21 | Giày | Sneaker | Thời trang | `PUT LW White White` | PUT | LW | White | White | | | | | | 4 | 4 | 5 | 4 | | **17** | Đế thấp |
| **TỔNG** | | | | **TỔNG CỘNG THEO TỪNG SIZE** | | | | | | **25** | **75** | **42** | **63** | **24** | **35** | **24** | **33** | **12** | **333** | |

---

## 3. Quy chuẩn đóng gói và xuất bản lên GitHub Pages

- Sử dụng cấu trúc tệp tĩnh chuẩn (`index.html` cho trang khách hàng, `admin.html` cho trang quản trị, `.nojekyll` ở thư mục gốc) với toàn bộ đường dẫn tương đối (`assets/...`) để chạy trực tiếp trên **GitHub Pages** mà không cần máy chủ PHP/MySQL trung gian.
- Tự động đồng bộ dữ liệu qua `localStorage` để khi quản trị viên chỉnh sửa trên `admin.html`, trang khách hàng `index.html` cũng cập nhật theo.
