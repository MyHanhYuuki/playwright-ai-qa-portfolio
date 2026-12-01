# Đề xuất cải tiến: SD-103 Thanh toán (saucedemo-checkout-screen)

Đề xuất cải tiến cho SD-103: không phải bug theo AC hiện tại nhưng nên cải thiện; gửi PO xem xét đưa vào backlog.

- **Số đề xuất**: 11 (IMP-01 → IMP-10, IMP-12) · mức ưu tiên đề xuất: 2 Medium · 9 Low
- **Trạng thái**: HITL #1 (2026-11-25) chốt là cải tiến · IMP-11 chuyển thành BUG-36 (HITL #2) · IMP-12 từ Q14 (HITL #3)
- **Liên quan**: [`q-and-a.md`](q-and-a.md) · [`spec-review.md`](spec-review.md) · [`known-issues.md`](known-issues.md)

## Danh sách đề xuất
| ID | Màn hình | Đề xuất | Bằng chứng | Mức ưu tiên đề xuất | Nguồn |
|---|---|---|---|---|---|
| IMP-01 | Tổng quan | Hiện **thông tin giao hàng đã nhập** (họ tên, zip) ở phần Shipping Information để người mua kiểm tra trước khi bấm Finish. Q1 đã chốt: 2 dòng cố định `SauceCard #31337`, `Free Pony Express Delivery!` là expected hiện tại, **không** hiện tên / zip không phải bug; nếu PO nhận đề xuất này thì TVP-020 chuyển `in` | Hiện chỉ có chữ cố định `Free Pony Express Delivery!`; tên, zip chỉ xuất hiện trong file PDF sau khi đặt (O-13, O-27) | Medium | Q1 (A) |
| IMP-02 | Thông tin | **Giữ giá trị đã nhập** khi Cancel rồi quay lại, Back / Forward, tải lại trang | 3 ô luôn trống lại (O-10, O-11) | Low | Q10 (không giữ là đúng; TC-012 kiểm 3 ô trống) |
| IMP-03 | Thông tin | Thống nhất tên ô trong thông báo lỗi với nhãn ô: `Zip/Postal Code is required` thay vì `Postal Code is required` | O-03 | Low | Review |
| IMP-04 | Thông tin | Báo lỗi **từng ô cùng lúc** (dưới mỗi ô) và **ẩn thông báo khi ô đã được sửa**, thay vì một thông báo chung chỉ đổi khi bấm Continue lần sau | Thông báo cũ vẫn hiện trong lúc gõ sửa (O-05). Cùng ý với SD-101 IMP-02 | Low | Review |
| IMP-05 | Hoàn tất | File PDF của `Generate PDF order` dùng font hỗ trợ **Unicode** để in đúng tên có dấu (tiếng Việt…) | `Nguyễn`, `Thị` bị sai ký tự trong PDF (O-28) | Low | Q6 (cải tiến, không phải bug) |
| IMP-06 | Thông tin + Hoàn tất | Ticket accessibility: thêm `autocomplete` (`given-name`, `family-name`, `postal-code`) cho 3 ô; đổi `alt="Pony Express"` của ảnh dấu tick thành nội dung đúng (vd "Đặt hàng thành công"). (Tên truy cập của 3 ô **đã có** qua `aria-label`, không cần thêm `<label>`; link giỏ nên là link thật có `href` thay vì `a` + `role=button`) | 3 ô có `aria-label` `First Name`, `Last Name`, `Zip/Postal Code` nhưng không có `autocomplete`; link giỏ là `a` không `href`, `role=button` (O-02, review-test-impl A4); ảnh là dấu tick nhưng alt nói "Pony Express" (O-16) | Medium | knowledge-base (SD-101 Q10) |
| IMP-07 | Thông tin | Đặt **giới hạn độ dài** (`maxlength`) và quy tắc định dạng cho tên, zip (theo thị trường bán hàng) để có BVA | Nhận 5000 ký tự, tên có số, zip có chữ, emoji (O-07, O-08) | Low | Q8 (không kiểm định dạng là đúng) |
| IMP-08 | Chung | AC hiệu năng chung: **trang danh sách sản phẩm hiển thị ≤ 1 giây sau mọi thao tác dẫn tới nó** (Back Home, Cancel ở Tổng quan, Continue Shopping, Back to products, All Items, sắp xếp; không tính đăng nhập). **Cùng đề xuất với SD-102 IMP-04** (sắp xếp ≤ 1 giây) và bổ sung cho SD-101 IMP-03 (đăng nhập ≤ 3 giây), để PO quyết **một** AC hiệu năng chung thay vì 3 đề xuất rời. Điều tra `performance_glitch_user` | Back Home / Cancel ở Tổng quan ~5,1 giây, `standard_user` ~0,06 giây (O-37); mọi đường vào danh sách đều +~5 giây (`reviews/review-test-design.md` mục "Trao đổi HITL #1"). Q11 đã chốt: biến thể BUG-03, chỉ ghi nhận (TC-046) | Low | Q11 (A) |
| IMP-09 | Hoàn tất → Tổng quan | Đặt xong bấm Back thì **chuyển về danh sách** (hoặc trang Hoàn tất) thay vì hiện Tổng quan rỗng. (Việc **chặn Finish** khi đơn rỗng là BUG-24) | O-18 | Low | knowledge-base (danh sách rỗng: thông báo là cải tiến riêng) |
| IMP-10 | Hoàn tất | Biên nhận PDF: **giữ nút `Generate PDF order` sau khi tải lại trang** (hoặc lưu biên nhận) và cột `DESCRIPTION` in **mô tả** sản phẩm (hoặc đổi tên cột thành `ITEM`) | Tải lại trang Hoàn tất mất nút (O-17); cột `DESCRIPTION` in tên sản phẩm (O-27). Review A4, A5 | Low | Q6 (cải tiến, không phải bug) |
| IMP-12 | Hoàn tất (PDF) | Tên file biên nhận dùng **cùng giờ với `Order Date`** (giờ máy người dùng), hoặc ghi rõ múi giờ (`…_07-12-24Z.pdf` / `…_UTC.pdf`) | O-47: tên file luôn UTC, `Order Date` là giờ máy (4 múi giờ) | Thấp | executor 2026-11-26, review-executor A1; Q14 = cải tiến (HITL #3) |

> **IMP-11 (chặn bấm lặp) đã chuyển thành BUG-36** theo quyết định người duyệt 2026-11-25: bấm lặp gây hiệu ứng người dùng thấy được (phải bấm Back 2 lần) là **bug**, không phải cải tiến. Expected "chặn bấm lặp" nằm trong BUG-36 (`known-issues.md`). Số cải tiến còn IMP-01 → IMP-10.

## Ghi chú
- HITL #1 (2026-11-25): Q1, Q6, Q8, Q10, Q11 đã chốt các điểm trong bảng **không phải bug**, giữ làm cải tiến (cột "Nguồn"). HITL #2 (2026-11-25): đề xuất "chặn bấm lặp" (IMP-11) chuyển thành BUG-36, xem ghi chú ngay dưới bảng.
