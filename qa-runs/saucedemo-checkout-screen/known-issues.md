# Bug phát hiện sớm và lưu ý khi test: SD-103 Thanh toán (saucedemo-checkout-screen)

Bug và vấn đề SD-103 thấy khi phân tích, trước khi chạy test; mỗi bug phải có test bắt được (fail đúng chỗ).

- **Bug**: 15 số mới (BUG-22 → BUG-36) + 7 biến thể bug cũ (BUG-03 chỉ ghi nhận)
- **Mức (dự kiến)**: 1 Critical · 7 High · 7 Medium · 6 Low · 1 hiệu năng (BUG-29 chốt lại Critical 2026-12-03)
- **Trạng thái**: HITL #1 xác nhận (2026-11-25) · HITL #3 duyệt (2026-11-26)
- **Bước sau**: [`defects.md`](defects.md)
- **Nguồn**: [`spec-review.md`](spec-review.md) · [`q-and-a.md`](q-and-a.md)

## Bug đã biết (chia theo màn hình)

- Bug nào test không bắt được tức là test sai.
- Bug chỉ chính thức thành **defect** sau khi chạy test và duyệt ở HITL #3 (`defects.md`).
- **HITL #1 (2026-11-25) đã trả lời cả 13 câu**: mọi bug dưới đây được **xác nhận là bug** theo đề xuất (Q3, Q4, Q5, Q7, Q9, Q12) hoặc theo quy tắc knowledge-base (người duyệt xác nhận danh sách)
- BUG-35 **giữ số riêng** (Q12)
- BUG-22 là **số mới, Low** (Q9)
- Biến thể BUG-03 **chỉ ghi nhận** (Q11).
- Những điều đã chốt **không phải bug** ở mục "Đã chốt không phải bug".
- Cột "Trạng thái" ghi câu đã chốt.
- Cột "Viewpoint / TC phải bắt": TC do test-impl điền (`test-cases.csv`).
- Tài khoản đã thử cho từng bug: bảng 2 của ma trận trong `spec-review.md` (O-43); biến thể O-44 do test-impl thêm (2/2, `standard_user`).
- Cách đánh số và tách biến thể: mục "Quy tắc biến thể và cấp số".

### Chung: lỗi ở nhiều màn hình
| ID | Màn hình | Mô tả | Bằng chứng | Mức (dự kiến) | Viewpoint / TC phải bắt | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-24 | Tổng quan → Hoàn tất | **Đặt được đơn không có sản phẩm**: Tổng quan rỗng (`Item total: $0`, `Tax: $0.00`, `Total: $0.00`) vẫn bấm được `Finish` và hiện "Thank you for your order!". Gặp khi (1) giỏ trống đi qua Checkout (bắt đầu từ BUG-19), (2) mở thẳng `/checkout-step-two.html` khi giỏ trống, (3) **đặt xong bấm Back** của trình duyệt rồi Finish lần nữa (đơn thứ 2 rỗng). `standard_user`, `visual_user`, `performance_glitch_user` giống nhau; `problem_user` ở đường (3) thấy Tổng quan **còn sản phẩm** (do BUG-30) nên thành đơn trùng có tiền (BUG-35); `error_user` không Finish được (BUG-33) | O-18, O-19, O-43 | Low (knowledge-base: danh sách rỗng mà bấm được bước tiếp) | TVP-027, TVP-030 · **TC-028** (đường 1, 2), **TC-029** (đường 3), dự kiến **FAIL**. Đường 3 của `problem_user` (đơn trùng có tiền do BUG-30): TC-032 | HITL #1 xác nhận (knowledge-base): là bug, Low |
| BUG-35 | Tổng quan → Hoàn tất | **Finish tạo đơn từ Tổng quan đã cũ**, không kiểm giỏ hiện tại: (1) **2 tab**: tab 1 đặt xong (giỏ bị xóa), tab 2 vẫn hiện 2 sản phẩm `$41.02`, Finish → đặt **lần 2 đủ sản phẩm**; (2) **sau Reset App State** ở Tổng quan (giỏ đã xóa) Finish vẫn đặt hàng với sản phẩm đang hiện (PDF liệt kê); (3) **Back sau khi đặt**: với `standard_user` Tổng quan rỗng nên rơi vào BUG-24, với `problem_user` giỏ không được làm trống (BUG-30) nên thành đơn trùng có tiền; (4) **giỏ thêm sản phẩm ở tab khác** sau khi mở Tổng quan (`[4]` → `[4,2]`): Finish đặt theo trang cũ (PDF chỉ Backpack, `Total 32.39`) rồi **xóa cả giỏ**, Onesie mất; (5) **giỏ bỏ sản phẩm ở tab khác** (`[4,2]` → `[4]`): Finish **đặt cả Onesie đã bỏ** (PDF `Total 41.02`); (6) **đăng xuất ở tab khác** rồi Finish ở Tổng quan cũ: bị chặn đúng về `/` (AC-7) nhưng `cart-contents` bị **xóa**, giỏ mất mà không có đơn (đối chứng: bấm Cancel trong cùng tình huống thì giỏ còn, nên giỏ mất do Finish: cùng chỗ sửa). Biến thể (4), (5) thêm ở bước test-impl (O-44, 2/2, `standard_user`); (6) thêm sau review-test-impl A3 (O-46, 2/2). Tab 2 đăng nhập tài khoản khác rồi Finish ở tab 1 (đặt đơn bằng giỏ người trước) là BUG-07 (TC-043), không cấp số. Mọi tài khoản đặt hàng được đều bị (1), (2) (O-43) | O-40, O-25, O-43, O-44, O-46 | Medium (đơn trùng có tiền; khác BUG-24 là đơn rỗng) | TVP-055 · **TC-051**: biến thể (1), (2), (4), (5), (6) (TC-051 biến thể 1 → 5), dự kiến **FAIL**. (3): TC-029 (`standard_user`, BUG-24), TC-032 (`problem_user`, BUG-30) | Q12 đã chốt: là bug, **giữ số riêng** BUG-35 (Medium). HITL #2 (2026-11-25): (4), (5) là áp dụng Q12; (6) xác nhận theo quy tắc mới "không tạo được đơn thì giỏ phải giữ nguyên" (bổ sung Q12) |
| BUG-36 | Thông tin → Tổng quan; Tổng quan → Hoàn tất | **Bấm đúp `Continue` / `Finish` chạy trình xử lý 2 lần**: `history.length` tăng 2 (bấm 1 lần tăng 1, 2 lần `pushState` cùng URL), nên **Back lần 1 vẫn ở cùng trang**, phải bấm Back 2 lần mới về trang trước (sau Finish: lần 2 về Tổng quan rỗng). Không có đơn thứ 2 quan sát được, giỏ được làm trống một lần, PDF đúng 2 sản phẩm `41.02`, không có lỗi JavaScript. **Expected**: nút `Continue` / `Finish` chỉ xử lý **một lần** dù bấm lặp (chặn bấm lặp): `history.length` tăng đúng 1, một lần Back về trang trước. Một chỗ sửa chung cho 2 nút (chặn bấm lặp) nên **một bug**; khác điểm kiểm với BUG-35 (Finish dùng dữ liệu cũ) nên **số mới** | O-45 | **Low** (phiền khi điều hướng, không thấy đơn trùng); ưu tiên đề xuất **P3** | TVP-058 · **TC-052**: 2 biến thể (Continue, Finish), dự kiến **FAIL** | Người dùng quyết định ở HITL #2 (2026-11-25), thay quyết định 1 "không phải bug": hiệu ứng người dùng thấy được (phải bấm Back 2 lần) là bug |
| BUG-26 | Thông tin → Tổng quan | Đã đăng nhập, giỏ có hàng, **mở thẳng** `/checkout-step-two.html` là **bỏ qua bước nhập thông tin**: Tổng quan hiện đủ, Finish đặt hàng được mà không có tên, zip (PDF không có `SHIP TO`). Cả 5 tài khoản | O-20, O-43 | Medium (đơn không có thông tin giao hàng, vô hiệu AC-2) | TVP-038 · **TC-040**, dự kiến **FAIL** | Q3 (a) đã chốt: là bug (Medium) |
| BUG-02 (biến thể) | Cả 3 | Bug của SD-101: tự tạo cookie `session-username` với tên tài khoản hợp lệ (đã thử cả 5 tên) là **vào được cả 3 trang thanh toán và đặt hàng được** (SD-101 TC-033 chỉ kiểm `/inventory.html`, SD-102 TC-045 kiểm giỏ và chi tiết). Cùng chỗ sửa (kiểm tra phiên) nên không cấp số mới | O-23, O-43 | High (như BUG-02) | TVP-036 · **TC-038**: **cả 3 trang** + Finish, 5 tên tài khoản, dự kiến **FAIL**, tag `@BUG-02` | Đã duyệt ở SD-101; HITL #1 xác nhận biến thể |
| BUG-05 (biến thể) | Thông tin + Tổng quan | Bug của SD-102: `Reset App State` ở **Tổng quan** xóa giỏ nhưng trang **vẫn liệt kê sản phẩm và số tiền** (5/5 tài khoản). Việc bấm Finish sau đó vẫn tạo đơn là BUG-35 | O-25, O-43 | Medium (như BUG-05) | TVP-026 · **TC-027** (Thông tin: đúng; Tổng quan: lỗi), dự kiến **FAIL**, tag `@BUG-05` | HITL #1 xác nhận (knowledge-base: Reset phải thấy ngay) |
| BUG-07 (biến thể) | Cả 3 | Bug của SD-102: giỏ không gắn tài khoản, nên tài khoản đăng nhập sau **đặt hàng bằng giỏ của tài khoản trước** và làm **trống** giỏ đó, **cả 2 chiều**: `standard_user` → `visual_user` (O-26) và `visual_user` → `standard_user` (review A3). Bài học L1, L11 | O-26 | High (như BUG-07) | TVP-041 · **TC-043**: 2 chiều, dự kiến **FAIL**, tag `@BUG-07` | HITL #1 xác nhận (knowledge-base: dữ liệu gắn tài khoản) |
| BUG-16 (biến thể) | Cả 3 | Bug của SD-102: `visual_user` biểu tượng giỏ lệch (x 1220, y 10 → x 1034, y 39) và xoay ~3°, nút menu xoay ~3°, ở **cả 3 trang thanh toán**. Mọi phần tử khác giống `standard_user` | O-36 | Low (như BUG-16) | TVP-042 · **TC-044**: so tọa độ 3 trang, dự kiến **FAIL**, tag `@BUG-16` | HITL #1 xác nhận (knowledge-base: so tọa độ) |
| BUG-03 (biến thể) | Tổng quan + Hoàn tất | `performance_glitch_user`: `Back Home` và `Cancel` ở Tổng quan mất **~5,1 giây** để hiện danh sách (`standard_user` 61 ms). `Continue Shopping` ở giỏ cũng vậy → chậm ở **trang danh sách**, cùng chỗ với BUG-03 (đăng nhập ~5,1 giây) nên ghi biến thể | O-37 | Vấn đề hiệu năng, chưa có AC | TVP-045 · **TC-046** phải **PASS** (KHÔNG dùng `test.fail()`), ghi lại thời gian, chờ tối đa 10 giây | Q11 đã chốt: biến thể BUG-03 (cùng nguyên nhân BUG-03, BUG-17: trang danh sách vẽ chậm ~5 giây), **chỉ ghi nhận**, không đưa vào bug report; ngưỡng là IMP-08 |

### Màn hình 1: Thông tin (`/checkout-step-one.html`)
| ID | Màn hình | Mô tả | Bằng chứng | Mức (dự kiến) | Viewpoint / TC phải bắt | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-22 | Thông tin | Thiếu **một** ô bắt buộc mà **cả 3 ô** đều viền đỏ và có icon lỗi, kể cả ô đã nhập đúng (6/6 tổ hợp có ít nhất 1 ô đã nhập; tổ hợp trống cả 3 thì cả 3 ô đỏ là đúng; 5/5 tài khoản). Dấu hiệu đo: class `error` + `.error_icon` (class `input_error` luôn có, không dùng: review-test-impl A1). **Cùng kiểu với BUG-01** (trang đăng nhập) nhưng khác form nên cấp số mới | O-04, O-43 | Low (giao diện; tiền lệ SD-101 Q6) | TVP-003 · **TC-003**: 7 tổ hợp thiếu, dự kiến **FAIL** | Q9 đã chốt: là bug giao diện, **Low**, **số mới** BUG-22 (khác form với BUG-01) |
| BUG-23 | Thông tin | Nhấn **Enter** trong bất kỳ ô nào **về trang giỏ** (như bấm Cancel), không kiểm tra và không sang Tổng quan; mất thông tin đã nhập. Cả 5 tài khoản. Nguyên nhân: `Cancel` là nút `type=submit` đứng trước `Continue` trong form | O-09, O-02, O-43 | Medium (người dùng bàn phím không đặt hàng được, tưởng bị đá ra) | TVP-010 · **TC-009**: Enter ở cả 3 ô, khi đủ và khi trống (6 biến thể), dự kiến **FAIL** | Q5 đã chốt: là bug (Medium), Enter = Continue |
| BUG-34 | Thông tin → Tổng quan | Ô **chỉ có khoảng trắng** (hoặc ký tự tab) được coi là đã nhập: cả 3 ô `" "` vẫn sang Tổng quan và đặt hàng được, PDF có `SHIP TO` trống. `standard_user`, `visual_user`, `performance_glitch_user`, `error_user` giống nhau; `problem_user` bị BUG-28 che | O-06, O-43 | Medium (đơn không có thông tin giao hàng) | TVP-005 · **TC-005**: cả 3 ô, từng ô, ký tự tab (5 biến thể), dự kiến **FAIL** | Q4 đã chốt: là bug (Medium), cắt khoảng trắng rồi mới kiểm |
| BUG-19 (biến thể) | Thông tin | Bug của SD-102: **giỏ trống** vẫn vào được bước thanh toán, nay bằng cách **mở thẳng** `/checkout-step-one.html` (SD-102 TC-030 chỉ kiểm nút Checkout). Cùng cổng "giỏ trống không vào thanh toán" nên giữ số cũ (review C4). Cả 5 tài khoản | O-20, O-43 | Low (như BUG-19) | TVP-054 · **TC-042**, dự kiến **FAIL**, tag `@BUG-19` | HITL #1 xác nhận (knowledge-base, SD-102 Q5) |
| BUG-28 | Thông tin | `problem_user`: gõ vào **Last Name** thì ký tự **đi vào First Name** (mỗi phím thay toàn bộ First Name), Last Name luôn trống → luôn báo `Error: Last Name is required`, **không thể đặt hàng** | O-29 | High (không mua được hàng; tiền lệ SD-102 BUG-10, BUG-13) | TVP-014 · **TC-013**, dự kiến **FAIL** | HITL #1 xác nhận (knowledge-base: tài khoản đặc biệt) |
| BUG-31 | Thông tin | `error_user`: ô **Last Name không nhận ký tự**; mỗi phím sinh lỗi JavaScript `Cannot read properties of undefined (reading 'value')` và 1 request tới `submit.backtrace.io` | O-33 | High (không nhập được thông tin bắt buộc) | TVP-015, TVP-044 · **TC-014**: giá trị ô + `pageerror` + request, dự kiến **FAIL** | HITL #1 xác nhận (knowledge-base: tài khoản đặc biệt; lỗi console) |
| BUG-32 | Thông tin → Tổng quan | `error_user`: **bỏ qua kiểm tra Last Name**: `Ann` / trống / trống báo `Error: Postal Code is required`; `Ann` / trống / `70000` **sang Tổng quan** | O-34 | Medium (vi phạm AC-2, đơn thiếu họ) | TVP-016 · **TC-015** (2 biến thể), dự kiến **FAIL** | HITL #1 xác nhận (knowledge-base: tài khoản đặc biệt) |

### Màn hình 2: Tổng quan (`/checkout-step-two.html`)
| ID | Màn hình | Mô tả | Bằng chứng | Mức (dự kiến) | Viewpoint / TC phải bắt | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-25 | Tổng quan | `Item total` **không làm tròn / không định dạng 2 chữ số lẻ**, ngay cả với **`standard_user` ở giỏ thông thường**: thêm Bike Light rồi Fleece Jacket → `Item total: $59.980000000000004` (Tax `$4.80`, Total `$64.78` vẫn đúng); `[2,5]` `$57.980000000000004`; `[0,1,2,4]` `$63.959999999999994`; `[4,3,2,1,0]` `$79.94999999999999`; giỏ rỗng `$0`. Phụ thuộc tổ hợp và thứ tự thêm (20/63 tổ hợp, review A1). Giống ở `visual_user`, `performance_glitch_user`, `error_user`; `problem_user` cùng nguyên nhân trên số gấp đôi (`$95.93999999999998`, `$159.9`). PDF in số đã làm tròn → **Tổng quan và biên nhận lệch nhau** | O-41, O-19, O-30, O-43 | **Medium** (tài khoản chuẩn, giỏ 2 sản phẩm, trường số tiền AC-4 liệt kê; bài học L12) | TVP-021 · **TC-020**: giỏ `[0,5]` (qua giao diện), `[2,5]`, `[0,1,2,4]`, `[0,1,2,5]`, `[4,3,2,1,0]`, giỏ rỗng, 3 tài khoản khác với `[0,5]`, `problem_user` `[4,0,2]` chỉ kiểm định dạng (biến thể 11), quét 120 giỏ khác nhau (63 tổ hợp, giỏ ≥ 2 sản phẩm thêm 2 thứ tự), dự kiến **FAIL**. Giá trị gấp đôi của `problem_user` là BUG-29 (TC-026) | Q7 đã chốt: là bug, **Medium**, mọi số tiền `$x.xx` |
| BUG-29 | Tổng quan | `problem_user`: **Item total gấp đôi** tổng giá thật (vd Backpack $59.98 thay vì $29.99; cả 6 sản phẩm $259.88 thay vì $129.94; 63/63 tổ hợp), Tax và Total tính theo số sai; giá từng dòng vẫn đúng; PDF in số sai | O-30 | **Critical** (2026-12-03, chủ dự án chốt lại: thu sai tiền, cùng mức SD-102 BUG-14; HITL #3 ngày 2026-11-26 đã chốt High cho web demo). Hiện chỉ tới được bằng URL do BUG-28 | TVP-025 · **TC-026**: 6 giỏ, so **giá trị số**, + PDF, dự kiến **FAIL** | HITL #1 xác nhận (knowledge-base: tài khoản đặc biệt) |
| BUG-33 | Tổng quan | `error_user`: bấm **Finish không có tác dụng**: ở lại Tổng quan, lỗi JavaScript `wa.cesetRart is not a function`, 1 request tới `submit.backtrace.io` mỗi lần bấm, giỏ không trống | O-35 | High (không đặt được hàng; cùng mức BUG-28 và tiền lệ SD-102 BUG-10, BUG-13) | TVP-032, TVP-044 · **TC-033**, dự kiến **FAIL** | HITL #1 xác nhận (knowledge-base: tài khoản đặc biệt) |
| BUG-11 (biến thể) | Tổng quan | Bug của SD-102: `problem_user` bấm **tên sản phẩm ở Tổng quan** mở **sai** chi tiết, lệch +1 với **cả 6 sản phẩm** (Backpack → Fleece Jacket, Bike Light → Bolt, Onesie → Red T-Shirt, Bolt → Onesie, Red T-Shirt → Backpack, **Fleece Jacket → `id=6` không tồn tại**). Bài học L10: trang thứ 3 có cùng thao tác | O-32 | High (như BUG-11) | TVP-024 · **TC-025**: **cả 6 sản phẩm** (đặt giỏ bằng `cart-contents`), dự kiến **FAIL**, tag `@BUG-11` | HITL #1 xác nhận (knowledge-base) |

### Màn hình 3: Hoàn tất (`/checkout-complete.html`)
| ID | Màn hình | Mô tả | Bằng chứng | Mức (dự kiến) | Viewpoint / TC phải bắt | Trạng thái |
|---|---|---|---|---|---|---|
| BUG-27 | Hoàn tất | **Mở thẳng** `/checkout-complete.html` khi **chưa đặt hàng** vẫn hiện `Thank you for your order!` và "dispatched…", trong khi giỏ còn nguyên (số giỏ 2). Cả 5 tài khoản | O-21, O-43 | Low (thông báo thành công sai; phải sửa URL tay mới gặp) | TVP-039 · **TC-041**, dự kiến **FAIL** | Q3 (b) đã chốt: là bug (Low) |
| BUG-30 | Hoàn tất | `problem_user`: Finish hiện trang thành công nhưng **giỏ không được làm trống** (số giỏ còn, `cart-contents` còn); Back Home còn nút `Remove`; Back của trình duyệt về Tổng quan còn sản phẩm, đặt lại được | O-31, O-43 | High (vi phạm AC-5, AC-6; dễ đặt trùng đơn) | TVP-031 · **TC-032** (+ Back sau khi đặt rồi Finish lại), dự kiến **FAIL** | HITL #1 xác nhận (knowledge-base: tài khoản đặc biệt) |

### Bug liên quan đã có (không cấp số mới, không viết lại TC)
| ID | Feature gốc | Liên quan tới checkout thế nào | Xử lý ở SD-103 |
|---|---|---|---|
| BUG-19 | SD-102 (Giỏ) | Giỏ trống bấm `Checkout` vào được Thông tin. Là **điểm bắt đầu** của BUG-24 đường (1). Đường URL là biến thể ở trên | Không viết lại TC đường nút (SD-102 TC-030, TVP-040 `scope=out`). Đường URL: TVP-054 |
| BUG-21 | SD-102 (Chi tiết) | Bấm tên sản phẩm ở Tổng quan mở trang chi tiết: `error_user` dính BUG-21 (mất mô tả, console `This component failed to render!`, 1 request `submit.backtrace.io` mỗi trang). Kiểm 2/2 và 11/11 lần chạy TC-048, ngày 2026-11-25 (review-script-gen A1). Cùng trang, cùng chỗ sửa: chính là BUG-21, không phải biến thể | Không cấp số, không viết TC mới. TC-048 không kiểm lỗi ở bước 5 (trang chi tiết), chỉ ghi annotation tham khảo |
| BUG-01 | SD-101 (Đăng nhập) | Cùng kiểu lỗi với BUG-22 (tô đỏ cả ô đúng), khác form | Chỉ tham khảo |

## Đã chốt không phải bug (HITL #1, 2026-11-25)
| Câu | Hành vi hiện tại | Kết luận | Test |
|---|---|---|---|
| Q1 | Tổng quan chỉ có 2 dòng cố định `SauceCard #31337`, `Free Pony Express Delivery!`; không hiện tên / zip | Đúng (expected nguyên văn). Hiện tên / zip là cải tiến IMP-01 | TC-021 kiểm 2 dòng; TVP-020 `scope=out` |
| Q6 | Tải lại trang Hoàn tất mất nút `Generate PDF order`; cột `DESCRIPTION` in tên sản phẩm; chữ tiếng Việt sai trong PDF | Cải tiến IMP-05, IMP-10, chưa tính là bug. PDF trong phạm vi mức cơ bản | TC-034 (nội dung), TC-035 (mở bằng trình đọc PDF); TC-036 **không** assert nút PDF sau tải lại; TVP-034 `scope=out` |
| Q8 | Nhận tên có số, zip có chữ, emoji, 5000 ký tự | Đúng: không kiểm định dạng, độ dài không giới hạn (IMP-07) | TC-006, TC-007; TVP-008 `scope=out` |
| Q10 | 3 ô trống lại sau Cancel, Back / Forward, tải lại | Đúng (IMP-02 chỉ là đề xuất) | TC-012 kiểm 3 ô trống |
| Q11 | `performance_glitch_user` về danh sách chậm ~5,1 giây | Biến thể BUG-03, **chỉ ghi nhận** (không vào bug report), ngưỡng là IMP-08 | TC-046 PASS, ghi thời gian |
| Q13 | Tổng quan theo thứ tự thêm vào giỏ | Đúng (quy tắc BR-7) | TC-017 |

## Vấn đề không phải bug (đề xuất cải tiến)
IMP-01 → IMP-10 trong [`improvements.md`](improvements.md). (IMP-11 "chặn bấm lặp" đã chuyển thành BUG-36.)

## Quyết định HITL #3 (người duyệt, 2026-11-26)
| # | Quyết định | Kết luận |
|---|---|---|
| 1 | Duyệt bug | ✅ **Duyệt cả 21 bug** (15 bug mới BUG-22 → BUG-36 + 6 biến thể BUG-02, 05, 07, 11, 16, 19) theo mức đề xuất trong `triage.md`; **BUG-29: High** |
| 2 | Q14 (giờ tên file PDF là UTC) | **A: cải tiến** IMP-12, không cấp số bug. BUG-37 vẫn là số trống tiếp theo |
| 3 | TC đã duyệt được sửa sau review | Người duyệt đã biết và đồng ý: TC-048 bước 8 chỉ tính lỗi trên trang thanh toán (lỗi trang chi tiết là BUG-21 của SD-102, review-script-gen A1); TC-034 kiểm thêm `Order Date` đúng giờ địa phương (review-executor B1) |
| 4 | Thời gian CI (triage R1) | **B**: giữ 1 worker, `timeout-minutes` 30 |

## Quyết định HITL #2 (người duyệt, 2026-11-25)

- **HITL #2 (2026-11-25) đã duyệt** test case và 9 quyết định (bảng dưới):
- O-44 biến thể (4), (5) và O-46 biến thể (6) của BUG-35 **xác nhận**
- Người duyệt đồng ý thêm quy tắc "**không tạo được đơn thì giỏ phải giữ nguyên**" (bổ sung Q12)
- O-45 lúc đầu chốt không phải bug, **người dùng đổi thành bug BUG-36 (Low)** cùng ngày vì người dùng phải bấm Back 2 lần
- "chặn bấm lặp" là expected của BUG-36, **không** còn là cải tiến (IMP-11 bỏ).

Nguồn: `reviews/review-test-impl.md` mục "Kiểm lại 9 điểm HITL #2 (lần 2)" (đề xuất **cuối** của qa-reviewer), người duyệt đồng ý cả 9 điểm. Đã áp dụng vào `test-cases.csv` (mọi TC `approved`), `test-data.md`, `spec-review.md`, `q-and-a.md`, `improvements.md`.

| # | Quyết định | Kết luận | TC |
|---|---|---|---|
| 1 | O-45: bấm đúp Continue / Finish → 2 mục lịch sử | **Là bug BUG-36 (Low, P3)**: người dùng quyết định ngày 2026-11-25, thay đề xuất "không phải bug" của qa-reviewer, vì sau bấm đúp người dùng phải bấm Back **2 lần** mới về trang trước (Back lần 1 ở lại cùng trang). Expected: một lần bấm đúp = một lần chuyển trang (`history.length` tăng đúng 1), một lần Back về trang trước. Không quan sát được đơn thứ 2. Người dùng quyết định thêm: "chặn bấm lặp" **không** là cải tiến, là expected của BUG-36 (IMP-11 bỏ) | TC-052 (`test.fail()`, BUG-36), TVP-058 |
| 2 | O-44, O-46 là biến thể BUG-35? | (4), (5): **biến thể BUG-35**, áp dụng Q12 (đơn theo giỏ hiện tại). (6): **biến thể BUG-35** (cùng chỗ sửa: Finish xóa giỏ bất kể phiên); người duyệt đồng ý quy tắc mới "**không tạo được đơn thì giỏ phải giữ nguyên**" (bổ sung Q12, ghi ở `q-and-a.md`, BR-10, archive). Expected TC-051 biến thể 5: giỏ sau Finish = giỏ ngay trước Finish (không số cứng). Tab 2 đăng nhập `visual_user` rồi Finish ở tab 1 = BUG-07 (TC-043), không cấp số | TC-051 |
| 3 | TC `problem_user` / `error_user` vào Tổng quan bằng URL | Giữ URL. Chốt chặn BUG-26: (a) TC bug một mục đích chạy chốt chặn **trước**, chỉ gọi `test.fail()` sau khi qua; chốt chặn đỏ → test đỏ "Blocked: BUG-26 đã sửa"; (b) TC nhiều biến thể: annotation `blocked` + bỏ biến thể; (c) TC dương tính giữ nguyên | (a) TC-025, TC-026, TC-032, TC-033; (b) TC-020 biến thể 9, 11; (c) TC-047, TC-048, TC-049 |
| 4 | Quét giỏ | **120 giỏ khác nhau**, 1 context ghi đè `cart-contents`, timeout riêng **180 giây**, không tăng retries, annotation "đã quét n/120 giỏ"; TC-020 chỉ được chấp nhận "fail như mong đợi" khi n = 120; không vào smoke; không gắn `@slow` khi chưa có lệnh dùng | TC-019, TC-020 biến thể 10 |
| 5 | Sai số bố cục | **5 px**, một hằng số dùng chung (như `expectLayoutLike` SD-102), mốc `standard_user` cùng lần chạy, đo sau font + ảnh tải xong; `transform = none` so tuyệt đối; **không** dùng class `visual_failure` làm oracle | TC-044, TC-047, TC-048 |
| 6 | TC làm tay cho PDF tiếng Việt | **Không thêm** (Q6: IMP-05) | (TC-035 dùng chữ Latin) |
| 7 | Ô "lỗi chung" bảng 2 chỉ test bằng `standard_user` | **Chấp nhận**. Bug report ghi "5 tài khoản" dẫn nguồn O-43 (phân tích, 1 lần / tài khoản), không trích như kết quả chạy. Khi bug được sửa, **confirmation test** chạy lại thao tác đó với cả 5 tài khoản (một lần, không đưa vào bộ hồi quy) | TC-005, TC-009, TC-023, TC-028, TC-029, TC-037 → TC-042, TC-051 |
| 8 | TC-020 biến thể 6 (giỏ rỗng `$0.00`) | Đường BUG-19, dự phòng **Back sau khi đặt**; không tới được cả 2 → annotation "không áp dụng" (không assertion). Không dùng đường URL | TC-020 |
| 9 | Locator dựa trên `aria-label` | Không phải quyết định của người duyệt: chuyển thành "Ghi chú cho script-gen" bên dưới | Mọi TC |

## Ghi chú cho script-gen (HITL #2, 2026-11-25)
1. **Locator** (theo thứ tự `CLAUDE.md`; qa-reviewer kiểm 2/2 × `standard_user`, `problem_user`, `error_user`):
   - Nút: `getByRole('button', { name: 'Continue' | 'Cancel' | 'Finish' | 'Back Home' | 'Generate PDF order', exact: true })` (mỗi tên 1 phần tử).
   - Ô nhập: `getByLabel('First Name' | 'Last Name' | 'Zip/Postal Code', { exact: true })` (có `aria-label`); **phải** `exact: true` vì `getByLabel('Name')` khớp 2 ô. Hoặc `getByPlaceholder`.
   - Tên sản phẩm ở Tổng quan: thẻ `a role=button href=#`, tên truy cập `View details for <tên>` (`getByRole('link')` = 0): dùng `getByTestId('item-<id>-title-link')` (hoặc `getByRole('button', { name: 'View details for <tên>' })`).
   - Link giỏ: thẻ `a` không `href`, `role=button` (`getByRole('link', { name: /Cart/ })` = 0, `getByRole('button', { name: /^Cart/ })` = 1). **Số giỏ** đọc `getByTestId('shopping-cart-badge')`, **không** phân tích chữ `aria-label` "Cart, 2 items" (accessibility ngoài phạm vi, TVP-050: không assert nội dung `aria-label`).
   - Tiêu đề Hoàn tất: `getByRole('heading', { name: 'Thank you for your order!' })` hoặc `getByTestId('complete-header')`.
2. **Chốt chặn BUG-26** (quyết định 3): trong TC bug một mục đích, chốt chặn (thấy nút `Finish` sau khi mở thẳng `/checkout-step-two.html`) chạy **trước** `test.fail(true, 'BUG-xx …')`; gọi `test.fail()` trong thân test sau khi chốt chặn qua. Nếu khai báo `test.fail()` trước, assertion chốt chặn đỏ cũng thành "fail như mong đợi" (bài học L4).
3. **Quét giỏ** (quyết định 4): 120 giỏ, 1 context, `test.setTimeout(180_000)`, không tăng `retries`, `test.info().annotations.push({ type: 'sweep', description: 'đã quét n/120 giỏ' })`.
4. **Bố cục** (quyết định 5): hằng số sai số 5 px dùng chung, mốc `standard_user` cùng lần chạy, chờ `document.fonts.ready` và ảnh tải xong; không dùng class `visual_failure`.
5. **Oracle "tô đỏ"** (review-test-impl A1): class `error` so theo token + số `.error_icon`; **không** dùng `input_error` (luôn có).
6. **Expected phủ định**: chờ trạng thái sai tối đa 5 giây (vd `complete-header`, ô `firstName`), không xuất hiện = đúng; hoặc chờ phần tử riêng của trang đúng.

## ⚠️ Lưu ý cho bước viết code và chạy test
1. **Mốc chờ riêng từng trang** (bài học L2, L3):
   - Tổng quan **cũng có** `cart-list` và `inventory-item` như trang giỏ.
   - Dùng `[data-test=firstName]` (Thông tin), `[data-test=finish]` (Tổng quan), `[data-test=complete-header]` (Hoàn tất), `[data-test=checkout]` (Giỏ), `[data-test=inventory-list]` (Danh sách).
   - Sau Finish phải chờ `complete-header`, không kiểm ngay (nút `finish` cũ còn trong DOM một lúc).
2. **Tách phép tính và định dạng** (review D1):
   - TC phép tính (TVP-018, TVP-025) **đọc số trên trang, quy về cent** rồi so với kỳ vọng tính từ `tests/data/products.ts` (cộng theo cent nguyên, `tax = round(itemTotalCents × 0.08)`, Q2 đã chốt), để không đỏ vì BUG-25.
   - TC định dạng (TVP-021) so **chuỗi** `$x.xx` với giỏ có lỗi số thực (`[0,5]`, `[2,5]`, `[0,1,2,4]`) và giỏ rỗng.
   - Không đọc số từ trang để so với chính trang.
   - Cân nhắc quét cả 63 tổ hợp bằng cách đặt `cart-contents` rồi mở Tổng quan (rẻ, bắt được lỗi phụ thuộc tổ hợp).
3. **Bug có biến thể thì TC phủ mọi biến thể** (bài học L1, L10): BUG-23 thử Enter ở **cả 3 ô**, khi đủ và khi trống; BUG-24 thử **cả 3 đường**; BUG-35 thử 2 tab, sau Reset, giỏ thêm / bỏ ở tab khác, đăng xuất ở tab khác; BUG-02 kiểm **cả 3 trang** và Finish; BUG-07 **cả 2 chiều**; BUG-11 **cả 6 sản phẩm**; BUG-16 so tọa độ ở **cả 3 trang**; BUG-29 thử ≥ 3 giỏ. Dùng `expect.soft`.
4. **Mỗi TC một tài khoản, một bug**. `problem_user` không qua được Thông tin (BUG-28): TC của BUG-29, BUG-30, BUG-11 biến thể vào Tổng quan bằng cách **mở thẳng URL** và ghi rõ trong bước test (để TC không phụ thuộc BUG-28). Tương tự `error_user` qua Thông tin bằng cách bỏ trống Last Name (BUG-32) hoặc mở thẳng URL.
5. **Test bug đã biết**: assertion theo **expected đúng** (giống `standard_user`), `test.fail(true, 'BUG-xx: …')` + tag `@BUG-xx`. Đọc lỗi để chắc test fail **đúng assertion của bug**.
6. **Lỗi console / mạng** (knowledge-base, bài học L12): bắt `pageerror` và request tới `submit.backtrace.io`. Mốc `standard_user` có sẵn 401 tới `events.backtrace.io` và cảnh báo `unload`: **không** tính là lỗi (O-38). So **từng trường AC** với `standard_user` trước khi kết luận trang đúng.
7. **Mỗi test dùng phiên sạch** (giỏ ở `localStorage`). Không dùng chung `storageState` có giỏ. TC BUG-07 biến thể cần **một** context cho 2 tài khoản (đăng xuất rồi đăng nhập trên cùng trình duyệt). TC BUG-35 dùng **2 page trong cùng context** (`context.newPage()`).
8. **Không chờ cứng**. `performance_glitch_user`: Back Home / Cancel ở Tổng quan ~5,1 giây → tăng timeout **riêng** bước đó (≥ 10 giây), không tăng `retries`, ghi lại thời gian.
9. **File PDF**:
   - Bắt sự kiện `download`, kiểm tên file và nội dung (chữ nằm trong luồng nén, font WinAnsi).
   - Tải lại trang Hoàn tất làm mất nút (O-17; Q6: cải tiến IMP-10, không assert).
   - Q6 đã chốt: trong phạm vi mức cơ bản.
   - Chữ nằm trong luồng nén (FlateDecode), mỗi đoạn chữ là mảng hex trong toán tử `TJ` (vd `[<537761> 10 <67> …] TJ` = `Swag`): giải nén bằng `zlib` rồi ghép hex là đọc được, không cần thư viện PDF (test-impl kiểm 2/2).
   - Bố cục, chữ đọc được khi mở bằng trình đọc PDF: làm tay (TC-035).
10. **Không kiểm vị trí bằng ảnh chụp từng pixel**: so tọa độ phần tử với `standard_user`, cho phép sai số; chờ font và ảnh tải xong trước khi đo (O-36, lưu ý cuối mục quan sát).
11. **Cột `screen`** của `test-cases.csv` chỉ dùng `Thông tin`, `Tổng quan`, `Hoàn tất` và tổ hợp (`Thông tin → Tổng quan`, `Cả 3`), **không** dùng Giỏ / Danh sách / Chi tiết hay `-` (RTM lấy danh sách màn hình từ dữ liệu, review C1). Điểm vào / ra ghi trong mô tả TC.

## Quy tắc biến thể và cấp số
**Cấp số**: **BUG-xx đánh số chung cả repo**: SD-101 dùng BUG-01 → BUG-04, SD-102 dùng BUG-05 → BUG-21, nên ở đây là **BUG-22 → BUG-36** (BUG-35 thêm sau review-test-design A2; BUG-36 thêm sau quyết định của người dùng ở HITL #2, 2026-11-25).

**Quy tắc biến thể hay số mới** (review C6, `CLAUDE.md` điểm 4):
- **cùng thành phần / cùng chỗ sửa → biến thể của bug cũ** (giữ số cũ, tag `@BUG-xx` cũ); **khác form / khác điểm kiểm → số mới**, ghi "cùng kiểu với BUG-xx".
- Áp dụng ở đây:

- Biến thể: BUG-02 (cookie phiên, dùng chung mọi trang), BUG-03 (trang danh sách tải chậm, cùng chỗ với đăng nhập), BUG-05 (nút Reset App State không cập nhật trang), BUG-07 (`localStorage` không gắn tài khoản), BUG-11 (link tên sản phẩm của `problem_user`), BUG-16 (header của `visual_user`), BUG-19 (cổng "giỏ trống không vào thanh toán", nay đi bằng URL).
- Số mới:
  - BUG-36 (bấm đúp Continue / Finish: trình xử lý chạy 2 lần; một chỗ sửa chung cho 2 nút nên một bug; **không** phải biến thể BUG-35 vì khác điểm kiểm: BUG-35 là Finish dùng dữ liệu cũ)
  - BUG-22 (cùng kiểu BUG-01 nhưng **khác form**: sửa form đăng nhập không đóng được lỗi này)
  - BUG-24 (cổng ở **Finish**, khác cổng ở nút Checkout của BUG-19; đường "Back sau khi đặt" không liên quan BUG-19)
  - BUG-35 (điểm kiểm ở **Finish**, khác nút Reset của BUG-05)
  - BUG-25 gộp cả `standard_user` và `problem_user` vì cùng một chỗ sửa (định dạng Item total).
