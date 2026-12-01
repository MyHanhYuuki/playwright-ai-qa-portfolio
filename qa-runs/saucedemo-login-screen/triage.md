# Triage Report: run-20261124-150906

Phân loại kết quả lần chạy của SD-101, làm đầu vào cho HITL #3.

- **Phạm vi**: SD-101 `saucedemo-login-screen` · 33 TC
- **Kết quả**: Passed 31 · Failed 2 (bug đã biết BUG-01, BUG-02) · 0 flaky · 0 script-issue
- **Độ ổn định**: chạy lặp ×2, 66/66 pass
- **Quyết định**: HITL #3 (2026-11-24) approved BUG-01 Low, BUG-02 High ([`defects.md`](defects.md))
- **Nguồn**: [`run-20261124-150906.json`](run-results/run-20261124-150906.json)

## Summary
| Status | Count | Ghi chú |
|--------|-------|---------|
| **Passed** | 31 | |
| **Failed** | 2 | TC-028 (BUG-01), TC-033 (BUG-02): bug đã biết, fail **đúng assertion** của bug. Playwright báo "passed" vì có `test.fail()`, nhưng kết quả test case là **Failed** |
| flaky | 0 | |
| script-issue | 0 | Không cần healer |
| real-bug | **2** | HITL #3: ✅ approved (BUG-01 Low, BUG-02 High), 2026-11-24 |

## Thông tin lần chạy
- **Phạm vi**: toàn bộ `tests/specs/saucedemo-login-screen.spec.ts` (33 test) · Chromium · 9 workers · 15,8 giây
- **Kết quả chi tiết**: [`run-results/run-20261124-150906.json`](run-results/run-20261124-150906.json)
- **Kiểm tra độ ổn định**: chạy lặp thêm 2 lần (`--repeat-each=2`): **66/66 pass**, không có test chập chờn

## Real Bugs (→ HITL #3)

### TC-028: Chỉ ô bị thiếu mới bị đánh dấu lỗi (BUG-01)
> Cập nhật sau [review-defects](reviews/review-defects.md) A1: bug xảy ra cả chiều ngược lại. TC-028 đã sửa để kiểm tra **cả 2 chiều**, evidence chụp lại cả 2 chiều. Phần dưới là kết quả của lần chạy gốc (chỉ chiều 1). Lần chạy lại [`run-20261124-184137`](run-results/run-20261124-184137.json): 31 Passed / 2 Failed, TC-028 fail ở cả 2 chiều.
- **Error**: `expect(locator).not.toHaveClass(/input_error/)`. Locator `getByPlaceholder('Username')`, received `"input_error form_input error"`
  > **Sửa 2026-11-25** (lần chạy sau khi sửa: [`run-20261125-192636`](run-results/run-20261125-192636.json), 31 Passed / 2 Failed như cũ; TC-028 nay fail đúng ở class `error` và số icon) (SD-103 review-test-impl E1): class `input_error` **luôn có sẵn** trên ô nhập, kể cả khi chưa lỗi, nên assertion trên luôn fail và sẽ fail mãi dù bug đã sửa.
  > - Lỗi thật được đánh dấu bằng class **`error`** + icon ✕.
  > - TC-028 đã sửa: kiểm class `error` (nguyên từ) và số icon ✕, có bước đối chứng trước khi bấm.
  > - BUG-01 vẫn đúng: cả 2 ô đều có `error`, 2 icon.
- **Expected** (AC-3, Q6): chỉ ô Password bị đánh dấu lỗi
- **Actual**: ô Username (đã nhập `standard_user`) cũng bị tô đỏ và có icon lỗi
- **Fail đúng chỗ?** ✅ Bước kiểm tra ô Password đã pass; chỉ fail ở bước kiểm tra ô Username
- **Severity estimate**: Low (giao diện, gây hiểu nhầm)

### TC-033: Cookie phiên tự tạo không được vào trang bên trong (BUG-02)
- **Error**: `expect(page).toHaveURL(isLoginScreen)`, received `https://www.saucedemo.com/inventory.html`
- **Expected** (AC-6, Q12): bị đưa về trang đăng nhập, hiện thông báo "You can only access '/inventory.html'…"
- **Actual**: tự tạo cookie `session-username=standard_user` là vào thẳng trang sản phẩm, không cần đăng nhập
- **Fail đúng chỗ?** ✅ Fail ngay ở bước kiểm tra URL sau khi mở trang bằng cookie giả
- **Severity estimate**: Critical với hệ thống thật (vượt qua xác thực). SauceDemo là web demo nên ghi nhận High

## Tái hiện độc lập (bằng tay, không dùng code test)
Mỗi bug được làm lại trong một phiên trình duyệt sạch, dùng locator khác với code test (`#user-name`, `#login-button`), có chụp ảnh:
| Bug | Kết quả | Bằng chứng |
|---|---|---|
| BUG-01 | ✅ Tái hiện được: cả ô Username và Password đều có class `error` (ghi nhầm `input_error` ở bản đầu, sửa 2026-11-25), 2 icon ✕ | [Ảnh tái hiện bằng tay](<evidence/bugs/[id_bug_1]_BUG-01/manual/README.md>) · [evidence tự động](<evidence/bugs/[id_bug_1]_BUG-01/TC-028/README.md>) |
| BUG-02 | ✅ Tái hiện được: chỉ với cookie giả đã vào được trang Products (6 sản phẩm). **Phát hiện thêm**: vào được cả `/checkout-step-one.html`, tức ảnh hưởng tới **toàn bộ** trang bên trong | [Ảnh tái hiện bằng tay](<evidence/bugs/[id_bug_2]_BUG-02/manual/README.md>) · [evidence tự động](<evidence/bugs/[id_bug_2]_BUG-02/TC-033/README.md>) |

Evidence đầy đủ của 33 test case (ảnh có khoanh đỏ + ghi chú, video): [`evidence/README.md`](evidence/README.md)

## Ghi nhận khác
| # | Nội dung |
|---|---|
| N1 | TC-006 (`performance_glitch_user`) mất 10,4 giây **cả test**. Riêng bước đăng nhập ~5,2 giây, ngưỡng chờ 10 giây còn dư một nửa, **chưa có nguy cơ chập chờn**. (Bản đầu kết luận "sát ngưỡng" là sai, sửa theo review-final A1.) Ghi nhận kèm BUG-03 / IMP-03 **Cập nhật 2026-11-25**: trên CI (máy Linux chậm hơn) TC-006 chập chờn 1 lần: URL đã đổi nhưng danh sách hiện chậm hơn 5 giây, mà bước chờ tiêu đề "Products" chỉ dùng mặc định 5 giây (ngưỡng 10 giây mới áp cho bước chờ URL). Đã cho bước chờ tiêu đề dùng chung ngưỡng 10 giây |
| N2 | BUG-04 (thông báo cũ không tự mất) không có TC theo Q8, không xuất hiện trong lần chạy này |
