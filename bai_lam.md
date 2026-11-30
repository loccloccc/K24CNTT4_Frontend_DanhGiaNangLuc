# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Dương Đức Lộc
- **Lớp:** K24CNTT4
- **Link repository:** https://github.com/loccloccc/K24CNTT4_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** `[BỔ SUNG COMMIT THỰC TẾ]`
- **Phiên bản Node.js (gõ `node -v`):** `[BỔ SUNG KẾT QUẢ THỰC TẾ]`

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.1.1. Bố cục trang – có phần tiêu đề, khu vực nội dung quản lý sản phẩm và các thao tác.
- [x] 4.1.2. Bảng sản phẩm – hiển thị các thông tin sản phẩm như tên, SKU, danh mục, giá, tồn kho, trạng thái và thao tác.
- [x] 4.1.3. Định dạng dữ liệu – các trường dữ liệu được hiển thị theo từng cột tương ứng; cần kiểm tra định dạng giá/giá trị số theo dữ liệu API.
- [x] 4.1.4. Hiển thị trên điện thoại – giao diện có xử lý responsive; cần kiểm tra trực tiếp ở kích thước mobile trước khi xác nhận hoàn toàn.

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách – gọi API GET `/products` và hiển thị dữ liệu nhận được.
- [x] 4.2.2. Form thêm sản phẩm – có form riêng để nhập thông tin sản phẩm.
- [x] 4.2.3. Gửi form – gửi dữ liệu tạo mới qua API POST `/products`.
- [x] 4.2.4. Sửa sản phẩm – mở form với dữ liệu sản phẩm hiện tại và cập nhật qua API PUT `/products/:id`.
- [x] 4.2.5. Xoá sản phẩm – xác nhận xoá và gọi API DELETE `/products/:id`; sau khi thành công tải lại danh sách.

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc – tìm kiếm theo từ khoá và lọc theo danh mục/trạng thái.
- [x] 4.3.2. Phân trang – có chuyển trang và giới hạn số sản phẩm mỗi trang.
- [x] 4.3.3. Đồng bộ URL – thông tin tìm kiếm, lọc và trang được đồng bộ với query string để có thể tải lại/chia sẻ URL.

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

**Các bước thao tác:**

1. Mở trang danh sách sản phẩm.
2. Chuyển đến một trang ở cuối danh sách (ví dụ trang 3, nếu có).
3. Nhập từ khoá tìm kiếm sao cho số kết quả ít hơn số sản phẩm ở trang hiện tại, hoặc áp dụng bộ lọc làm số trang giảm.
4. Quan sát danh sách sau khi kết quả tìm kiếm/bộ lọc được cập nhật.

**Kết quả hiển thị:**

Nếu trạng thái trang hiện tại không được đưa về trang hợp lệ sau khi kết quả tìm kiếm hoặc bộ lọc thay đổi, danh sách có thể rỗng dù vẫn có kết quả phù hợp ở trang đầu; hoặc trang đang chọn vượt quá số trang kết quả mới.

**Kết quả đúng:**

Khi thay đổi từ khoá hoặc bộ lọc, trang cần được đưa về trang 1. Nếu tổng số kết quả thay đổi khiến trang hiện tại không còn hợp lệ, cần chuyển về trang hợp lệ gần nhất (hoặc trang 1 khi không còn trang khác). Danh sách phải hiển thị đúng kết quả theo từ khoá và bộ lọc đang chọn.

> **Lưu ý:** Đây là tình huống kiểm thử cần xác nhận lại trên phiên bản hook thực tế ở máy. Không ghi là đã tái hiện nếu chưa chạy thử.

#### b) Vì sao hook hiển thị sai

Hook quản lý tìm kiếm/lọc/phân trang cần đồng bộ các trạng thái với nhau. Khi từ khoá hoặc bộ lọc thay đổi mà vẫn giữ page cũ, page có thể lớn hơn tổng số trang của kết quả mới nên danh sách bị rỗng hoặc hiển thị không đúng. Cần reset page khi đổi điều kiện tìm kiếm/lọc và kiểm tra page với tổng số trang sau khi dữ liệu cập nhật.

#### c) Hook đã sửa

- Đưa trang về trang 1 khi từ khoá tìm kiếm, danh mục hoặc trạng thái lọc thay đổi.
- Chuẩn hoá từ khoá tìm kiếm bằng `trim()` để tránh tìm kiếm với chuỗi chỉ có khoảng trắng.
- Đảm bảo page là số nguyên dương; giá trị không hợp lệ như `page=-3` được đưa về trang 1.
- Khi tổng số trang giảm, kiểm tra page hiện tại và đưa về trang hợp lệ, tránh trang vượt giới hạn (ví dụ `page=999`).
- Đồng bộ điều kiện tìm kiếm, lọc và page với URL query string.

> Chấm trực tiếp trên file `src/hooks/useProductSearch.js` và trang danh sách. Cần đối chiếu file hook thực tế, chạy thử các tình huống nêu trên và xác nhận trước khi nộp.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Nội dung dưới đây là bản nháp nhật ký dựa trên các lần trao đổi nhờ AI hỗ trợ cấu trúc component và rà soát/sửa logic; hãy chỉnh câu lệnh cho khớp lịch sử sử dụng thực tế của bạn.

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hỗ trợ tách giao diện quản lý sản phẩm thành các component riêng, gồm bảng sản phẩm, form, bộ lọc, phân trang và modal xác nhận xoá. | Ý tưởng tách component và truyền callback/props; `src/App.jsx`, `src/components/ProductTable.jsx`, `src/components/ProductForm.jsx`, `src/components/ProductFilters.jsx`, `src/components/Pagination.jsx`, `src/components/DeleteConfirmModal.jsx`. | Giữ và chỉnh sửa theo cấu trúc project. | Tách trách nhiệm giao diện, giúp App quản lý state/API còn component phụ trách hiển thị và gọi callback. | `[TỰ KIỂM TRA]` Chạy ứng dụng; thử mở form thêm/sửa, bộ lọc, chuyển trang và modal xoá; ghi kết quả thực tế sau khi chạy. |
| 2 | Rà soát App.jsx, sửa việc fetch danh sách, xử lý request cũ, loading/error và refresh dữ liệu sau khi thêm/sửa/xoá; tránh gọi GET trùng. | Quản lý request bằng `requestId`, refresh danh sách thông qua state trigger, xử lý `try/catch/finally`; `src/App.jsx`. | Giữ ý tưởng, rà soát và sửa theo code/API của project. | Tránh response cũ ghi đè dữ liệu mới, đảm bảo loading kết thúc, hạn chế fetch trùng và thống nhất cách tải lại danh sách. | `[TỰ KIỂM TRA]` Thử tải danh sách, tìm kiếm nhanh, đổi filter/page, thêm, sửa, xoá; theo dõi Network và UI để xác nhận số request/kết quả thực tế. |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: trim trước khi cập nhật điều kiện tìm kiếm, coi chuỗi rỗng là không lọc theo từ khoá.
- `page=-3`, `page=0`, page không phải số nguyên hoặc giá trị không hợp lệ: chuẩn hoá về trang 1.
- `page=999`: sau khi xác định tổng số trang, đưa về trang hợp lệ; tránh giữ page vượt quá số trang.
- Khi thay đổi từ khoá hoặc bộ lọc: reset page về 1 để không bị rỗng danh sách do đang đứng ở trang cũ.
- Sau khi thêm/sửa/xoá: tải lại dữ liệu; nếu trang hiện tại không còn hợp lệ thì chuyển về trang hợp lệ.
- Các mục đánh dấu `[TỰ KIỂM TRA]`, commit hash và Node.js version cần được điền bằng kết quả kiểm tra thực tế trước khi nộp.
