# Test Data Catalog: SD-102 Sản phẩm, chi tiết, giỏ hàng

Danh mục dữ liệu test của SD-102: mỗi mã TD-xx mô tả dữ liệu, giá trị và các TC dùng nó.

- **Mã dữ liệu**: TD-01 → TD-10 · thông báo nguyên văn MSG-01 → MSG-07
- **Thông tin đăng nhập**: mật khẩu chỉ qua biến môi trường `SAUCE_PASSWORD`
- **Dữ liệu chuẩn**: `tests/data/products.ts` (TD-06, lấy từ `standard_user`)
- **Liên quan**: [`test-cases.csv`](test-cases.csv) · [`known-issues.md`](known-issues.md)

## Quy ước
- Mật khẩu hợp lệ **không ghi trong test case**. Đọc từ biến môi trường `SAUCE_PASSWORD` (mặc định là mật khẩu demo công khai, xem `tests/data/users.ts`).
- Dữ liệu chuẩn của sản phẩm nằm trong `tests/data/products.ts` (TD-06). Test so trang web với dữ liệu này, **không** so trang với chính nó.
- **Giỏ lưu ở `localStorage` khóa `cart-contents`** và còn lại sau khi đăng xuất, kể cả khi đổi tài khoản (O-15, O-16). Mỗi TC bắt đầu từ **phiên trình duyệt mới (hoặc cửa sổ ẩn danh), giỏ trống**. **Không** dùng Reset App State để làm sạch giỏ (BUG-05: giao diện không cập nhật). Chạy tay nhiều TC liên tiếp trong cùng phiên sẽ ra kết quả sai.

## Danh mục dữ liệu
| ID | Tên | Dữ liệu | Dùng cho |
|---|---|---|---|
| TD-01 | User chuẩn | `standard_user` + mật khẩu hợp lệ | Hầu hết TC; TC-035, TC-036, TC-040 làm mốc so sánh |
| TD-02 | `problem_user` | + mật khẩu hợp lệ | TC-004, 011, 018, 024, 031 |
| TD-03 | `error_user` | + mật khẩu hợp lệ | TC-012, 019, 032, 046 |
| TD-04 | `visual_user` | + mật khẩu hợp lệ | TC-005, 013, 033, 035, 036, 040 |
| TD-05 | `performance_glitch_user` | + mật khẩu hợp lệ | TC-034 |
| TD-06 | Danh mục sản phẩm chuẩn (lấy từ `standard_user`, O-01) | 6 sản phẩm: id, tên, giá, mô tả, khóa ảnh (xem bảng dưới; mô tả đầy đủ trong `tests/data/products.ts`) | Mọi TC kiểm tên, giá, ảnh, thứ tự |
| TD-07 | id ngoài khoảng 0–5 | `6`, `99`, `-1` | TC-025 |
| TD-08 | id sai định dạng | `abc`, rỗng, `4abc`, `04`, `4.9`, `0x4`, `%204` (khoảng trắng + 4), `%2B4` (+4), `-0`, `4e0` | TC-026 |
| TD-09 | Dữ liệu giỏ sửa tay (`localStorage` khóa `cart-contents`) | `[4,4]` (trùng id), `[4,"x"]` (id lạ) | TC-025 |
| TD-10 | Cookie phiên tự tạo (giống SD-101 TD-08) | `session-username=standard_user`, domain `www.saucedemo.com`, path `/` | TC-045 |

## TD-06: danh mục sản phẩm chuẩn
| id | Tên | Giá | Khóa ảnh (một phần tên file) |
|---|---|---|---|
| 4 | Sauce Labs Backpack | $29.99 | `sauce-backpack` |
| 0 | Sauce Labs Bike Light | $9.99 | `bike-light` |
| 1 | Sauce Labs Bolt T-Shirt | $15.99 | `bolt-shirt` |
| 5 | Sauce Labs Fleece Jacket | $49.99 | `sauce-pullover` |
| 2 | Sauce Labs Onesie | $7.99 | `red-onesie` |
| 3 | Test.allTheThings() T-Shirt (Red) | $15.99 | `red-tatt` |

Thứ tự đúng của 4 kiểu sắp xếp tính từ bảng này (cùng giá thì theo tên A → Z, Q6). Tên file ảnh có thêm mã build (vd `sauce-backpack-1200x1500-<mã>.jpg`) nên chỉ so **khóa ảnh**.

## Thông báo nguyên văn
| ID | Nội dung |
|---|---|
| MSG-01 | `Sorting is broken! This error has been reported to Backtrace.` (hộp thoại của `error_user`, dùng làm bằng chứng BUG-12) |
| MSG-02 | `Epic sadface: You can only access '<path>' when you are logged in.` (giống SD-101 MSG-05; trong code dùng `MSG.notLoggedIn(path)` có sẵn, không tạo hằng mới). Đường dẫn **không có** `?id=` |
| MSG-03 | `ITEM NOT FOUND` (tên hiển thị ở trang sản phẩm không tồn tại) |
| MSG-04 | `Checkout: Your Information` (tiêu đề bước thanh toán đầu tiên, đích của nút Checkout; trong code: `MSG_SHOP.checkoutTitle`) |
| MSG-05 | `Failed to add item to the cart.` (lỗi JavaScript không được bắt khi `error_user` bấm Add mà không có tác dụng; bắt bằng `page.on('pageerror')`, **không** phải console; DevTools vẫn in ở tab Console) |
| MSG-06 | `Failed to remove item from cart.` (như MSG-05, khi bấm Remove không có tác dụng) |
| MSG-07 | `Error: This component failed to render!` (console error của `error_user` mỗi lần mở trang chi tiết, kèm mất mô tả sản phẩm và 1 request tới `submit.backtrace.io`; bằng chứng BUG-21) |
