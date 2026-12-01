# Q&A sheet: SD-103 Thanh toán (saucedemo-checkout-screen)

Phiếu hỏi đáp duy nhất của SD-103: test-design đặt câu hỏi, người duyệt (PO/BA) trả lời ở HITL #1; câu hỏi chia theo màn hình.

- **Tổng hợp**: 14 câu (6 blocking, 8 non-blocking) · Answered 14 · Open 0
- **Chốt**: HITL #1 (2026-11-25) · Q14 ở HITL #3 (2026-11-26) · HITL #2 bổ sung 1 quy tắc (Q12) và 1 quyết định (BUG-36)
- **Liên quan**: [`spec-review.md`](spec-review.md) · [`known-issues.md`](known-issues.md) · [`improvements.md`](improvements.md) · [`viewpoint.csv`](viewpoint.csv)

## Quy ước
- **Trạng thái**: `Open` (chờ trả lời) · `Answered` (đã chốt).
- **Mã**: O-xx = quan sát trong [`spec-review.md`](spec-review.md). IMP-xx = [`improvements.md`](improvements.md). BUG-xx = [`known-issues.md`](known-issues.md). TVP-xxx = [`viewpoint.csv`](viewpoint.csv).
- **Cách chia**: câu hỏi **chia theo màn hình**: Thông tin (`/checkout-step-one.html`), Tổng quan (`/checkout-step-two.html`), Hoàn tất (`/checkout-complete.html`). Câu ảnh hưởng nhiều màn hình nằm ở mục "Chung".
- **Cột "Loại"**: Blocking = phải trả lời trước khi viết test case.

## Chung: nhiều màn hình
| # | Loại | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|---|
| Q3 | Blocking | **Đã đăng nhập có được mở thẳng URL để bỏ qua bước không?** Trả lời riêng từng ý: **(a)** mở `/checkout-step-two.html` khi chưa nhập thông tin (giỏ có hàng); **(b)** mở `/checkout-complete.html` khi chưa Finish | (a) Tổng quan hiện đủ, Finish đặt hàng được, không có tên / zip (O-20). (b) Hiện "Thank you for your order!" dù chưa đặt, giỏ còn 2 sản phẩm, không có nút PDF (O-21). Cả 5 tài khoản (O-43). AC-2, AC-5 không nói. (Giỏ trống mở thẳng `/checkout-step-one.html` không hỏi ở đây: theo knowledge-base và SD-102 Q5, ghi là biến thể BUG-19) | **Không** cho cả hai: (a) đưa về Thông tin; (b) không hiện thông báo thành công (đưa về danh sách hoặc giỏ). Nếu đồng ý: (a) BUG-26 (Medium), (b) BUG-27 (Low) | Theo đề xuất | Answered | (a) TVP-038, BUG-26; (b) TVP-039, BUG-27. Ý nào trả lời "được" thì viewpoint đó chuyển `scope=out`, bỏ bug tương ứng |
| Q11 | Non-blocking | Xác nhận: `performance_glitch_user` mất ~5,1 giây khi về danh sách (Back Home, Cancel ở Tổng quan) ghi là **biến thể BUG-03**? | Đo 2 lần: 5111 / 5102 ms, `standard_user` 61 ms. `Continue Shopping` ở giỏ cũng ~5,1 giây, nên chậm nằm ở trang `/inventory.html`, cùng chỗ với BUG-03 (đăng nhập ~5,1 giây) (O-37). Theo quy tắc "cùng chỗ sửa → biến thể" (`known-issues.md`) | Ghi **biến thể BUG-03**, không cấp số mới. Test chỉ kiểm thành công, ghi lại thời gian (knowledge-base). Ngưỡng hiệu năng: IMP-08 | Theo đề xuất của qa-reviewer (A, 2026-11-25): **biến thể BUG-03** (cùng nguyên nhân với BUG-03, BUG-17: trang danh sách vẽ chậm ~5 giây, mọi đường vào danh sách), **chỉ ghi nhận**, không đưa vào bug report; test kiểm thành công, ghi thời gian, giới hạn chờ 10 giây; IMP-08 viết lại "danh sách hiện trong 1 giây sau mọi thao tác dẫn tới nó" (cùng đề xuất với SD-102 IMP-04, SD-101 IMP-03). Xem reviews/review-test-design.md mục "Trao đổi HITL #1" | Answered | TVP-045 (PASS, ghi thời gian), TVP-046 `scope=out` |

## Màn hình 1: Thông tin (`/checkout-step-one.html`)
| # | Loại | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|---|
| Q4 | Blocking | **Ô chỉ có khoảng trắng có tính là đã nhập không?** | Cả 3 ô là `" "`, hoặc một ô `"   "` / ký tự tab: đều sang Tổng quan, PDF có `SHIP TO` trống (O-06, chạy 2 lần; 4 tài khoản giống nhau, `problem_user` bị BUG-28 che, O-43). AC-2 chỉ nói "để trống" | **Không.** Cắt khoảng trắng đầu cuối rồi mới kiểm tra; chỉ có khoảng trắng thì báo `… is required` như ô trống. Nếu đồng ý: hiện trạng là bug (BUG-34, Medium vì đơn không có thông tin giao hàng) | Theo đề xuất | Answered | Có: TVP-005 expected báo lỗi, dự kiến FAIL (BUG-34). Không: TVP-005 expected sang Tổng quan, bỏ BUG-34 |
| Q5 | Blocking | **Nhấn Enter trong ô nhập phải làm gì?** | Enter ở bất kỳ ô nào (đủ hay trống) đều **về trang giỏ** như bấm Cancel, mất dữ liệu đã nhập, cả 5 tài khoản. Nguyên nhân: `Cancel` là nút submit đứng trước `Continue` (O-09, O-02, O-43). Trang đăng nhập SD-101 thì Enter = Login (SD-101 O-11) | Enter = **Continue** (kiểm tra ô trống hoặc sang Tổng quan), giống form đăng nhập. Hiện trạng là bug (BUG-23, Medium) | Theo đề xuất | Answered | TVP-010, BUG-23 |
| Q8 | Non-blocking | **Định dạng** của tên và zip: zip có được chứa chữ, tên có được chứa số / emoji? (Độ dài: theo knowledge-base "coi như không giới hạn, test chuỗi rất dài, hỏi PO để làm BVA", không hỏi lại) | Hiện nhận tên có số, zip có chữ, emoji, chữ số toàn chiều rộng; script không chạy (O-08). 5000 ký tự cũng nhận (O-07) | **Không** kiểm định dạng (mã bưu chính quốc tế có chữ, vd Anh, Canada); chấp nhận mọi ký tự. Khi PO đưa quy tắc thì thêm BVA (IMP-07) | Theo đề xuất | Answered | TVP-006 `in` (expected sang Tổng quan); TVP-008 `scope=out` |
| Q9 | Non-blocking | Thiếu một ô mà **cả 3 ô** đều viền đỏ và có icon lỗi: xác nhận là bug như tiền lệ SD-101 Q6, và **ghi số mới BUG-22** hay biến thể BUG-01? | 7/7 tổ hợp thiếu, 5/5 tài khoản (O-04, O-43). (Đính chính review-defects C2: bug ở **6/6 tổ hợp có ít nhất 1 ô đã nhập**; trống cả 3 ô thì cả 3 đỏ là đúng.) Tiền lệ: SD-101 Q6 đã chốt lỗi tương tự ở form đăng nhập là "bug giao diện, Low" (BUG-01). Form khác, chỗ sửa khác | Bug giao diện, mức **Low** (theo SD-101 Q6). Ghi **số mới BUG-22** ("cùng kiểu với BUG-01") theo quy tắc "khác form → số mới" | Theo đề xuất | Answered | TVP-003, BUG-22 |
| Q10 | Non-blocking | Có cần **giữ giá trị đã nhập** khi Cancel rồi quay lại, Back / Forward, tải lại? | 3 ô luôn trống lại; thông tin không lưu ở đâu trong trình duyệt (O-10, O-11). AC-3 chỉ nói giỏ giữ nguyên | Không bắt buộc, không phải bug. Ghi đề xuất IMP-02 | **Không giữ** chữ đã nhập khi Cancel, Back / Forward, tải lại (người duyệt 2026-11-25): hiện trạng (3 ô trống lại) là **đúng**, test kiểm 3 ô trống | Answered | TVP-013 `scope=in`, chuyển thành kiểm **dương tính**: 3 ô trống lại sau Cancel, Back / Forward, tải lại (TC-012). IMP-02 vẫn gửi PO |

## Màn hình 2: Tổng quan (`/checkout-step-two.html`)
| # | Loại | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|---|
| Q1 | Blocking | **Thông tin thanh toán và giao hàng ở Tổng quan phải hiển thị gì?** Thông tin đã nhập ở bước 1 dùng vào đâu? | Ticket ghi "chưa rõ". Luôn là `Payment Information:` `SauceCard #31337` và `Shipping Information:` `Free Pony Express Delivery!`, với mọi giỏ, mọi tài khoản. Tên, zip **không hiện** ở Tổng quan, chỉ có trong PDF sau khi đặt (O-13, O-27) | Chấp nhận 2 dòng chữ cố định hiện tại làm expected (web demo không có màn hình nhập thẻ; thông báo lấy nguyên văn theo knowledge-base). Không hiện tên / zip **không** phải bug; ghi IMP-01 | Theo đề xuất (A): 2 dòng cố định là expected; không hiện tên / zip không phải bug, ghi IMP-01 | Answered | TVP-019 expected nguyên văn; TVP-020 `scope=out`. Nếu PO muốn hiện tên / zip: TVP-020 chuyển `in` và thành bug |
| Q2 | Blocking | **Tỷ lệ thuế và cách làm tròn?** | Ticket ghi "chưa rõ". 8 giỏ của test-design và 63 tổ hợp × 4 tài khoản của reviewer đều khớp **Tax = 8 % × Item total, làm tròn tới cent**; Total = Item total + Tax (O-12). Với 8 % không bao giờ gặp đúng nửa cent, và tính theo tổng hay từng dòng ra cùng số, nên chỉ cần chốt tỷ lệ | Tax = **8 %** của Item total, làm tròn tới cent (theo hiện trạng). Expected tính từ `products.ts` | Theo đề xuất | Answered | TVP-018: kiểm giá trị số. Tỷ lệ khác thì sửa dữ liệu test và có thể thành bug |
| Q7 | **Blocking** | Số tiền có phải **luôn có 2 chữ số lẻ** (`$x.xx`) và Item total có phải **làm tròn tới cent** không? | `standard_user` thêm Bike Light rồi Fleece Jacket thấy `Item total: $59.980000000000004` (Tax, Total vẫn đúng); 20/63 tổ hợp bị ở ít nhất một thứ tự thêm, cả 4 tài khoản đặt hàng bình thường (O-41, O-43). Giỏ rỗng `$0` (O-19); `problem_user` `$95.93999999999998` (O-30). PDF lại in `59.98`: biên nhận lệch Tổng quan (O-27) | **Có**, mọi số tiền dạng `$x.xx`, làm tròn tới cent. Hiện trạng là bug **Medium** (BUG-25: tài khoản chuẩn, giỏ thông thường, trường AC-4 liệt kê) | Theo đề xuất | Answered | Expected chính của AC-4: TVP-021 (định dạng, giỏ `[0,5]`, `[2,5]`, `[0,1,2,4]`, rỗng) và cách viết TVP-018 (so giá trị số); mức BUG-25 |
| Q12 | Non-blocking | **Finish ở Tổng quan đã cũ có được tạo đơn không?** (tab thứ 2 sau khi tab 1 đặt xong; sau Reset App State; Back sau khi đặt). Nếu là bug: giữ **BUG-35 riêng** hay **gộp** với biến thể BUG-05 thành một lỗi "Finish không kiểm giỏ hiện tại"? | 2 tab: tab 2 vẫn hiện 2 sản phẩm `$41.02`, Finish đặt **lần 2 đủ sản phẩm** (O-40, 5 tài khoản đặt hàng được đều bị, O-43). Sau Reset: Finish đặt hàng với giỏ đã xóa (O-25). Back sau khi đặt: rỗng với `standard_user` (BUG-24), còn sản phẩm với `problem_user` (O-43). Requirement không có AC "mỗi lần Finish tạo đúng một đơn" | Finish phải dựa trên **giỏ hiện tại**; giỏ đã trống thì không tạo đơn (báo giỏ trống hoặc về danh sách). **Giữ BUG-35 riêng** (Medium): chỗ sửa là Finish, khác nút Reset của BUG-05 (quy tắc "khác điểm kiểm → số mới") | Theo đề xuất. **Bổ sung HITL #2 (2026-11-25, người duyệt đồng ý)**: Finish **không tạo được đơn** (bị chặn vì đã đăng xuất ở tab khác, hoặc lỗi) thì **giỏ phải giữ nguyên**; giỏ / phiên đổi ở tab khác (thêm, bỏ sản phẩm, đăng xuất) đều theo quy tắc "Finish dựa trên giỏ hiện tại" (O-44, O-46 = biến thể (4), (5), (6) của BUG-35) | Answered | TVP-055, BUG-35 (TC-051 biến thể 1 → 5). Gộp: BUG-35 thành một phần biến thể BUG-05, TVP-055 tag `@BUG-05`. Không phải bug: TVP-055 `scope=out`, bỏ BUG-35 |
| Q13 | Non-blocking | Sản phẩm ở Tổng quan có **phải theo thứ tự thêm vào giỏ** không? | Hiện theo thứ tự thêm (O-12), giống trang giỏ (SD-102 Q12 đã chốt cho trang giỏ). AC-4 chỉ nói "liệt kê đúng các sản phẩm" | **Không bắt buộc** thứ tự ở Tổng quan; test chỉ kiểm đủ và đúng (số lượng, tên, mô tả, giá) | Theo đề xuất của qa-reviewer (A, 2026-11-25): Tổng quan (và PDF) **giữ đúng thứ tự của giỏ = thứ tự thêm vào** (như SD-102 Q12). Test dùng dữ liệu thêm Onesie, Fleece Jacket, Bike Light, bỏ rồi thêm lại Onesie → mong đợi `Fleece Jacket, Bike Light, Onesie`. Hiện trạng đúng, không phải bug | Answered | TVP-017: có / không kiểm thứ tự |

## Màn hình 3: Hoàn tất (`/checkout-complete.html`)
| # | Loại | Câu hỏi | Context | Đề xuất | Trả lời | Trạng thái | Ảnh hưởng tới test |
|---|---|---|---|---|---|---|---|
| Q6 | Non-blocking | Nút **`Generate PDF order`** (không có trong ticket) có trong phạm vi không, mong đợi gì? | Bấm thì tải file `swag-labs-order-<thời gian>.pdf` gồm `SHIP TO` (tên + zip), sản phẩm, giá, Item total, Tax, Total (O-27). Thêm: (1) **tải lại trang Hoàn tất là mất nút** (O-17, 4 tài khoản); (2) cột `DESCRIPTION` in **tên** sản phẩm, không có mô tả (O-27); (3) PDF in Item total **đã làm tròn** còn Tổng quan thì không (O-41); (4) tên có dấu tiếng Việt bị sai ký tự (O-28); (5) bỏ qua Thông tin thì không có `SHIP TO`; mở thẳng URL Hoàn tất thì không có nút (O-21) | (knowledge-base: tiện ích nằm trên trang của feature thì trong phạm vi) **Trong phạm vi mức cơ bản**: tải được, nội dung khớp đơn vừa đặt (số tiền đã làm tròn). Mất nút sau tải lại, cột `DESCRIPTION`, Unicode: ghi cải tiến (IMP-05, IMP-10), chưa tính là bug | Theo đề xuất | Answered | TVP-033 `in` (Không: chuyển `out`); TVP-034 `scope=out`. Nếu PO coi mất nút sau tải lại là bug: thêm bug Low |
| Q14 | Non-blocking | Giờ trong **tên file** biên nhận PDF là UTC, còn `Order Date` trong biên nhận là giờ máy người dùng: là bug hay cải tiến? | O-47 (executor + reviewer, 4 múi giờ): ở UTC+7 file tên `…_07-12-24.pdf` nhưng biên nhận ghi `2:12 PM`. Dữ liệu đơn đúng. Q6, O-27, MSG-08 chỉ chốt **định dạng** tên file, chưa chốt múi giờ | **Cải tiến** (IMP-12), như các chi tiết PDF khác ở Q6: tên file theo UTC là cách làm phổ biến, chỉ thiếu ghi chú múi giờ. Nếu PO coi là bug: BUG-37, Low | **A: cải tiến** (HITL #3, 2026-11-26) | Answered | Cải tiến IMP-12, không cấp số bug, không thêm TC kiểm giờ tên file. TC-034 vẫn kiểm `Order Date` đúng giờ địa phương (review-executor B1) |

## Quyết định bổ sung ở HITL #2 (2026-11-25)
| # | Màn hình | Vấn đề | Quyết định của người duyệt | Ảnh hưởng tới test |
|---|---|---|---|---|
| Q12 (bổ sung) | Tổng quan → Hoàn tất | Finish không tạo được đơn (đăng xuất ở tab khác) mà giỏ bị xóa (O-46) | **Không tạo được đơn thì giỏ phải giữ nguyên** (ghi ở ô trả lời Q12) | BUG-35 biến thể (6), TC-051 biến thể 5 |
| HITL #2-1 | Thông tin → Tổng quan; Tổng quan → Hoàn tất | Bấm đúp `Continue` / `Finish`: trình xử lý chạy 2 lần, phải bấm Back 2 lần mới về trang trước (O-45). qa-reviewer đề xuất "không phải bug, cải tiến chặn bấm lặp" | **Là bug** (BUG-36, Low, P3): hiệu ứng người dùng thấy được. Expected: nút chỉ xử lý **một lần** dù bấm lặp (chặn bấm lặp): `history.length` tăng đúng 1, một lần Back về trang trước. "Chặn bấm lặp" **không** là cải tiến (IMP-11 bỏ, nội dung chuyển vào BUG-36) | TVP-058, TC-052 (`test.fail()`) |

**Người trả lời**:
- Người duyệt (PO/BA), HITL #1 ngày 2026-11-25.
- Q11, Q13 người duyệt giao QA chốt, chọn phương án A của qa-reviewer (`reviews/review-test-design.md` mục "Trao đổi HITL #1").
- Đã đồng bộ vào `spec-review.md` (Business Rules), `viewpoint.csv`, `known-issues.md`, `improvements.md` và `knowledge-base/q-and-a-archive.md`.

## Quy tắc chung (không hỏi PO)
- **Không hỏi lại** điều đã có quy tắc chung trong `knowledge-base/q-and-a-archive.md`; các bug dựa trên quy tắc đó ghi trạng thái `knowledge-base` trong `known-issues.md`:
  - Tài khoản đặc biệt phải như `standard_user` (BUG-28 → BUG-33, biến thể BUG-11, BUG-16)
  - Giỏ gắn tài khoản (biến thể BUG-07)
  - Phiên giả mạo (biến thể BUG-02)
  - Reset App State thấy ngay (biến thể BUG-05)
  - Danh sách rỗng vẫn bấm bước tiếp (BUG-24, biến thể BUG-19 qua URL)
  - Lỗi console (TVP-044)
  - So bố cục bằng tọa độ
  - Thông báo lỗi lấy nguyên văn trên web
  - Độ dài input coi như không giới hạn
  - Hiệu năng không đánh fail.

## Lịch sử thay đổi
- Q7, Q12, Q13 và phần bổ sung của Q3, Q6, Q8, Q9, Q11 thêm sau `reviews/review-test-design.md`.
- HITL #2 (2026-11-25): bổ sung 1 quy tắc cho Q12 và 1 quyết định mới (HITL #2-1: BUG-36), xem mục "Quyết định bổ sung ở HITL #2".
- HITL #3: Q14 trả lời, tổng hợp thành Answered 14 · Open 0.
