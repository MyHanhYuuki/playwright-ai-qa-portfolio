# Rà soát `test.fail()` ở 3 spec web SauceDemo theo bài học L18

Biên bản rà soát `test.fail()` trong 3 spec web SauceDemo theo bài học L18, kèm backlog sửa.

- **Ngày**: 2026-11-29
- **Phạm vi**: `tests/specs/saucedemo-login-screen.spec.ts`, `saucedemo-products-cart-screen.spec.ts`, `saucedemo-checkout-screen.spec.ts`
- **Cách làm**: chỉ đọc code và kết quả lần chạy đã lưu: **không sửa code, không chạy test, không gửi request** tới máy chủ nào
- **Kết luận**: 41 lời gọi · A 9 · B 10 · C 22 (mục 3); top 3 sửa 2026-11-30, còn 18 C

## 1. Vì sao rà soát
Bài học **L18** ([`qa-reviewer.md`](../.claude/agents/qa-reviewer.md), mục bài học; [`10-test-api.md` §3](learning/10-test-api.md)): `test.fail()` đánh dấu **cả test** là "dự kiến fail". Mọi lỗi trong test (lỗi ở phần **đang đúng hôm nay**, lỗi locator, `ReferenceError`…) đều thành "fail như dự kiến", báo cáo vẫn xanh. Spec API (RB-101, RB-102) đã sửa theo mẫu 5 bước:

1. gửi / chạy mọi biến thể → 2. `expect.soft` phần đang đúng → 3. **cổng cứng** `expect(test.info().errors…).toEqual([])` → 4. **sau đó** mới `test.fail()` → 5. `expect.soft` phần bug.

3 spec web viết trước L18 nên chưa có cổng cứng nào. Tài liệu này phân loại từng `test.fail()` để đưa vào backlog Bài 11.

## 2. Đã kiểm chứng gì về Playwright (bản 1.65.1 trong `node_modules`)
Đọc mã nguồn đã đóng gói `node_modules/playwright/lib/worker/workerProcessEntry.js` (gộp `worker/testInfo.ts`) và `node_modules/playwright/lib/common/index.js`:

| Điều cần kiểm | Mã nguồn | Kết luận |
|---|---|---|
| `test.fail(true, …)` gọi giữa test | `_modifier()`: `type === "fail"` → `this.expectedStatus = "failed"` (chỉ đổi một biến, không ném lỗi) | Có hiệu lực cho **cả test**, đặt ở dòng nào cũng vậy, miễn là dòng đó **được chạy tới** |
| Kết quả được chấm lúc nào | `buildTestEndPayload()` gửi `expectedStatus` **lúc test kết thúc**; `computeTestCaseOutcome()` so `result.status === test.expectedStatus` | Chấm ở cuối, nên lỗi `expect.soft` ghi **trước** `test.fail()` cũng thành "expected" |
| `expect` cứng ném lỗi **trước** khi tới `test.fail()` | Thân test dừng, `expectedStatus` vẫn là `"passed"`, `status = "failed"` → `failed ≠ passed` | **Đỏ thật**. Đây là lý do cổng cứng (và "guard trước `test.fail()`") có tác dụng |
| `expect.soft` lỗi | `_failWithError()` đặt `status = "failed"` nếu đang `passed` | Lỗi soft trước hay sau `test.fail()` đều bị che |
| Hết giờ cả test | `_failWithError()` đặt `status = "timedOut"` **chỉ khi status còn `passed`**; `timedOut ≠ failed` | **Không** bị che nếu trước đó chưa có lỗi nào; **bị che** nếu đã có một lỗi soft (status đã là `failed`). Hết giờ của locator (`expect` 5 s, `QUICK` 2 s, `waitFor`) là lỗi thường → **bị che** |
| `expect` cứng ném lỗi **sau** `test.fail()` | Status `failed`, test dừng ngay | Bị che, và các assertion bug phía sau **không được chạy** (không biết bug đã sửa một phần) |
| Lỗi trong fixture chạy trước thân test (`loggedInPage`, `loginPage`) | Chạy trước dòng `test.fail()` | Đỏ thật. Còn `loginAs(...)`, `freshLogin(...)`, `toInfo(...)` gọi **trong** thân test sau `test.fail()` thì bị che |

## 3. Cách phân loại
- **A, an toàn**: sau `test.fail()` chỉ còn assertion của bug; phần chuẩn bị ngắn (đăng nhập, 1–2 lần mở trang), hoặc phần chuẩn bị đã có **guard cứng trước** `test.fail()`. Rủi ro còn lại: điều kiện trước hỏng thì vẫn "fail như dự kiến".
- **B, rủi ro che lỗi**: có `expect` / `expect.soft` của phần **đang đúng hôm nay** đứng sau `test.fail()` (hoặc soft trước mà không có cổng). Luồng còn ngắn.
- **C, rủi ro cao**: `test.fail()` ở dòng đầu và luồng dài (vòng lặp nhiều biến thể có điều hướng, ≥ 2 lần đăng nhập / phiên, hoặc đi qua ≥ 3 trang). Hỏng bất kỳ bước nào cũng bị che; thường kèm cả vấn đề của B.

"Đang đúng hôm nay" lấy từ **kết quả thật**: assertion có trong code nhưng **không** nằm trong `errors` của lần chạy dùng cho RTM (products `run-20261126-163230`, checkout `run-20261126-143604`, login `run-20261125-192636`). Lần chạy đó mọi lỗi đều đúng assertion của bug (triage đã đọc), nên hôm nay **chưa có lỗi nào đang bị che**; rủi ro là ở các lần chạy sau.

Lưu ý số liệu: `grep "test.fail("` ra **51 dòng** nhưng 10 dòng là chú thích, số lời gọi thật là **41**. Không spec web nào có cổng cứng; 4 test checkout (TC-025, TC-026, TC-032, TC-033) có **guard cứng trước `test.fail()`** (HITL #2 quyết định 3), chỉ bảo vệ điều kiện trước của vòng đầu.

## 4. Tổng hợp

| Feature | `test.fail()` | A | B | C |
|---|---|---|---|---|
| saucedemo-login-screen | 2 | 1 | 1 | 0 |
| saucedemo-products-cart-screen | 17 | 4 | 3 | 10 |
| saucedemo-checkout-screen | 22 | 4 | 6 | 12 |
| **Tổng** | **41** | **9** | **10** | **22** |

Sau khi sửa top 3 (2026-11-30, mục 6): 4 test checkout TC-020, TC-052 và products TC-018, TC-019 chuyển sang mẫu `gateThenFail`, nên còn **18** test rủi ro cao (C). Bảng §5 giữ phân loại lúc soát, cột cuối ghi "Đã sửa".

## 5. Bảng chi tiết
Viết tắt: `pc` = products-cart, `co` = checkout. "Dòng" = dòng có `test.fail(`.

| Feature | TC | Dòng | Bug | Loại | Assertion bị che (đang đúng hôm nay / điều kiện trước) | Sửa đề xuất |
|---|---|---|---|---|---|---|
| login | TC-028 | 144 | BUG-01 | B | Mốc trước khi submit (2 ô chưa đánh dấu, 0 icon), thông báo `passwordRequired` / `usernameRequired`, ô thiếu có đánh dấu (đều `expect` cứng) | Chạy 2 chiều, đọc trạng thái vào biến → soft phần đúng → cổng → `test.fail()` → soft phần bug |
| login | TC-033 | 262 | BUG-02 | A | Chỉ điều kiện trước. Riêng: 3 assertion bug là `expect` cứng, lỗi ở URL thì 2 cái sau không chạy | Đổi 3 assertion bug thành `expect.soft` để thấy bug sửa một phần |
| pc | TC-004 | 105 | BUG-08 | A | Điều kiện trước `loginAs(problem)` | Giữ; tùy chọn: guard `items` hiện trước `test.fail()` |
| pc | TC-005 | 112 | BUG-15 | B | Ảnh của 5 sản phẩm còn lại (`expectImages` kiểm cả 6, chỉ Backpack lỗi) | Soft 5 ảnh đúng → cổng → `test.fail()` → soft ảnh Backpack |
| pc | TC-011 | 147 | BUG-09 | A | Điều kiện trước `loginAs(problem)` | Giữ |
| pc | TC-012 | 158 | BUG-12 | B | "hộp thoại lạ (khác MSG-01)" × 3: chính là chốt phát hiện **bug đổi dạng** (known-issues lưu ý 7) | Gom hộp thoại qua 3 kiểu sắp xếp, cổng cứng "không có hộp thoại lạ" trước `test.fail()` |
| pc | TC-024 | 279 | BUG-11 | C | 18 lần điều hướng (`goto`, `setCartStorage`, `backButton`, `cartList` cứng); mọi assertion đều là bug | Guard cứng ở vòng đầu trước `test.fail()` (mẫu co TC-025) |
| pc | TC-025 | 303 | BUG-06 | C | `id=6/99/-1: tên` = ITEM NOT FOUND (×3); `id lạ: số dòng`, `dòng là Backpack`; 5 lần điều hướng | Gom kết quả 5 biến thể → soft phần đúng → cổng → `test.fail()` → soft phần bug |
| pc | TC-046 | 330 | BUG-21 | C | URL, tên, giá của 6 trang chi tiết (18 soft, "Tên, giá, ảnh vẫn đúng" theo known-issues); `backToProducts` × 6 | Vòng 1 thu URL / tên / giá / mô tả / lỗi console → soft URL, tên, giá → cổng → `test.fail()` → soft mô tả, console, báo lỗi |
| pc | TC-026 | 359 | BUG-20 | C | `id=abc`, `id=(rỗng)` đang đúng ITEM NOT FOUND; 10 lần mở trang | Soft 2 giá trị đúng → cổng → `test.fail()` → soft 8 giá trị bug |
| pc | TC-030 | 419 | BUG-19 | A | Điều kiện trước: `cartList` hiện, giỏ 0 dòng (cứng) | Chuyển 2 dòng điều kiện trước lên **trước** `test.fail()` |
| pc | TC-036 | 430 | BUG-18 | B | Mốc `standard_user: 2 nút cùng hàng` (soft, là mốc của oracle); 2 phiên | Đổi mốc thành `expect` cứng trước `test.fail()` |
| pc | TC-013 | 448 | BUG-14 | C | `giá ở chi tiết`, `giá ở giỏ` (đang đúng); tải lại, mở chi tiết, thêm giỏ, mở giỏ | Thu giá ở chi tiết / giỏ → soft → cổng → `test.fail()` → soft giá danh sách |
| pc | TC-035 | 478 | BUG-16 | C | `nút Add Red T-Shirt lệch dọc`; 3 màn hình × 2 phiên, `ready()` | Guard cứng (2 phiên mở xong danh sách) trước `test.fail()`; soft "lệch dọc" trước cổng |
| pc | TC-018 (đã sửa 2026-11-30) | 509 | BUG-10 | C | Nửa Add / Remove chạy được (3 + 3 sản phẩm) và các mục "có nút …": ~48 soft đang đúng; 24 lần mở trang | Vòng 1 thu trạng thái 24 biến thể → soft nhóm đúng → cổng → `test.fail()` → soft nhóm bug |
| pc | TC-019 (đã sửa 2026-11-30) | 515 | BUG-13 | C | Như TC-018 (cùng 3 + 3 sản phẩm) | Như TC-018 (dùng chung helper) |
| pc | TC-040 | 688 | BUG-07 | C | ~10 lần đăng nhập / đăng xuất (`loginAs`, `restart`); mọi assertion đều là bug | Guard cứng biến thể 1 (đăng nhập lần 2 ra danh sách) trước `test.fail()` |
| pc | TC-041 | 746 | BUG-05 | C | `số giỏ` biến mất ở cả 3 trang (đang đúng); điều kiện trước cứng (giỏ 1, `backButton`, giỏ 1 dòng) | Soft 3 `số giỏ` + điều kiện trước → cổng → `test.fail()` → soft nút / dòng |
| pc | TC-045 | 844 | BUG-02 | A | Không (2 trang, mọi assertion là bug) | Giữ |
| co | TC-003 | 257 | BUG-22 | C | Bước 0 oracle (4 soft × 7 tổ hợp), ô **thiếu** có class + icon (14 soft), cả tổ hợp "trống cả 3"; 7 lần `toInfo` | Tách: soft bước 0 + ô thiếu → cổng → `test.fail()` → soft ô đã nhập (thu trạng thái từng vòng) |
| co | TC-005 | 309 | BUG-34 | C | 5 lần `toInfo` (cứng bên trong); mọi assertion là bug | Guard `toInfo` vòng đầu trước `test.fail()` |
| co | TC-009 | 358 | BUG-23 | C | 6 lần `toInfo`; mọi assertion là bug | Guard `toInfo` vòng đầu trước `test.fail()` |
| co | TC-013 | 448 | BUG-28 | B | `Biến thể 2: Zip` (đang đúng); `loginAs`, 2 lần `toInfo` | Soft Zip → cổng → `test.fail()` → soft First / Last / sang Tổng quan |
| co | TC-014 | 474 | BUG-31 | B | `First Name`, `Zip` (đang đúng) | Soft First, Zip → cổng → `test.fail()` → soft Last, pageerror, báo lỗi |
| co | TC-015 | 492 | BUG-32 | B | Biến thể 1: `vẫn ở /checkout-step-one.html`, `còn ô First Name`, `không có nút Finish` (đang đúng) | Thu kết quả 2 biến thể → soft phần đúng → cổng → `test.fail()` → soft thông báo + biến thể 2 |
| co | TC-040 | 508 | BUG-26 | A | Không (8 assertion đều lỗi) | Giữ |
| co | TC-042 | 529 | BUG-19 | A | Điều kiện trước `primary-header` hiện (cứng) | Chuyển dòng đó lên trước `test.fail()` |
| co | TC-020 (đã sửa 2026-11-30) | 592 | BUG-25 | C | Tax / Total của 9 biến thể (đang đúng) và chốt `đã quét đủ 120 giỏ` (chốt L4 bắt script-issue); timeout riêng 180 s, 3 lần đăng nhập | Soft Tax / Total + chốt quét → cổng → `test.fail()` → soft Item total (phần bug) |
| co | TC-025 | 722 | BUG-11 | A | Guard vòng đầu có; vòng 2–6: `finishButton` hiện (cứng) | Giữ (mẫu guard tốt) |
| co | TC-026 | 742 | BUG-29 | B | `giá <sản phẩm>` từng dòng (14 soft, đang đúng); `finishAsPrecondition` | Soft giá từng dòng → cổng → `test.fail()` → soft tổng, PDF |
| co | TC-028 | 765 | BUG-24 | C | 2 lần `freshLogin`, `cartList` cứng, nhánh `note(...)`; assertion đều là bug | Guard cứng đường 1 (đăng nhập + giỏ hiện) trước `test.fail()` |
| co | TC-032 | 823 | BUG-30 | B | `Biến thể 2: URL`, `6 sản phẩm` (đang đúng); `finishAsPrecondition` × 3, `backHome` | Soft 2 mục đúng → cổng → `test.fail()` → soft phần giỏ |
| co | TC-033 | 855 | BUG-33 | A | Guard trước `test.fail()`; 6 assertion sau đều là bug | Giữ |
| co | TC-051 | 869 | BUG-35 | C | Biến thể 5: `về trang đăng nhập`, `URL /`, `thông báo` (đang đúng); `finishAsPrecondition` tab 1; 6 lần đăng nhập, 4 tab phụ | Thu kết quả 5 biến thể → soft phần chặn đăng nhập → cổng → `test.fail()` → soft phần đơn / giỏ |
| co | TC-029 | 957 | BUG-24 | C | `co.cartBadge` ẩn sau Finish (cứng), `Bước 2: không có số giỏ` (soft); cả luồng mua | Chuyển `test.fail()` xuống sau bước 2 + cổng (bước 1–2 đang đúng) |
| co | TC-041 | 1082 | BUG-27 | B | `số giỏ vẫn 2`, `cart-contents vẫn [4,2]` (đang đúng) | Soft 2 mục → cổng → `test.fail()` → soft "Thank you", đoạn dispatched |
| co | TC-027 | 1151 | BUG-05 | C | `Thông tin (dự kiến đúng): không còn số giỏ` (code tự ghi là đúng!), `Tổng quan: không còn số giỏ`, `không còn khóa cart-contents`; 2 lần đăng nhập | Chuyển `test.fail()` xuống sau phần Thông tin + cổng; soft 2 mục đúng của Tổng quan trước cổng |
| co | TC-038 | 1201 | BUG-02 | C | 8 phiên giả (`fake`), mọi assertion là bug | Guard: `fake()` vòng đầu ra trang `/` trước `test.fail()` |
| co | TC-043 | 1264 | BUG-07 | C | 6 lần đăng nhập / đăng xuất + đặt hàng; mọi assertion là bug | Guard biến thể 1 (đăng nhập người 2 ra danh sách) trước `test.fail()` |
| co | TC-044 | 1297 | BUG-16 | C | Vị trí ~15 phần tử × 3 trang (`expectSamePlace`, đang đúng); 2 phiên × 3 trang | Thu vị trí phần tử → soft → cổng → `test.fail()` → soft biểu tượng giỏ / menu |
| co | TC-052 (đã sửa 2026-11-30) | 1524 | BUG-36 | C | 9 soft ghi rõ **"dương tính (dự kiến đúng)"**: tiêu đề, 2 dòng, Total, Thank you, giỏ trống, PDF, 0 pageerror; 2 lần đăng nhập | Thu kết quả 2 biến thể → soft 9 mục dương tính → cổng → `test.fail()` → soft history / Back |

## 6. Top 10 việc sửa cho backlog Bài 11
Xếp theo: phần đang đúng bị che quan trọng tới đâu (tiền, đơn hàng, bảo mật) và số assertion bị che.

**Đã sửa (2026-11-30): mục 1, 3, 4** (co TC-052, pc TC-018 / TC-019, co TC-020: luồng đặt hàng, thêm / bỏ giỏ, tính tiền). Cách làm: helper dùng chung [`tests/utils/known-bug.ts`](../tests/utils/known-bug.ts):
- mọi assertion của phần đang đúng mang tên có `(dự kiến đúng)` (hằng `CORRECT`); assertion của bug giữ tên cũ;
- `test.fail()` chuyển từ dòng đầu xuống **cuối** test, gọi qua `gateThenFail(lý do)`: cổng cứng "không assertion `(dự kiến đúng)` nào lỗi" rồi mới khai báo bug. Điều kiện trước (`expect` cứng) hoặc hết giờ giữa chừng giờ cũng là đỏ thật, vì `test.fail()` chưa được gọi.
- Chạy thử 2026-11-30 (không ghi `qa-runs/`): 4 test vẫn "fail như dự kiến" với đúng số lỗi cũ (TC-020: 11, TC-052: 4, TC-018: 24, TC-019: 24), 0 lỗi `(dự kiến đúng)`.
- Kiểm đột biến (sửa tạm rồi hoàn lại, không commit): đổi Total mong đợi của TC-052 sang `$41.03`, và coi mọi biến thể Add của TC-018 là "đang đúng": cả 2 test chuyển **đỏ thật** ở cổng L18. Trước khi sửa, đột biến kiểu này bị `test.fail()` che.

Còn lại 7 mục (2, 5–10): sửa cùng cách khi có dịp ([backlog sau đồ án](#backlog-sau-đồ-án) mục 1). Evidence của 4 test chưa chạy lại (tên assertion trong README evidence là tên cũ, kết quả không đổi), làm mới ở lần chạy chính thức kế tiếp.

1. **co TC-052** (BUG-36): 9 kiểm tra "dương tính (dự kiến đúng)" của luồng đặt hàng (Total, PDF, giỏ trống) nằm sau `test.fail()`. Đặt hàng hỏng thật vẫn xanh.
2. **co TC-027** (BUG-05): code tự đặt tên `Thông tin (dự kiến đúng)` nhưng vẫn đứng sau `test.fail()`; thêm `số giỏ`, `cart-contents` ở Tổng quan.
3. **pc TC-018 / TC-019** (BUG-10 / BUG-13): ~48 kiểm tra Add / Remove đang chạy đúng (3 + 3 sản phẩm, các mục "có nút …") bị che. Thêm / bỏ giỏ là chức năng chính.
4. **co TC-020** (BUG-25): Tax / Total của 9 biến thể và chốt `đã quét đủ 120 giỏ` (chốt L4 phát hiện script-issue) đều bị che. Liên quan tiền.
5. **co TC-051** (BUG-35): phần chặn về trang đăng nhập ở biến thể 5 (bảo mật, đang đúng) bị che; luồng 6 lần đăng nhập, 4 tab phụ.
6. **pc TC-046** (BUG-21): URL, tên, giá của 6 trang chi tiết (18 soft) bị che.
7. **pc TC-012** (BUG-12): chốt "hộp thoại lạ" sinh ra để bắt bug **đổi dạng** nhưng bị `test.fail()` che, mất tác dụng.
8. **co TC-003** (BUG-22): oracle bước 0 và 14 kiểm tra ô thiếu bị che, tổ hợp "trống cả 3" đúng hoàn toàn mà vẫn nằm trong test bug.
9. **pc TC-025** (BUG-06): 3 kiểm tra ITEM NOT FOUND và 2 kiểm tra giỏ `[4,"x"]` đang đúng.
10. **login TC-028** (BUG-01): test mẫu gốc của Bài 4, `expect` cứng của phần đúng đứng sau `test.fail()`. Sửa trước để làm mẫu web cho các test còn lại.

- Việc rẻ làm ngay (không phải viết lại test): mở rộng `SCRIPT_ERROR` trong `scripts/run-tests.mjs` để cảnh báo cả lỗi có tên `dự kiến đúng`, `dương tính`, `Điều kiện trước`, `Blocked`, `mốc`, `đã quét đủ`, và `Timed out … waiting for expect` trong test bug đã biết.
- Hiện regex chỉ bắt `Test timeout of`, `ReferenceError`, `TypeError`, `strict mode violation`…: lỗi assertion của phần đang đúng **không** bị cảnh báo, chỉ lộ khi executor đọc tay `error_details`.

**Đã làm (2026-11-29)**:
- Thêm khối `MASKED_CORRECT` riêng (không gộp vào `SCRIPT_ERROR`) với 3 từ `dự kiến đúng`, `dương tính`, `Điều kiện trước`, chỉ so **dòng đầu** của lỗi (tên assertion): so cả đoạn thì khung code trích dòng lân cận và báo nhầm SD-103 TC-052.
- Chưa thêm `Blocked`, `mốc`, `đã quét đủ`, `Timed out … waiting for expect`: chữ `Timed out` cũng xuất hiện ở lỗi **của chính bug** (vd chờ phần tử bug làm ẩn), thêm vào sẽ báo nhầm hàng loạt; 3 từ còn lại để làm cùng lúc sửa top 10.
- Đã chạy thử trên mọi lần chạy đã lưu: 0 cảnh báo.

### Backlog sau đồ án
Đồ án kết thúc 2026-11-30 (PR #4 → #8). Mọi việc còn lại gom ở đây, không chặn kết quả hiện tại. Các chỗ trong tài liệu ghi "TC ở Bài 11" / "test ở Bài 11" mà chưa làm đều chuyển về mục này.

1. **Cổng `test.fail()` và khoảng 28 test còn rủi ro**: chốt hướng cổng, rồi sửa **28** lời gọi còn rủi ro (B 10 + C 18 còn lại sau khi sửa top 3), bắt đầu từ 7 mục còn lại của top 10 ở trên (2, 5–10).
   - Hướng **A** (đang dùng): chỉ lỗi `CORRECT` mới đỏ; quên gắn tên thì vẫn bị che.
   - Hướng **B**: mọi lỗi không mang `(BUG-xx)` là đỏ; chặt hơn. Orchestrator đề xuất B ([review-test-fail-top3](../reviews/review-test-fail-top3.md) Q1).
2. SD-103 TC-020 biến thể 10 (quét 120 giỏ): tách kiểm định dạng Tax / Total khỏi Item total để Tax / Total sai định dạng không bị che (review-test-fail-top3 C2).
3. 15 cảnh báo lint `no-nth-methods` (`.first()` / `.last()`), chủ yếu ở script tái hiện ([bài 11](learning/11-eslint-ci-va-hoan-thien.md)).
4. Đối chiếu Restful Booker cục bộ (Docker) với bản công khai trước khi kết luận bug trên bản cục bộ.
5. Hook lint trước commit (tùy chọn). Ghim GitHub Actions theo SHA: đã làm 2026-12-03.
6. GitHub Pages cho báo cáo HTML: quyết định không làm trong đồ án (tùy chọn).
7. **Biến thể đã tái hiện nhưng chưa có TC** (bug report hẹn "TC ở Bài 11"; Bài 11 đã đóng, `test-cases.csv` RB-102 vẫn 69 TC): thêm TC hoặc thêm biến thể vào TC sẵn có, và cho RTM / `defects.md` ghi "biến thể chưa phủ TC".
   - RB-102, biến thể `PUT` / `PATCH` của 8 bug: BUG-44 (`PUT`), BUG-49 (`PUT` / `PATCH`), BUG-50 (`PATCH`), BUG-55 (`PATCH additionalneeds`, `PUT lastname ""`), BUG-56 (`PATCH`), BUG-57 (`PUT` / `PATCH`), BUG-58 (`PUT` / `PATCH`), BUG-59 (`PUT`) ([defects.md](../qa-runs/restful-booker-booking-api/defects.md)).
   - Cùng loại: RB-102 BUG-60 (`PUT` / `PATCH`, HITL #3), RB-102 BUG-53 (`PUT` urlencoded), RB-101 BUG-40 (`GET http://…/booking`).
8. **Độ mịn test case và code**:
   - Tách TC gom nhiều kịch bản khác rủi ro thành TC riêng hoặc sub-id, vd SD-103 TC-051 (5 biến thể của BUG-35), TC-003 (7 tổ hợp ô trống).
   - Thêm `test.step` cho các bước chính để báo cáo chỉ ra bước hỏng (5 spec hiện không có lời gọi `test.step` nào).
   - Tách spec quá dài: `restful-booker-booking-api.spec.ts` 2400 dòng, `saucedemo-checkout-screen.spec.ts` 1670 dòng (đếm 2026-12-03).
9. **Video evidence chép trùng vào `bugs/` và độ nặng repo**:
   - 41 video trong `qa-runs/*/evidence/bugs/` trùng từng byte với video của test (`tests/utils/evidence.ts` chép bằng `copyFileSync`); gói git khoảng 200 MiB (đo 2026-12-03).
   - Việc cần làm: thôi chép, `bugs/` trỏ link tới video gốc. Không định viết lại lịch sử git để gỡ video cũ.
10. **Hiệu chỉnh severity / priority: đã xong 2026-12-03** (chủ dự án duyệt quyết định B1, [ai-log #24](ai-log.md)).
    - BUG-29 High → **Critical** (priority giữ P1); BUG-35 giữ Medium, priority P2 → **P1**.
    - Priority chấm lại theo [tiêu chí P1 / P2 / P3](ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority): 10 report đổi; nay 13/64 khác cặp mặc định (trước: 3/64).
11. **Severity theo hệ thống thật: đã xong 2026-12-04** (QA quyết theo uỷ quyền của chủ dự án, [ai-log #24](ai-log.md)), cùng tiêu chí Critical với BUG-14 / BUG-29 ([kế hoạch kiểm thử §5.1](ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority)).
    - BUG-02 High → **Critical** ở cả 3 report (SD-101 + 2 biến thể): một dòng cookie với tên tài khoản in sẵn là vào mọi trang và đặt được hàng, không cần mật khẩu, không có cách khác. Priority giữ P1.
    - BUG-40 **giữ Medium** (priority giữ P3): HTTPS chạy đúng; khai thác cần nghe lén mạng **và** client lỡ dùng `http://`.
    - Nay 64 report: 5 Critical · 18 High · 21 Medium · 20 Low; 57 bug riêng: 3 Critical · 16 High · 20 Medium · 18 Low. Đã cập nhật README, báo cáo tổng kết, tổng quan §12, kế hoạch kiểm thử §5.1 / §7, `defects.md`.

## 7. Cách sửa (theo mẫu spec RB)
Mẫu gốc: [`restful-booker-auth-api.spec.ts`](../tests/specs/restful-booker-auth-api.spec.ts) (`hardGate()`, TC-004) và [`restful-booker-booking-api.spec.ts`](../tests/specs/restful-booker-booking-api.spec.ts) (`GATE`). Ở web khác API một điểm: phần đúng và phần bug **xen kẽ** theo bước giao diện, nên phải **thu trước, kiểm sau**:

```ts
test('TC-xxx …', { tag: ['@AC-n', '@BUG-xx'] }, async ({ page, … }) => {
  // 1. Chạy mọi biến thể, chỉ THU trạng thái (giá trị thường, không assert), chờ có giới hạn kiểu appears()
  const obs = [];
  for (const v of variants) { await toInfo(page, v.cart); …; obs.push({ name: v.name, url: page.url(), badge: await badge.isVisible(), … }); }
  // 2. expect.soft phần ĐANG ĐÚNG (kể cả mốc / oracle / điều kiện trước), message có chữ "(dự kiến đúng)"
  for (const o of obs) expect.soft(o.url, `${o.name} (dự kiến đúng): URL`).toMatch(/checkout-step-one/);
  // 3. Cổng cứng: phần đúng lỗi là ĐỎ thật (test.fail() chưa chạy)
  expect(test.info().errors.map((e) => (e.message ?? '').split('\n')[0]), GATE).toEqual([]);
  // 4. Chỉ bây giờ mới khai báo bug
  test.fail(true, 'BUG-xx: …');
  // 5. expect.soft phần bug trên dữ liệu đã thu
  for (const o of obs) expect.soft(o.badge, `${o.name}: không còn số giỏ`).toBe(false);
});
```

Biến thể đã dùng ở web (2026-11-30, top 3): không thu trạng thái riêng mà **đặt tên** assertion phần đúng có `CORRECT` "(dự kiến đúng)" ngay tại bước, rồi gọi `gateThenFail(lý do)` ở cuối ([`tests/utils/known-bug.ts`](../tests/utils/known-bug.ts)). Giới hạn: assertion phần đúng mà quên gắn `CORRECT` thì vẫn bị che.

Ba lựa chọn, chọn theo test:
- **Luồng ngắn, chỉ có điều kiện trước** (nhóm A còn rủi ro nhỏ): đưa các `expect` cứng của điều kiện trước lên **trước** `test.fail()` (như co TC-033). Không cần cổng.
- **Vòng lặp dài, mọi assertion là bug** (nhiều test C): guard cứng ở vòng đầu rồi mới `test.fail()` (như co TC-025). Vòng sau vẫn bị che, chấp nhận được vì vòng đầu đã chứng minh luồng chạy.
- **Có phần đang đúng quan trọng** (B và C có tên trong top 10): mẫu 5 bước ở trên, hoặc **tách phần đang đúng thành TC dương tính riêng** (repo đã có: pc TC-031 cho `problem_user`, co TC-045 cho `visual_user`).

Nhớ L18: không gọi `test.fail()` trong vòng lặp trước cổng; kiểm đột biến cổng một lần (cố tình làm sai phần đúng, test phải đỏ), nhưng ở web không được sửa trang thật: dùng `page.route()` hoặc sửa `localStorage` trong test nháp, không commit.

## 8. RTM và known-issues có bị ảnh hưởng không
- Cả **41/41** TC có `BUG-xx` ở **câu đầu** cột `notes` (`Bug đã biết BUG-xx …: dự kiến FAIL`), đúng quy ước RTM đọc câu đầu. `known-issues.md` của 3 feature đều ghi "dự kiến **FAIL**" cho từng TC.
- `scripts/build-rtm.mjs` (`qcResult`): test `test.fail()` mà fail → **Failed**; pass → "Passed (bug có vẻ đã sửa, kiểm tra lại)". Vì vậy lỗi bị che **không làm đổi số đếm RTM** (vẫn Failed), nhưng bị **gán nhầm** cho bug đã biết thay vì hiện thành lỗi mới (regression).
- 3 file triage đã ghi "fail **đúng assertion** của bug" sau khi đọc lỗi (checkout ghi rõ đã dò `timeout`, `ReferenceError`, `strict mode violation`, "Điều kiện trước"). Đây là lớp chặn **bằng tay** duy nhất hiện nay; sửa theo mục 6, 7 để có lớp chặn tự động.
