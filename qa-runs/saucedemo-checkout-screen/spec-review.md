# Spec Review: SD-103 Thanh toán (Checkout) và hoàn tất đơn hàng (saucedemo-checkout-screen)

Phân tích yêu cầu SD-103: AC, business rule, quan sát trên web thật, ma trận tài khoản × trang × thao tác, phạm vi test.

- **Phạm vi**: 3 màn hình · 7 AC ([`requirement.md`](requirement/requirement.md))
- **Business rule**: BR-1 → BR-14 (theo HITL #1, 2026-11-25)
- **Quan sát**: O-01 → O-47 (khám phá web 2026-11-25, bổ sung sau)
- **Viewpoint**: 47 trong phạm vi · 11 ngoài phạm vi ([`viewpoint.csv`](viewpoint.csv))
- **Liên quan**: [`q-and-a.md`](q-and-a.md) · [`known-issues.md`](known-issues.md) · [`improvements.md`](improvements.md)

## Tóm tắt
Người dùng đã đăng nhập, có sản phẩm trong giỏ, bấm "Checkout" ở trang giỏ, nhập First Name / Last Name / Zip (màn hình **Thông tin**), xem lại đơn và số tiền (màn hình **Tổng quan**), bấm "Finish" để đặt hàng (màn hình **Hoàn tất**) rồi quay về danh sách sản phẩm với giỏ trống.

Tên màn hình dùng trong mọi tài liệu của feature:
| Tên ngắn | Trang | Tiêu đề trên trang |
|---|---|---|
| Thông tin | `/checkout-step-one.html` | `Checkout: Your Information` |
| Tổng quan | `/checkout-step-two.html` | `Checkout: Overview` |
| Hoàn tất | `/checkout-complete.html` | `Checkout: Complete!` |
| (Giỏ, Danh sách, Chi tiết) | `/cart.html`, `/inventory.html`, `/inventory-item.html` | Trang của SD-102, chỉ dùng làm điểm vào / điểm ra. **Không** dùng làm giá trị cột `screen` trong `viewpoint.csv` / `test-cases.csv` (RTM sẽ đếm nhầm thành màn hình của feature, review C1): điểm vào / ra ghi trong phần mô tả |

## Acceptance Criteria
| AC-ID | Mô tả | Testable? | Ghi chú |
|-------|-------|-----------|---------|
| AC-1 | Giỏ → Checkout mở **Thông tin** có 3 ô bắt buộc, Continue, Cancel | ✅ | Ô không có thẻ `<label>` nhưng có `aria-label` `First Name`, `Last Name`, `Zip/Postal Code` (O-02). Giỏ trống vẫn vào được: BUG-19 đã có ở SD-102 (nút Checkout); mở thẳng URL là biến thể BUG-19 (O-20, TVP-054) |
| AC-2 | Continue khi thiếu ô: không sang bước sau, báo lỗi ô **đầu tiên** còn thiếu | ⚠️ | Thông báo lỗi không có trong ticket: lấy nguyên văn trên web (knowledge-base). HITL #1 đã chốt: khoảng trắng coi như trống (Q4, BUG-34), Enter = Continue (Q5, BUG-23), chỉ ô thiếu tô đỏ (Q9, BUG-22), không được bỏ qua bước này bằng URL (Q3 a, BUG-26) |
| AC-3 | Đủ 3 ô → Continue sang **Tổng quan**; Cancel ở Thông tin về giỏ, giỏ giữ nguyên | ⚠️ | HITL #1 đã chốt: không kiểm định dạng, độ dài không giới hạn (Q8); **không** giữ giá trị đã nhập khi Cancel / Back / tải lại, test kiểm 3 ô trống (Q10) |
| AC-4 | Tổng quan: đúng sản phẩm (số lượng, tên, mô tả, giá), thông tin thanh toán và giao hàng, Item total, Tax, Total = Item total + Tax | ⚠️ | HITL #1 đã chốt: thuế 8 % làm tròn cent (Q2); tiền luôn `$x.xx` (Q7, BUG-25: `standard_user` thấy `$59.980000000000004`, O-41); 2 dòng Payment / Shipping cố định (Q1); thứ tự = thứ tự thêm vào giỏ (Q13) |
| AC-5 | Finish → **Hoàn tất**, thông báo thành công, giỏ trống (không còn số trên giỏ); Cancel ở Tổng quan về danh sách, giỏ giữ nguyên | ⚠️ | Không nói đơn không có sản phẩm (knowledge-base: BUG-24). HITL #1 đã chốt: mở thẳng trang Hoàn tất không được báo thành công (Q3 b, BUG-27); Finish dùng **giỏ hiện tại** (Q12, BUG-35); nút `Generate PDF order` trong phạm vi mức cơ bản (Q6) |
| AC-6 | Hoàn tất có "Back Home" về danh sách, mọi nút là "Add to cart" | ✅ | |
| AC-7 | Chỉ người đã đăng nhập vào được các trang thanh toán | ✅ | Chưa đăng nhập bị chặn đúng (O-22). Cookie tự tạo vượt qua được (O-23, biến thể BUG-02) |
| (chung) | Áp dụng cho tài khoản nào? | ✅ | Đã có quy tắc chung (knowledge-base, SD-102 Q1): tài khoản đăng nhập được thì chức năng phải giống `standard_user`, lệch là bug. `locked_out_user` không đăng nhập được nên không áp dụng |

## Business Rules (rút ra từ requirement và câu trả lời HITL #1, 2026-11-25)
- BR-1: 3 ô First Name, Last Name, Zip/Postal Code đều bắt buộc. Thiếu thì báo lỗi ô đầu tiên theo thứ tự First Name → Last Name → Zip/Postal Code (AC-2). Chỉ ô còn thiếu bị tô đỏ, ô đã nhập đúng không bị tô đỏ (Q9: hiện trạng là BUG-22, Low).
- BR-2: Item total = tổng giá các sản phẩm trong giỏ; **Tax = 8 % của Item total, làm tròn tới cent**; Total = Item total + Tax (AC-4, Q2). Giá chuẩn của từng sản phẩm lấy từ `tests/data/products.ts` (dữ liệu `standard_user`, SD-102 O-01). Expected tính theo cent nguyên.
- BR-3: Mọi số tiền (Item total, Tax, Total) **luôn có dạng `$x.xx`** (2 chữ số lẻ, làm tròn tới cent), kể cả giỏ rỗng `$0.00` (Q7: hiện trạng là BUG-25, Medium).
- BR-4: Giá trị 3 ô được **cắt khoảng trắng đầu cuối** trước khi kiểm tra; ô chỉ có khoảng trắng / ký tự tab coi như **trống** và báo `… is required` (Q4: hiện trạng là BUG-34). **Không** kiểm định dạng tên, zip: chấp nhận mọi ký tự (tên có số, zip có chữ, emoji…), độ dài coi như không giới hạn (Q8, knowledge-base).
- BR-5: Nhấn **Enter** trong ô nhập = bấm **Continue** (kiểm tra ô trống hoặc sang Tổng quan), không về trang giỏ (Q5: hiện trạng là BUG-23).
- BR-6: Cancel ở Thông tin về **giỏ**; Cancel ở Tổng quan về **danh sách sản phẩm**; cả hai giữ nguyên giỏ (AC-3, AC-5). Giá trị đã nhập **không được giữ** khi Cancel, Back / Forward, tải lại: 3 ô trống lại là **đúng** (Q10).
- BR-7: Tổng quan (và PDF) liệt kê sản phẩm **theo thứ tự của giỏ = thứ tự thêm vào** (món bỏ rồi thêm lại xếp theo lần thêm sau cùng), như trang giỏ SD-102 Q12 (Q13).
- BR-8: Phần thanh toán / giao hàng ở Tổng quan là **2 dòng chữ cố định**: `Payment Information:` `SauceCard #31337`, `Shipping Information:` `Free Pony Express Delivery!`, nhãn `Price Total`. Không hiện tên / zip đã nhập **không phải bug** (Q1, IMP-01).
- BR-9: Đã đăng nhập cũng **không được mở thẳng URL để bỏ qua bước**: mở `/checkout-step-two.html` khi chưa nhập thông tin phải đưa về Thông tin (Q3 a, BUG-26); mở `/checkout-complete.html` khi chưa Finish **không** được hiện thông báo đặt hàng thành công (Q3 b, BUG-27).
- BR-10:
  - Finish tạo đơn từ **giỏ hiện tại**, không từ trang Tổng quan đang hiện; giỏ đã trống thì không tạo đơn.
  - **Không tạo được đơn (bị chặn, lỗi) thì giỏ phải giữ nguyên** (bổ sung Q12, người duyệt đồng ý ở HITL #2 ngày 2026-11-25; hiện trạng là BUG-35 biến thể (6), O-46) (Q12: BUG-35 giữ số riêng; đơn rỗng là BUG-24).
  - Finish thành công thì giỏ trống: không còn số trên biểu tượng giỏ, Back Home về danh sách với 6 nút "Add to cart" (AC-5, AC-6).
- BR-11: Nút `Generate PDF order` **trong phạm vi ở mức cơ bản**: tải được file, nội dung khớp đơn vừa đặt (tên + zip, sản phẩm theo thứ tự giỏ, giá, Item total / Tax / Total đã làm tròn). Mất nút sau khi tải lại trang, cột `DESCRIPTION` in tên sản phẩm, chữ ngoài Latin-1 (tiếng Việt) sai: **cải tiến** (IMP-05, IMP-10), chưa tính là bug (Q6).
- BR-12: Chưa đăng nhập không vào được 3 trang thanh toán (AC-7); thông báo `Epic sadface: You can only access '<path>' when you are logged in.` đúng đường dẫn.
- BR-13 (knowledge-base):
  - Tài khoản đặc biệt phải hoạt động như `standard_user`
  - Giỏ phải gắn với tài khoản
  - Phiên giả mạo phải bị chặn
  - Reset App State phải thấy kết quả ngay
  - Danh sách rỗng mà vẫn bấm được bước tiếp theo là bug (thường Low)
  - Lỗi chỉ thấy ở console / mạng là bug nếu khác `standard_user`
  - Bố cục so tọa độ với `standard_user`, không so ảnh pixel
  - Hiệu năng không đánh fail khi không có AC (Q11: `performance_glitch_user` chậm ~5,1 giây khi về danh sách là **biến thể BUG-03, chỉ ghi nhận**).
- BR-14 (người dùng quyết định ở HITL #2, 2026-11-25): nút `Continue` / `Finish` chỉ xử lý **một lần** dù bấm lặp (chặn bấm lặp): `history.length` tăng đúng 1, một lần Back về trang trước; bấm lặp gây hiệu ứng người dùng thấy được là **bug**, không phải cải tiến (hiện trạng là BUG-36, Low).

**Hành vi hiện tại lúc phân tích** (nay đã chốt ở HITL #1, xem BR ở trên):
- Thuế 8 % làm tròn cent (Q2 → BR-2)
- Thứ tự thêm vào giỏ (Q13 → BR-7)
- 2 dòng Payment / Shipping cố định (Q1 → BR-8)
- Thông tin đã nhập không lưu ở `localStorage`, `sessionStorage` hay cookie, chỉ có trong PDF (O-11, O-27; Q10 → BR-6, Q6 → BR-11).

## Quan sát thực tế (khám phá web ngày 2026-11-25, Chromium, viewport 1280×720, mỗi tình huống một phiên trình duyệt sạch)
Cột **Màn hình**:
- Thông tin / Tổng quan / Hoàn tất (xem bảng tên màn hình ở trên).
- `A → B` = thao tác ở A dẫn tới B.
- Cả 3 = mọi màn hình thanh toán.
- Quan sát lạ đã chạy lại **2 lần**, kết quả giống nhau (ghi "2/2").
- O-40 → O-43 và phần bổ sung ghi "review Ax" được thêm sau `reviews/review-test-design.md` (reviewer kiểm 2/2, test-design kiểm lại ở O-43).
- O-44, O-45 do test-impl thêm khi viết test case (2/2); O-45 bổ sung, O-46 thêm sau `reviews/review-test-impl.md` (A2, A3).

Quy ước cột `axis` của `viewpoint.csv`: **tài khoản đặc biệt được coi là một phân vùng dữ liệu** (`data`), như SD-102 (TVP-020 → TVP-024); viewpoint về thời gian chạy là `non-functional`.

| # | Màn hình | Thao tác | Kết quả quan sát | Ghi chú |
|---|---|---|---|---|
| O-01 | Giỏ → Thông tin | `standard_user`, giỏ 1 / 2 / 3 sản phẩm, bấm `Checkout` | Sang `/checkout-step-one.html`, tiêu đề `Checkout: Your Information`, 3 ô trống, nút `Cancel` (trái) và `Continue` (phải). Số trên giỏ giữ nguyên | ✅ AC-1 |
| O-02 | Thông tin | Đọc cấu trúc form | 3 ô `input type=text`, placeholder `First Name`, `Last Name`, `Zip/Postal Code`; **không có thẻ `<label>`** nhưng **có `aria-label`** `First Name`, `Last Name`, `Zip/Postal Code` (tên truy cập có sẵn, `getByLabel` tìm được 1/1/1; form `aria-label="Checkout information"`; link giỏ là thẻ `a` không có `href`, `role=button`, `aria-label` `Cart, <n> items` / `Cart, empty`; link tên sản phẩm ở Tổng quan `aria-label` `View details for <tên>`: review-test-impl A4); không có `maxlength`, `required`, `autocomplete`. `Continue` là `input type=submit`; `Cancel` là `button type=submit` và **đứng trước** `Continue` trong form. Thứ tự Tab: First Name → Last Name → Zip → Cancel → Continue | Accessibility ngoài phạm vi (TVP-050). Nguyên nhân của O-09 |
| O-03 | Thông tin | Bấm `Continue` với 7 tổ hợp ô trống (trống cả 3; chỉ có First; chỉ có Last; chỉ có Zip; First + Last; First + Zip; Last + Zip) | Ở lại trang, báo lỗi **ô đầu tiên còn thiếu** đúng thứ tự: `Error: First Name is required` / `Error: Last Name is required` / `Error: Postal Code is required`. Đủ 3 ô thì sang Tổng quan | ✅ AC-2. Thông báo ghi `Postal Code`, nhãn ô ghi `Zip/Postal Code` (IMP-03) |
| O-04 | Thông tin | Như O-03, xem ô nào bị tô đỏ | Thiếu **bất kỳ** ô nào thì **cả 3 ô** đều viền đỏ và có icon lỗi, kể cả ô đã nhập đúng (7/7 tổ hợp; đính chính review-defects C2: bug ở **6/6 tổ hợp có ít nhất 1 ô đã nhập**, trống cả 3 ô thì cả 3 đỏ là đúng). Dấu hiệu đo: trạng thái lỗi **thêm class `error`** và 1 `.error_icon` trong `.form_group`; class `input_error` **luôn có** trên mọi ô kể cả lúc chưa lỗi, không dùng làm dấu hiệu (review-test-impl A1, 2/2) | 🔴 Giống BUG-01 của SD-101 (Q9, BUG-22) |
| O-05 | Thông tin | Bấm nút ✕ trên thông báo lỗi; rồi gõ tiếp | Thông báo, icon, viền đỏ mất; giá trị đã nhập giữ nguyên. Nếu không bấm ✕ thì thông báo **vẫn còn trong lúc gõ sửa**, chỉ đổi khi bấm Continue lần sau | ✅ (IMP-04 về thông báo cũ) |
| O-06 | Thông tin | Ô chỉ có khoảng trắng: cả 3 ô `" "`; First `"   "`; Last `"   "`; Zip `"   "` | **Sang Tổng quan** (4/4, chạy 2 lần; Zip là ký tự tab cũng vậy), không báo lỗi. Đặt xong, PDF có phần `SHIP TO` trống | (Q4, BUG-34) |
| O-07 | Thông tin | Mỗi ô 5000 ký tự | Nhận đủ 5000 ký tự, sang Tổng quan, trang không lỗi | (Q8, knowledge-base: không giới hạn) |
| O-08 | Thông tin | Giá trị khác: `Nguyễn` / `Thị Ánh` / `ABC-xyz`; `<script>alert(1)</script>` / `O'Brien; DROP TABLE` / `!@#$%^&*()`; `123` / `456` / `abcdef`; `  An  ` / `  Bình ` / `  70000  `; `😀` / `李` / `０１２` | Tất cả **sang Tổng quan**. Không có hộp thoại, script không chạy. Không có kiểm tra định dạng (tên có số, zip có chữ đều nhận) | (Q8) |
| O-09 | Thông tin → Giỏ | Nhấn **Enter** trong ô First Name / Last Name / Zip (đã nhập đủ 3 ô), và khi cả 3 ô trống | **Về trang giỏ** `/cart.html` (như bấm Cancel), không kiểm tra, không sang Tổng quan. Giỏ giữ nguyên. Enter khi đang focus nút `Continue` thì sang Tổng quan. 2/2 | 🔴 Enter gửi form bằng nút submit đầu tiên là Cancel (Q5, BUG-23) |
| O-10 | Thông tin → Giỏ | Nhập đủ 3 ô rồi bấm `Cancel` | Về `/cart.html`, giỏ giữ nguyên 2 sản phẩm, số giỏ 2. Bấm Checkout lại: 3 ô **trống** | ✅ AC-3. Mất giá trị đã nhập (Q10) |
| O-11 | Thông tin | Nhập 3 ô rồi: Back của trình duyệt; Forward; tải lại trang. Xem `localStorage`, `sessionStorage`, cookie | Back về giỏ; Forward về Thông tin với ô trống. Tải lại: server trả **404** nhưng trang vẫn hiển thị (ứng dụng một trang, như SD-102 O-28), 3 ô trống. Bộ nhớ trình duyệt chỉ có `cart-contents`, `backtrace-guid`, `backtrace-last-active`; cookie `session-username`. **Thông tin đã nhập không được lưu** | (Q10) |
| O-12 | Tổng quan | `standard_user`, 8 giỏ: Backpack; cả 6; Onesie (rẻ nhất); Bike Light; Red T-Shirt; Bike Light + Bolt + Fleece; Backpack + Fleece; và Backpack + Bike Light + Onesie | Mỗi dòng: QTY `1`, tên, mô tả, giá **khớp `products.ts`**, theo thứ tự thêm vào giỏ. Item total / Tax / Total: $29.99 / $2.40 / $32.39; $129.94 / $10.40 / $140.34; $7.99 / $0.64 / $8.63; $9.99 / $0.80 / $10.79; $15.99 / $1.28 / $17.27; $75.97 / $6.08 / $82.05; $79.98 / $6.40 / $86.38; $47.97 / $3.84 / $51.81. **Đã tính lại: Tax = 8 % × Item total làm tròn tới cent, Total = Item total + Tax, đúng cả 8 giỏ**. ⚠️ 8 giỏ này **tình cờ** không rơi vào tổ hợp bị lỗi định dạng: giỏ chọn tay **không đại diện** (review A1, xem O-41) | ✅ AC-4 về giá trị (Q2: 8 % làm tròn cent; Q13: thứ tự thêm vào giỏ). Ghi chú tính toán: với 8 % và giá có 2 chữ số lẻ, chữ số thứ 3 không bao giờ đúng bằng 5 nên không phân biệt được kiểu làm tròn "half-up" hay "half-even"; tính thuế theo tổng hay từng dòng cũng ra cùng kết quả với 6 sản phẩm hiện có |
| O-13 | Tổng quan | Đọc phần thông tin | `Payment Information:` `SauceCard #31337`; `Shipping Information:` `Free Pony Express Delivery!`; `Price Total`; `Item total: $…`; `Tax: $…`; `Total: $…`. Giống nhau với mọi giỏ, mọi tài khoản. **Tên, zip đã nhập không hiện ở đâu trên trang** | (Q1, IMP-01) |
| O-14 | Tổng quan | Bấm `Cancel`; bấm biểu tượng giỏ; bấm tên sản phẩm | `Cancel` → `/inventory.html`, số giỏ giữ 2, 2 nút `Remove`. Biểu tượng giỏ → `/cart.html`. Tên sản phẩm là link (`href="#"`, `role=button`) → trang chi tiết **đúng** id (`standard_user`) | ✅ AC-5 |
| O-15 | Tổng quan | Back / Forward / tải lại | Back về Thông tin (3 ô trống); Forward về Tổng quan; tải lại: 404 từ server nhưng trang hiện đúng sản phẩm và số tiền | ✅ |
| O-16 | Tổng quan → Hoàn tất | `Finish` | `/checkout-complete.html`, tiêu đề `Checkout: Complete!`, ảnh dấu tick (`alt="Pony Express"`, 72×72, tải chậm hơn trang một chút), tiêu đề `Thank you for your order!`, đoạn `Your order has been dispatched, and will arrive just as fast as the pony can get there!`, nút `Back Home` và `Generate PDF order`. Số giỏ **mất**, khóa `cart-contents` bị **xóa** khỏi `localStorage` | ✅ AC-5. Ảnh có alt "Pony Express" nhưng là dấu tick (IMP-06) |
| O-17 | Hoàn tất → Danh sách | `Back Home`; rồi Back của trình duyệt; tải lại trang Hoàn tất | Về `/inventory.html`, 6 nút `Add to cart`, 0 `Remove`, không có số giỏ. Back quay lại trang Hoàn tất (vẫn hiện "Thank you…"), Forward về danh sách, không có số giỏ. Tải lại trang Hoàn tất: 404 từ server, tiêu đề "Thank you…" vẫn hiện nhưng **mất nút `Generate PDF order`** (1 → 0 nút; review A4 2/2, kiểm lại với 4 tài khoản ở O-43) | ✅ AC-6. Mất nút PDF: Q6 chốt là cải tiến (IMP-10), không phải bug |
| O-18 | Hoàn tất → Tổng quan | Đặt xong, bấm **Back** của trình duyệt | Về Tổng quan **không có sản phẩm**: `Item total: $0`, `Tax: $0.00`, `Total: $0.00`, nút `Finish` vẫn bấm được → lại sang Hoàn tất "Thank you for your order!" (đặt **đơn thứ 2 rỗng**). Giỏ không được khôi phục. 2/2 | 🔴 (knowledge-base: danh sách rỗng vẫn bấm bước tiếp, BUG-24). Nên chuyển về danh sách thay vì hiện Tổng quan rỗng (IMP-09). `problem_user` khác: xem O-43 |
| O-19 | Giỏ → Thông tin → Tổng quan → Hoàn tất | Giỏ trống: Checkout (BUG-19), nhập đủ, Continue, Finish; và mở thẳng `/checkout-step-two.html` khi giỏ trống | Tổng quan rỗng, `Item total: $0` (không có `.00`), `Tax: $0.00`, `Total: $0.00`; Finish → "Thank you for your order!". 2/2 | 🔴 BUG-24; định dạng `$0` (Q7, BUG-25). Bắt đầu từ BUG-19 của SD-102 |
| O-20 | Thông tin → Tổng quan | Đã đăng nhập, giỏ có Backpack, **mở thẳng** `/checkout-step-two.html` (không qua Thông tin) | Tổng quan hiện đủ sản phẩm và số tiền, `Finish` **đặt hàng được** mà không có tên, zip. PDF không có phần `SHIP TO`. 2/2. Ngoài ra mở thẳng `/checkout-step-one.html` khi **giỏ trống** cũng vào được (2/2) | 🔴 Bỏ qua được AC-2 (Q3, BUG-26). Giỏ trống vào bằng URL: **biến thể BUG-19** (cùng cổng "giỏ trống không vào thanh toán", review C4) |
| O-21 | Hoàn tất | Đã đăng nhập, giỏ 2 sản phẩm, **mở thẳng** `/checkout-complete.html` | Hiện `Thank you for your order!` và đoạn "dispatched…" dù **chưa đặt hàng**; số giỏ **vẫn 2**, `cart-contents` còn `[4,2]`; **không có** nút `Generate PDF order`; Back Home về danh sách, số giỏ vẫn 2. 2/2 | 🔴 Báo đặt hàng thành công sai (Q3, BUG-27) |
| O-22 | Cả 3 | **Chưa đăng nhập**, mở thẳng từng trang (có và không có `cart-contents` trong `localStorage`) | Về `/` với thông báo đúng đường dẫn: `Epic sadface: You can only access '/checkout-step-one.html' when you are logged in.` (tương tự `'/checkout-step-two.html'`, `'/checkout-complete.html'`). 2/2 | ✅ AC-7 |
| O-23 | Cả 3 | Chưa đăng nhập, **tự tạo cookie** `session-username=standard_user` (+ `cart-contents=[4]`), mở từng trang | **Vào được cả 3 trang**; Tổng quan hiện Backpack, `Total: $32.39`; bấm Finish **đặt hàng được**. Cookie `locked_out_user` hoặc tên lạ thì bị chặn về `/`. 2/2 | 🔴 Biến thể BUG-02 (SD-101 chỉ kiểm `/inventory.html`, SD-102 kiểm giỏ và chi tiết) |
| O-24 | Thông tin + Tổng quan | Menu → Logout ở Thông tin / Tổng quan, rồi Back | Ở lại `/` với thông báo `…'/checkout-step-one.html'…` / `…'/checkout-step-two.html'…`, không xem lại được trang. 2/2 | ✅ AC-7 |
| O-25 | Thông tin + Tổng quan (menu) | Menu có `All Items`, `Dynamic Catalog`, `About`, `Logout`, `Reset App State`. `All Items` ở Thông tin. `Reset App State` ở Thông tin và Tổng quan | All Items → `/inventory.html`. Reset ở Thông tin: số giỏ mất, giá trị đã nhập giữ. Reset ở **Tổng quan**: số giỏ mất, `cart-contents` bị xóa, **nhưng trang vẫn liệt kê sản phẩm và số tiền**; bấm Finish → đặt hàng thành công với các sản phẩm đó (PDF liệt kê Backpack, Onesie, `Total $41.02`). 2/2 | 🔴 Biến thể BUG-05 (knowledge-base: Reset phải thấy ngay); việc Finish vẫn tạo đơn là BUG-35 (cùng cơ chế O-40, Q12) |
| O-26 | Cả 3 | `standard_user` vào Tổng quan, Logout; `visual_user` đăng nhập cùng trình duyệt, Checkout, Finish; `standard_user` đăng nhập lại | `visual_user` thấy và **đặt hàng bằng giỏ của `standard_user`** (Backpack); `standard_user` đăng nhập lại thấy giỏ **trống**. Ô Thông tin của `visual_user` trống (thông tin đã nhập không lộ sang người sau). **Chiều ngược lại cũng vậy** (review A3, 2/2): `visual_user` thêm Onesie, đăng xuất; `standard_user` đăng nhập thấy số giỏ `1`, Checkout đặt được Onesie; `visual_user` đăng nhập lại: giỏ trống | 🔴 Biến thể BUG-07 ở chiều ghi / xóa qua đặt hàng, **cả 2 chiều** (bài học L1, L11) |
| O-27 | Hoàn tất | `Generate PDF order` (sau khi đặt bình thường) | Tải file `swag-labs-order-<YYYY-MM-DD_HH-mm-ss>.pdf` (~3 KB). Nội dung: `Swag Labs`, `Order Receipt`, `ORDER DETAILS`, `Order Date` (vd `November 25, 2026 at 4:01 PM`), `SHIP TO` + `<First> <Last>` + `<Zip>`, `ITEMS` (tên, giá), `Item total`, `Tax`, `Total` (khớp Tổng quan), `Thank you for your order! It has been dispatched, and will arrive just as fast as the pony can get there.` Không có lỗi trang. 2/2. Cột tiêu đề là `DESCRIPTION` nhưng in **tên** sản phẩm, không có mô tả (review A5). `visual_user`, `performance_glitch_user`: nội dung giống `standard_user`; `problem_user`: in số gấp đôi (BUG-29). PDF in Item total **đã làm tròn** (`59.98`) trong khi Tổng quan hiện `$59.980000000000004` (review A1): biên nhận và Tổng quan lệch nhau | Không có trong ticket (Q6) |
| O-28 | Hoàn tất | PDF khi tên có dấu tiếng Việt (`Nguyễn` / `Thị Ánh`); khi tên chỉ có khoảng trắng; khi bỏ qua Thông tin (O-20) | Chữ ngoài bảng Latin-1 bị **sai ký tự** trong PDF (`ễ`, `ị` thành ký tự khác; `Ánh` đúng). Khoảng trắng: `SHIP TO` trống. Bỏ qua Thông tin: không có phần `SHIP TO` | (Q6, IMP-05). Đọc bằng cách giải mã text trong file PDF, chưa mở bằng trình đọc PDF |
| O-29 | Thông tin | `problem_user`: gõ vào Last Name (bàn phím và `fill`) | Ký tự gõ ở Last Name **đi vào ô First Name** (mỗi phím thay toàn bộ First Name bằng ký tự vừa gõ: gõ `Lee` → First Name `e`), Last Name **luôn trống** → luôn báo `Error: Last Name is required`, **không thể sang Tổng quan**. First Name, Zip gõ bình thường. 2/2 | 🔴 Không mua được hàng (BUG-28) |
| O-30 | Tổng quan | `problem_user` (vào bằng URL vì O-29 chặn), 8 giỏ | Giá từng dòng đúng, nhưng **Item total = 2 × tổng thật**: Backpack $59.98 (đúng $29.99); Bike Light $19.98; Onesie $15.98; Bolt T-Shirt $31.98; Fleece Jacket $99.98; Backpack + Onesie $75.96; cả 6 $259.88; Backpack + Bike Light + Onesie **`$95.93999999999998`** (không làm tròn: cùng nguyên nhân BUG-25, O-41). Reviewer quét: 63/63 tổ hợp gấp đôi. Tax = 8 % của số sai, Total sai theo (vd `$103.62` thay vì `$51.81`). PDF cũng in số sai. 2/2 | 🔴 Sai số tiền (BUG-29; định dạng: BUG-25) |
| O-31 | Tổng quan → Hoàn tất → Danh sách | `problem_user`: Finish, rồi Back Home | Sang Hoàn tất "Thank you for your order!" nhưng **giỏ không trống**: số giỏ `3`, `cart-contents` còn `[4,0,2]`. Back Home: 3 nút `Remove`, số giỏ còn. 2/2 | 🔴 Vi phạm AC-5, AC-6 (BUG-30) |
| O-32 | Tổng quan → Chi tiết | `problem_user`: bấm tên sản phẩm ở Tổng quan | **Mở sai** chi tiết, lệch **+1 với cả 6 sản phẩm**: Backpack → id 5 (Fleece Jacket), Bike Light → id 1 (Bolt T-Shirt), Onesie → id 3 (Red T-Shirt) (test-design 2/2); Bolt → id 2, Red T-Shirt → id 4, **Fleece Jacket → id 6 (không tồn tại)** (review A6). `standard_user`, `error_user`, `visual_user`, `performance_glitch_user` mở đúng cả 6 (`error_user`: trang chi tiết dính BUG-21 của SD-102, review-script-gen A1) | 🔴 Biến thể BUG-11 ở trang Tổng quan (bài học L10) |
| O-33 | Thông tin | `error_user`: gõ vào Last Name | Ô Last Name **không nhận ký tự** (luôn trống); **mỗi phím** sinh lỗi JavaScript (`pageerror`) `Cannot read properties of undefined (reading 'value')` và 1 request `POST` tới `submit.backtrace.io`. First Name, Zip bình thường. 2/2 | 🔴 (BUG-31) |
| O-34 | Thông tin → Tổng quan | `error_user`: Continue khi Last Name trống | Bỏ qua kiểm tra Last Name: `Ann` / trống / trống → `Error: Postal Code is required`; `Ann` / trống / `70000` → **sang Tổng quan** (đơn không có họ). 2/2 | 🔴 Vi phạm AC-2 (BUG-32) |
| O-35 | Tổng quan | `error_user`: bấm `Finish` (2 lần) | **Không chuyển trang**, ở lại Tổng quan; lỗi JavaScript `wa.cesetRart is not a function`, 1 `POST` tới `submit.backtrace.io` mỗi lần bấm; giỏ **không trống** (`[4,0,2]`, số giỏ 3). Mở thẳng `/checkout-complete.html` thì thấy trang thành công (không có nút PDF), giỏ vẫn còn. 2/2 | 🔴 Không đặt hàng được (BUG-33) |
| O-36 | Cả 3 | `visual_user`: so **mọi phần tử** có `data-test` (vị trí, kích thước, chữ, màu, font, transform; sai số 3 px) với `standard_user` ở 3 trang, kể cả hộp lỗi | Chỉ khác: biểu tượng giỏ lệch (x 1220, y 10 → x 1034, y 39) và **xoay ~3°** (`matrix(0.99863, 0.052336, …)`), nút menu xoay ~3°, ở **cả 3 trang**. Ô nhập, nút, số tiền, chữ ở Hoàn tất, hộp lỗi: giống hệt | 🔴 Biến thể BUG-16 (SD-102 kiểm 3 trang của SD-102) |
| O-37 | Cả 3 | `performance_glitch_user`: đo từng bước, 2 lần | Mở Thông tin, Continue, Finish: 55–95 ms (như `standard_user`). **Back Home và Cancel ở Tổng quan** (đều về `/inventory.html`) mất **~5,1 giây** (5111 / 5102 ms; `standard_user` 61 ms). `Continue Shopping` ở giỏ cũng ~5,1 giây → chậm là do **mở trang danh sách**, cùng mức với BUG-03 (đăng nhập ~5,1 giây) | Q11 chốt: **biến thể BUG-03, chỉ ghi nhận**. Không đánh fail theo thời gian (knowledge-base) |
| O-38 | Cả 3 | Console và request ra ngoài của `standard_user` ở 3 trang (mốc so sánh) | Console: `Permissions policy violation: unload is not allowed in this document.` và 2 lỗi 401 tới `events.backtrace.io` (giống SD-101 O-19). Không có `pageerror`, không gọi `submit.backtrace.io`. `problem_user`, `visual_user`, `performance_glitch_user`: giống `standard_user`. `error_user`: xem O-33, O-35 | Mốc cho TVP-044 |
| O-39 | Cả 3 | Các tài khoản đặc biệt: những thao tác không thấy lỗi | `visual_user`, `performance_glitch_user`: cả luồng đúng như `standard_user` (gõ, kiểm tra trống, Continue, sản phẩm, số tiền, Cancel 2 trang, Finish, giỏ trống, Back Home, PDF có `SHIP TO`). `problem_user`: Cancel ở Thông tin và Tổng quan đúng; sản phẩm, giá dòng đúng. `error_user`: Cancel 2 trang, sản phẩm, số tiền đúng; link tên mở đúng chi tiết **nhưng trang chi tiết dính BUG-21** (SD-102: mất mô tả, lỗi render, 1 request báo lỗi; review-script-gen A1) | ✅ Dùng làm test dương tính (TVP-043) |
| O-40 | Tổng quan → Hoàn tất | Cùng phiên, giỏ `[4,2]`: mở Tổng quan ở **tab 1 và tab 2**; Finish ở tab 1; rồi Finish ở tab 2 | Tab 1 đặt xong, giỏ bị xóa (`cart-contents` null). Tab 2 **vẫn hiện 2 sản phẩm**, `$37.98 / $3.04 / $41.02`; Finish ở tab 2 → `Thank you for your order!` **lần 2, đủ sản phẩm** (đơn trùng có tiền). Review A2 2/2; điều phối viên kiểm lại 2/2; test-design kiểm lại với 5 tài khoản (O-43) | 🔴 Finish đặt theo trang đang hiện, không kiểm giỏ hiện tại: cùng cơ chế với trường hợp Reset ở O-25 (Q12, BUG-35) |
| O-41 | Tổng quan | `standard_user` thêm `Bike Light` rồi `Fleece Jacket` từ danh sách → giỏ → Checkout → Continue; và đặt `cart-contents` thành các tổ hợp khác | `Item total: $59.980000000000004` (Tax `$4.80`, Total `$64.78` vẫn đúng). Cũng bị: `[2,5]` `$57.980000000000004`, `[0,1,2,4]` `$63.959999999999994`, `[0,1,2,5]` `$83.96000000000001`, `[4,3,2,1,0]` `$79.94999999999999`. Phụ thuộc **tổ hợp và thứ tự thêm**: reviewer quét 20/63 tổ hợp bị ở ít nhất một thứ tự (26/126 thứ tự). Giống hệt ở `visual_user`, `performance_glitch_user`, `error_user` (O-43); `problem_user` bị ở số gấp đôi (vd `[4,3,2,1,0]` `$159.9`, 1 chữ số lẻ). PDF in số đã làm tròn (`59.98`), lệch Tổng quan. Review A1 2/2 qua giao diện; điều phối viên kiểm lại; test-design kiểm lại 5 tổ hợp × 5 tài khoản | 🔴 Cộng số thực không làm tròn khi hiển thị Item total (Q7, BUG-25, mức đề xuất Medium) |
| O-42 | Cả 3 | Các trường hợp **không thấy lỗi** (review A7, reviewer 2/2; test-design kiểm lại phần đăng xuất ở O-43) | Đăng xuất ở **Hoàn tất** rồi Back → `/` với `Epic sadface: You can only access '/checkout-complete.html' when you are logged in.`; Reset App State ở Hoàn tất → số giỏ và `cart-contents` mất; `All Items` ở Tổng quan → danh sách, số giỏ giữ; **đơn thứ 2** sau đơn thứ nhất: 3 ô trống, Onesie `$7.99 / $0.64 / $8.63`, Finish làm trống giỏ; Back Home → Back → Hoàn tất → Forward → danh sách, không có số giỏ; mở thẳng 3 trang với 5 tài khoản: không có `pageerror`, không gọi `submit.backtrace.io` | ✅ Phủ dương tính (TVP-037, TVP-044, TVP-047, TVP-056, TVP-057) |
| O-43 | Cả 3 | **Thao tác chung × 5 tài khoản** (bổ sung sau review B1): Enter, khoảng trắng, ô trống (tô đỏ), mở thẳng URL, Back sau khi đặt, đơn rỗng, Reset ở Tổng quan, Logout + Back, tải lại, 2 tab, cookie giả, định dạng tiền, tải lại Hoàn tất. Mỗi tài khoản 1 lần (phiên sạch, giỏ đặt bằng `cart-contents`); `standard_user` đã có 2/2 ở các O tương ứng | Kết quả chi tiết: **bảng 2** của mục ma trận. Khác `standard_user`: `problem_user` Back sau khi đặt thấy Tổng quan **còn 2 sản phẩm, `$75.96`** (do BUG-30 + BUG-29) và Finish lại được (đơn trùng có tiền); 2 tab: tab 1 đặt xong giỏ vẫn còn `[4,2]`; khoảng trắng bị BUG-28 che (báo Last Name). `error_user`: khoảng trắng ở First + Zip sang Tổng quan (Last Name bỏ qua, BUG-32); mọi thao tác cần Finish đều **–** (BUG-33) | Bằng chứng cho các ô "lỗi chung" (review B1) |
| O-44 | Tổng quan → Hoàn tất | (test-impl, 2026-11-25, 2/2) Cùng phiên: tab 1 ở Tổng quan với giỏ `[4]`; **tab 2 thêm Onesie** (giỏ thành `[4,2]`); Finish ở tab 1. Và ngược lại: tab 1 ở Tổng quan với `[4,2]`; **tab 2 bỏ Onesie** (giỏ `[4]`); Finish ở tab 1 | Thêm ở tab 2: tab 1 vẫn hiện `Total: $32.39`, Finish → `Thank you for your order!`, PDF chỉ có `Sauce Labs Backpack`, `Total 32.39`; `cart-contents` bị **xóa** (null) nên Onesie **mất** (không được đặt, không còn trong giỏ). Bỏ ở tab 2: Finish đặt **cả Onesie đã bỏ** (PDF `Sauce Labs Backpack`, `Sauce Labs Onesie`, `Total 41.02`). Chỉ thử `standard_user` | 🔴 Biến thể BUG-35 (Finish đặt theo trang đang hiện, không theo giỏ hiện tại: vi phạm Q12), cả 2 chiều (bài học L1, L14) |
| O-45 | Thông tin → Tổng quan → Hoàn tất | (test-impl 2/2; review-test-impl A2 3/3, đếm `history.pushState`) Bấm **2 lần liên tiếp** (double click) `Continue` và `Finish`; so `history.length` với bấm 1 lần | Continue 2 lần: sang Tổng quan, đúng 2 dòng (không trùng), nhưng `history.length` **tăng 2** (2 lần `pushState('/checkout-step-two.html')`). Finish 2 lần: sang Hoàn tất, số giỏ mất, `cart-contents` null, không có `pageerror`, PDF đúng 2 sản phẩm `37.98 / 3.04 / 41.02`; `history.length` **tăng 2** (2 lần `pushState('/checkout-complete.html')`): Back lần 1 vẫn ở Hoàn tất, Back lần 2 về Tổng quan rỗng. Bấm 1 lần: mỗi nút tăng 1. Web demo không có danh sách đơn nên không quan sát được đơn thứ 2 | Trình xử lý nút chạy 2 lần (không chặn bấm lặp), xảy ra cả ở nút không tạo dữ liệu (Continue), không phải dấu hiệu riêng của việc tạo đơn. 🔴 **BUG-36** (Low): người dùng quyết định 2026-11-25, thay quyết định HITL #2 "không phải bug", vì người dùng phải bấm Back 2 lần. Expected: nút `Continue` / `Finish` chỉ xử lý **một lần** dù bấm lặp (chặn bấm lặp): `history.length` tăng đúng 1, một lần Back về trang trước (BR-14). TC-052 (`test.fail()`) |
| O-46 | Tổng quan → Hoàn tất | (review-test-impl A3, 2/2) Cùng phiên: tab 1 ở Tổng quan giỏ `[4,2]`; tab 2 **Logout** (cookie mất, `cart-contents` vẫn `[4,2]` do BUG-07); bấm Finish ở tab 1 | Bị chặn đúng về `/` với `Epic sadface: You can only access '/checkout-complete.html' when you are logged in.` (AC-7 ✅), **nhưng `cart-contents` bị xóa** (`[4,2]` → null): giỏ mất mà không có đơn nào | 🔴 Biến thể (6) của BUG-35, xác nhận ở HITL #2 (2026-11-25) cùng quy tắc mới "không tạo được đơn thì giỏ phải giữ nguyên" (BR-10). Đối chứng (qa-reviewer 2/2): bấm Cancel thay vì Finish thì giỏ còn → giỏ mất do Finish. Tab 2 đăng nhập `visual_user` rồi Finish ở tab 1 = BUG-07, không cấp số. Chiều "phiên đổi" của bài học L14 |
| O-47 | Hoàn tất (PDF) | (executor 2026-11-26, review-executor A1: 4 múi giờ) Đặt đơn, bấm `Generate PDF order` với `timezoneId` Asia/Ho_Chi_Minh, UTC, America/New_York (+ 1 múi giờ reviewer thử) | **Giờ trong tên file luôn là UTC** (`swag-labs-order-2026-11-26_07-16-10.pdf` khi máy ở UTC+7 là 14:16), còn `Order Date` trong biên nhận **đúng giờ máy** người dùng (`2:23 PM` / `7:23 AM` / `2:23 AM` / `9:23 PM`). Dữ liệu đơn đúng; chỉ tên file lệch giờ, không có hậu tố `Z` để biết là UTC. Trường hợp "file mang ngày hôm sau" (đặt tối ở UTC−5) là suy ra, chưa quan sát | 💡 Cải tiến IMP-12 (Q14, HITL #3 2026-11-26: không phải bug) |

> **Lưu ý từ lần khám phá:** (1) trang Tổng quan **cũng có** `data-test="cart-list"` và `inventory-item` như trang giỏ: mốc chờ phải là phần tử riêng (`finish` cho Tổng quan, `checkout` cho giỏ, `firstName` cho Thông tin, `complete-header` cho Hoàn tất); một lần script đọc nhầm Tổng quan là giỏ vì chờ `cart-list` (bài học L3).
> - (2) Bấm Finish rồi kiểm tra ngay có thể còn thấy nút `finish` của trang cũ: chờ `complete-header`.
> - (3) Ảnh ở Hoàn tất tải chậm hơn trang (lúc đầu cao 0 px): chờ ảnh tải xong trước khi so bố cục.
> - (4) Kích thước ô nhập lệch 2 px giữa các lần chạy do font tải muộn: chờ `document.fonts` xong rồi mới so.

## Ma trận tài khoản × trang × thao tác

- ✅ đúng như `standard_user` · ❌ lỗi · ⚠️ chạy được nhưng có lỗi kèm · – không áp dụng / không tới được.
- **Bảng 1** là thao tác chính theo AC; **bảng 2** là các thao tác có lỗi chung (BUG-22 → BUG-27, BUG-34, BUG-35, biến thể BUG-02 / BUG-05 / BUG-19) đã thử với **từng** tài khoản (O-43).
- `problem_user` không qua được Thông tin, nên các cột sau đó kiểm bằng cách mở thẳng `/checkout-step-two.html`. **test-impl tách TC theo từng tài khoản, mỗi TC một bug.**

**Bảng 1: thao tác chính**

| Tài khoản | Thông tin: gõ 3 ô | Thông tin: báo ô thiếu (AC-2) | Continue | Cancel (Thông tin) | Tổng quan: sản phẩm, giá dòng | Tổng quan: Item total / Tax / Total | Tổng quan: Payment / Shipping | Tổng quan: bấm tên SP | Cancel (Tổng quan) | Finish | Hoàn tất: nội dung | Giỏ trống sau Finish | Back Home | PDF | Bố cục | Console / lỗi JS |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `standard_user` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (mốc O-38) |
| `problem_user` | ❌ Last Name vào First Name (BUG-28) | ⚠️ thông báo đúng, nhưng Last Name luôn trống | ❌ không qua được (BUG-28) | ✅ | ✅ | ❌ gấp đôi, không làm tròn (BUG-29) | ✅ | ❌ mở sai chi tiết, cả 6 sản phẩm (BUG-11 biến thể) | ✅ | ⚠️ chuyển trang được, nhưng đơn sai số tiền (BUG-29) và giỏ còn (BUG-30) | ✅ | ❌ giỏ còn (BUG-30) | ⚠️ về danh sách nhưng còn `Remove` (BUG-30) | ⚠️ tải được, số tiền gấp đôi (BUG-29); không có `SHIP TO` vì vào bằng URL (không phải lỗi riêng) | ✅ | ✅ |
| `error_user` | ❌ Last Name không nhận (BUG-31) | ❌ bỏ qua Last Name (BUG-32) | ⚠️ sang được khi thiếu Last Name (BUG-32) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ không chuyển trang (BUG-33) | – (không tới được; mở thẳng URL thì giống) | ❌ (BUG-33) | ✅ (từ URL thẳng) | – (không có nút) | ✅ | ❌ `pageerror` + `submit.backtrace.io` (BUG-31, BUG-33) |
| `visual_user` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ giỏ, menu lệch và xoay (BUG-16 biến thể) | ✅ |
| `performance_glitch_user` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ chậm ~5,1 giây (Q11) | ✅ | ✅ | ✅ | ✅ chậm ~5,1 giây (Q11) | ✅ | ✅ | ✅ |
| `locked_out_user` | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – (không đăng nhập được, SD-101; cookie giả bị chặn O-23) |

**Bảng 2: thao tác có lỗi chung × 5 tài khoản** (O-43; ✅ = giống `standard_user`, kể cả khi `standard_user` cũng lỗi; cột ghi expected đúng và bug)

| Tài khoản | Enter trong ô (BUG-23) | Chỉ khoảng trắng (BUG-34) | Thiếu ô: chỉ ô thiếu tô đỏ (BUG-22) | Mở thẳng Tổng quan, chưa nhập (BUG-26) | Mở thẳng Thông tin, giỏ trống (BUG-19 biến thể) | Mở thẳng Hoàn tất, chưa đặt (BUG-27) | Back sau khi đặt (BUG-24) | Đơn rỗng: Finish (BUG-24) | Reset ở Tổng quan rồi Finish (BUG-05 biến thể, BUG-35) | 2 tab (BUG-35) | Định dạng tiền (BUG-25) | Cookie giả cùng tên (BUG-02 biến thể) | Logout + Back (Tổng quan, Hoàn tất) | Tải lại Tổng quan | Tải lại Hoàn tất: còn nút PDF (Q6) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `standard_user` | ❌ về giỏ | ❌ sang Tổng quan | ❌ cả 3 ô | ❌ vào được, đặt được | ❌ vào được | ❌ "Thank you…", giỏ còn 2 | ❌ Tổng quan rỗng `$0`, Finish lại được | ❌ đặt được | ❌ trang còn 2 SP, Finish đặt được | ❌ tab 2 đặt lần 2 | ❌ `$59.980000000000004` | ❌ vào cả 3 trang | ✅ bị chặn | ✅ giữ `$41.02` | ⚠️ mất nút |
| `problem_user` | ✅ (về giỏ) | – bị BUG-28 che (báo Last Name) | ✅ (cả 3 ô) | ✅ (vào được; số gấp đôi BUG-29) | ✅ | ✅ | ⚠️ **khác**: Tổng quan còn 2 SP `$75.96`, Finish lại được (BUG-30 + BUG-29) | ✅ | ✅ | ⚠️ tab 2 đặt lần 2; tab 1 đặt xong giỏ vẫn còn (BUG-30) | ✅ (`$119.96000000000001`, số gấp đôi) | ✅ | ✅ | ✅ | ✅ (mất nút) |
| `error_user` | ✅ (về giỏ) | ⚠️ First + Zip khoảng trắng sang Tổng quan; Last Name bỏ qua (BUG-32) | ✅ (cả 3 ô) | ✅ | ✅ | ✅ | – Finish lỗi (BUG-33) | – Finish lỗi (BUG-33) | ⚠️ trang còn 2 SP; Finish lỗi (BUG-33) | – Finish lỗi (BUG-33) | ✅ (`$59.980000000000004`) | ✅ | ✅ | ✅ | – không tới được |
| `visual_user` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `performance_glitch_user` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `locked_out_user` | – | – | – | – | – | – | – | – | – | – | – | – (cookie bị chặn) | – | – | – |

> Bổ sung khi viết test case và sau review-test-impl (O-44, O-45, O-46): Finish khi giỏ đổi ở tab khác (thêm / bỏ sản phẩm), bấm đúp Continue / Finish, đăng xuất ở tab khác rồi Finish **mới thử với `standard_user`**.
> - Tài khoản đặc biệt dùng cùng mã Finish nên dự kiến giống (BUG-35 đã thấy ở cả 4 tài khoản đặt hàng được, O-43); `error_user` không Finish được (BUG-33).
> - HITL #2 (quyết định 7): chấp nhận các ô "lỗi chung" chỉ test bằng `standard_user`
> - Bug report ghi "5 tài khoản" dẫn nguồn O-43 (phân tích), không trích như kết quả chạy
> - Khi bug được sửa, **confirmation test** chạy lại thao tác đó với cả 5 tài khoản (một lần, không vào bộ hồi quy).

## Dependencies
- SD-101 Đăng nhập (fixture đã đăng nhập; cookie `session-username`; BUG-02, BUG-03).
- SD-102 Giỏ hàng: điểm vào là nút Checkout ở `/cart.html`; giỏ lưu ở `localStorage` khóa `cart-contents` (BUG-05, BUG-07, BUG-11, BUG-16, BUG-19).
- `tests/data/products.ts`: giá chuẩn để tính Item total / Tax / Total kỳ vọng (không đọc số từ trang để so với chính trang).
- `submit.backtrace.io` (báo lỗi của `error_user`), `events.backtrace.io` (401 ở mọi tài khoản): dịch vụ bên thứ 3.
- Tải file (download) của trình duyệt cho nút `Generate PDF order`.

## Phạm vi test
- **Trong phạm vi**:
   - AC-1 → AC-7 với `standard_user`
   - Ma trận 5 tài khoản đăng nhập được (quy tắc knowledge-base)
   - Kiểm tra ô trống, khoảng trắng, chuỗi dài, ký tự đặc biệt, phím Enter
   - Số tiền nhiều giỏ
   - Mở thẳng URL từng bước (đã / chưa đăng nhập, phiên giả mạo)
   - Back / Forward / tải lại
   - Reset App State, Logout ở cả 3 trang
   - Giỏ của tài khoản khác bị đặt hàng, cả 2 chiều (BUG-07)
   - Đặt hàng chỉ một lần (2 tab, sau Reset, Back: Q12)
   - Đơn thứ 2
   - Định dạng tiền với giỏ có lỗi số thực
   - Giỏ trống vào bằng URL (biến thể BUG-19)
   - Lỗi console / mạng
   - Bố cục `visual_user`
   - Nút `Generate PDF order` mức cơ bản (Q6: tải được, nội dung khớp đơn)
   - 3 ô trống lại sau Cancel / Back / tải lại (Q10, kiểm dương tính)
   - Finish khi giỏ đổi ở tab khác (O-44)
   - Bấm 2 lần (O-45)
   - Đăng xuất ở tab khác rồi Finish (O-46).

- **Ngoài phạm vi** (ghi trong `viewpoint.csv` với `scope=out`, hoặc trong mô tả viewpoint liên quan: TVP-013 cho giữ giá trị đã nhập, TVP-033 cho cột `DESCRIPTION` và mất nút PDF sau tải lại):
   - Thanh toán thật, cổng thanh toán, email (ticket)
   - Thêm / bỏ sản phẩm ở danh sách, chi tiết, giỏ và giỏ trống bấm Checkout (SD-102, BUG-19 TC-030)
   - Đăng nhập / đăng xuất (SD-101)
   - `locked_out_user`
   - BVA độ dài khi chưa có giới hạn (knowledge-base) và định dạng (Q8)
   - Hiệu năng (Q11)
   - Giữ giá trị đã nhập (Q10: không giữ là đúng, TVP-013 chỉ kiểm 3 ô trống)
   - Hiển thị địa chỉ giao hàng ở Tổng quan (Q1, IMP-01)
   - Unicode, bố cục cột `DESCRIPTION`, mất nút sau tải lại của PDF (Q6, IMP-05, IMP-10)
   - Accessibility
   - About, Dynamic Catalog
   - Hết hạn phiên.

## Review checklist
| Mục | Kết quả | Ghi chú |
|---|---|---|
| Chức năng được mô tả đầy đủ? | ⚠️ | Đủ luồng chính 3 màn hình. Thiếu: đơn rỗng, mở thẳng URL từng bước, phím Enter, nút `Generate PDF order` có trên trang nhưng không có trong ticket |
| AC đo lường được, testable? | ✅ | Sau HITL #1: thuế, làm tròn, định dạng tiền (Q2, Q7), Payment / Shipping (Q1), thứ tự (Q13), khoảng trắng (Q4), Finish theo giỏ hiện tại (Q12) đã chốt thành BR-2 → BR-10 |
| Validation và error handling? | ✅ | Thứ tự báo lỗi (AC-2), nội dung lấy nguyên văn trên web (knowledge-base), không kiểm định dạng / độ dài (Q8), khoảng trắng coi như trống (Q4), Enter = Continue (Q5) |
| Ràng buộc kỹ thuật / business? | ✅ | BR-1 → BR-12 từ AC và câu trả lời HITL #1; BR-13 từ knowledge-base; BR-10 (bổ sung), BR-14 từ HITL #2 |
| Dependency được liệt kê? | ✅ | SD-101, SD-102. Bổ sung `localStorage`, `products.ts`, dịch vụ bên thứ 3 |
| Edge case, negative? | ⚠️ | Ticket có mục "Chưa rõ" (thuế, độ dài, nguồn thông tin, giỏ trống). Bổ sung qua khám phá: O-04, O-06 → O-09, O-18 → O-21, O-25, O-26; sau review: O-40 (2 tab), O-41 (lỗi số thực), O-43 (thao tác chung × 5 tài khoản) |
| Kiểm soát truy cập? | ⚠️ | Chưa đăng nhập: chặn đúng cả 3 trang (O-22). Phiên giả mạo: vào được và đặt hàng được (O-23, biến thể BUG-02). Đã đăng nhập bỏ qua bước bằng URL: được (O-20, O-21, Q3) |
| Có câu hỏi blocking? | ✅ | 13 câu (6 blocking, 7 non-blocking), **cả 13 đã trả lời ở HITL #1** (2026-11-25): xem [`q-and-a.md`](q-and-a.md). Câu đã có quy tắc chung trong knowledge-base không hỏi lại. HITL #2 (2026-11-25) đã duyệt test case và 9 quyết định: `known-issues.md` mục "Quyết định HITL #2" |

**Bug phát hiện sớm**: xem [`known-issues.md`](known-issues.md) (BUG-22 → BUG-36, kèm biến thể BUG-02, BUG-03, BUG-05, BUG-07, BUG-11, BUG-16, BUG-19; tham chiếu BUG-01).
