# Review: sửa top 3 `test.fail()` theo L18 (SD-103 TC-052, TC-020; SD-102 TC-018 / TC-019)

Biên bản review phần sửa 3 mục `test.fail()` rủi ro nhất theo bài học L18.

- **Ngày**: 2026-11-30 · **Reviewer**: qa-reviewer · **Nhánh**: `fix/test-fail-top3` (chưa commit)
- **Phạm vi**: 2 spec, 8 tài liệu, `tests/utils/known-bug.ts`
- **Kết luận**: **Đạt** · 0 Critical · 0 Major · 4 Minor · 1 điểm nghi ngờ
- **Nguồn**: `docs/audit-test-fail-l18.md` §6, 2 run JSON chính thức, mã nguồn Playwright 1.65.1 · không chạy lại test

## Phạm vi và cách kiểm
- **Phạm vi**: `git diff` (2 spec, 8 tài liệu) + file mới `tests/utils/known-bug.ts`. Đối chiếu `docs/audit-test-fail-l18.md` §6.
- **Cách kiểm** (không chạy lại test: orchestrator đã chạy thử 4 test và kiểm đột biến; không ghi `qa-runs/`):
  - Đọc mã nguồn Playwright 1.65.1 (`node_modules/playwright/lib/common/index.js`, `_modifier`): `test.fail()` lấy `currentTestInfo()` toàn cục, không phụ thuộc đối tượng `test` nào gọi, nên `test` / `expect` import thẳng từ `@playwright/test` trong helper vẫn áp lên test đang chạy của fixtures mở rộng. Kiểm đột biến của orchestrator (gate đỏ thật) xác nhận thêm cho `test.info().errors`.
  - Script nháp đọc `error_details` của 2 lần chạy chính thức: `run-20261126-143604.json` (TC-020: 11, TC-052: 4) và `run-20261126-163230.json` (TC-018 / TC-019: 24 mỗi test), so dòng đầu từng lỗi với tên assertion sau khi sửa.
  - `.github/workflows/playwright.yml` + `playwright.config.ts`: 4 test không có `@smoke` (PR không chạy), push `main` chạy đủ, CI `retries: 2`.

## Kiểm chứng (✅ đã tự kiểm)
| # | Mục | Kết quả |
|---|---|---|
| 1 | Logic cổng: lỗi soft `(dự kiến đúng)` → `expect` cứng trong `gateThenFail` ném trước `test.fail()` → đỏ thật; lỗi bug → `test.fail()` vẫn được gọi → "fail như dự kiến"; `expect` cứng điều kiện trước / hết giờ giữa chừng → chưa gọi `test.fail()` → đỏ thật; bug sửa hết → gate qua, 0 lỗi → "pass bất ngờ" → đỏ (giữ được vai trò canh hồi quy) | ✅ |
| 2 | Lọc theo **dòng đầu** lỗi: JSON cho dòng đầu dạng `Error: <tên assertion>`, chứa được `CORRECT`; lỗi bug nhiều dòng (biến thể 10) không lọt vì `CORRECT` chỉ xét dòng đầu | ✅ |
| 3 | TC-020: 11 lỗi chính thức đều là `Item total` (biến thể 1–9, 11) + `giỏ sai định dạng` (biến thể 10); không cái nào mang `CORRECT`. Tax, Total, Tax / Total dạng `$x.xx` (biến thể 11), `đã quét đủ 120 giỏ` đều mang `CORRECT` | ✅ |
| 4 | TC-052: 4 lỗi đều tên `(BUG-36)` (history ×2, Back ×2), không mang `CORRECT`; 10 assertion còn lại vốn đã có chữ `(dự kiến đúng)` nguyên văn (khớp hằng) | ✅ |
| 5 | TC-018 / TC-019: 24 lỗi = Remove của Backpack, Bike Light, Onesie + Add của Bolt T-Shirt, Fleece Jacket, Red T-Shirt × (`nút`, `số giỏ`) × (danh sách, chi tiết), đúng tập `bugAdd` / `bugRemove`; mọi assertion khác (6 sản phẩm × 4 mục "có nút …" + nửa Add / Remove đang chạy) mang `CORRECT` | ✅ |
| 6 | Thời gian chính thức so timeout: TC-018 55 s / 120 s, TC-019 56 s / 120 s, TC-020 82 s / 180 s, TC-052 13 s / 60 s: dư ~2× | ✅ |
| 7 | `known-bug.ts` LF, tài liệu: CLAUDE.md, script-gen.md, ai-agent-workflow md + html, README, tong-quan, test-summary-report, audit §6 nói cùng một cách và cùng số (top 3 đã sửa, còn 7) | ✅ (trừ D1) |

## 🟡 Nên sửa
- **C1 (nguy cơ đỏ CI do chờ ngắn)** `tests/specs/saucedemo-products-cart-screen.spec.ts:880`, `:888`, `:897`, `:906`: các mục "có nút Add to cart / Remove `(dự kiến đúng)`" chờ `QUICK` 2 s ngay sau `inv.goto()` / `detail.goto()` (chỉ chờ `load`). Trước đây bị `test.fail()` che, giờ là đỏ thật; trang vẽ chậm một lần kéo theo 3 lỗi `CORRECT` (không bấm được nên `nút`, `số giỏ` cũng lỗi). Ở `main` có `retries: 2` nên thường chỉ thành flaky, nhưng nên dùng timeout mặc định (hoặc `ready()`) cho 4 mục "có nút" này; `QUICK` chỉ cần cho assertion bug. Tương tự ở mức thấp: TC-020 Tax / Total `CORRECT` dùng `QUICK` (đã qua `toOverview` nên rủi ro nhỏ).
- **C2 (vẫn còn che một phần)** `tests/specs/saucedemo-checkout-screen.spec.ts:659`: biến thể 10 gộp định dạng của cả Item total, Tax, Total vào một assertion bug `giỏ sai định dạng`. Tax / Total sai định dạng ở 120 giỏ vẫn bị che. Tách `sweep` thành 2 danh sách (Item total = bug; Tax / Total = `CORRECT`) nếu muốn kín.
- **D1 (tài liệu lệch)** `docs/ke-hoach-kiem-thu.md:187` vẫn ghi "sửa top 10 nằm ở backlog (chưa làm)"; `docs/audit-test-fail-l18.md` §5 (dòng 62, 63, 75, 88) chưa đánh dấu 4 test đã sửa, §4 vẫn đếm 22 rủi ro cao như trước khi sửa (nên ghi "ảnh chụp 2026-11-29" hoặc thêm cột trạng thái); §7 chỉ có mẫu 5 bước "thu trước, cổng không lọc", chưa nhắc biến thể `gateThenFail` (cổng lọc theo tên, đặt cuối).
- **D2 (bài học chưa cập nhật)** `.claude/agents/qa-reviewer.md:237` (L18): cách sửa ghi cổng `expect(test.info().errors).toHaveLength(0)` **trước** soft bug. Mẫu mới có lỗi bug trước cổng nên lọc theo `CORRECT`; reviewer làm theo L18 nguyên văn sẽ báo nhầm. Thêm 1 vế: "hoặc `gateThenFail` (`tests/utils/known-bug.ts`) khi phần đúng và bug xen nhau".

## ❓ Cần quyết định
- **Q1 (mở hay đóng khi quên đặt tên)**: cổng hiện là danh sách **phần đúng** (fail-open): assertion mới viết sau này quên `CORRECT`, hoặc lỗi không đặt tên (vd `pageerror` lạ), vẫn bị che. Cách ngược lại (fail-closed): đặt tên assertion bug có `(BUG-xx)` (TC-052 đã làm vậy) và cổng đòi **mọi** lỗi đều mang tag `@BUG-xx` của test; lỗi lạ nào cũng đỏ. Giữ cách hiện tại (khớp `MASKED_CORRECT` trong `run-tests.mjs`) hay đổi khi sửa 7 mục còn lại?

## Xử lý sau review
| # | Xử lý | Trạng thái |
|---|---|---|
| C1 | 4 kiểm tra "có nút … (dự kiến đúng)" bỏ `QUICK`, dùng timeout mặc định của `expect`; chạy lại TC-018 / TC-019: vẫn fail như dự kiến, 24 lỗi mỗi test, 0 lỗi `CORRECT` | ✅ |
| C2 | Giữ: kiểm định dạng chung của quét 120 giỏ (biến thể 10) tách Tax / Total riêng phải đổi callback `sweep`; ghi vào 7 mục còn lại | ⏭ Backlog |
| D1 | `ke-hoach-kiem-thu.md` "top 3 đã sửa, 7 còn lại"; audit §4 thêm câu "còn 18 C sau khi sửa", §5 đánh dấu 4 dòng "đã sửa 2026-11-30", §7 thêm biến thể `gateThenFail` và giới hạn quên gắn `CORRECT` | ✅ |
| D2 | `qa-reviewer.md` L18: ghi biến thể web hợp lệ (`CORRECT` + `gateThenFail`, cổng lọc theo `CORRECT`) | ✅ |
| Q1 | Hỏi người dùng khi trình commit: giữ cổng theo `CORRECT` (hiện tại) hay đổi sang "mọi lỗi không mang `(BUG-xx)` là đỏ" trước khi sửa 7 mục còn lại | Chờ người dùng |

## Orchestrator tự kiểm
- 2026-11-30: 0 🔴 / 0 🟠, không cần lượt 2. Typecheck sạch, lint 0 error, `check:docs` 0 ERROR; chạy thử TC-018 / TC-019 sau C1 (không ghi `qa-runs/`).
