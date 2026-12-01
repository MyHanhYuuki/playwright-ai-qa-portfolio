# Review: toàn bộ pipeline (review cuối Bài 10), restful-booker-booking-api

Biên bản review cuối Bài 10 cho RB-102: nhất quán đầu cuối AC → TC → lần chạy → defects → RTM.

- **Ngày**: 2026-11-29 · **Reviewer**: qa-reviewer
- **Phạm vi**: phần chưa review + phần chung của Bài 10 (docs, README, số tổng)
- **Kết luận**: **Cần sửa nhẹ** · 0 Critical · 1 Major · 9 Minor · 0 điểm nghi ngờ
- **Nguồn**: tài liệu RB-102, run JSON, spec · `check:docs` 0 ERROR · không gửi request

## Tóm tắt
Kết luận: ⚠️ **Cần sửa nhẹ** (0 🔴, 1 🟠, 9 🟡, 0 ❓). **Kết quả QA của RB-102 đúng và nhất quán xuyên suốt** (AC → TC → test → lần chạy chính thức → bug → defects → RTM). Điểm 🟠 duy nhất nằm ở tài liệu chung `docs/ai-log.md` (dòng bảng #19 bị cắt đôi): sửa xong thì Bài 10 lên PR được.

## Phạm vi và cách kiểm
- **Phạm vi**: phần chưa review + nhất quán đầu cuối cho cả Bài 10. File này giữ **phần chung** (docs, README, bài 10, số tổng); phần riêng RB-101 ở [`../../restful-booker-auth-api/reviews/review-final.md`](../../restful-booker-auth-api/reviews/review-final.md).
  - Mới: `rtm.md` + `rtm-report.html` (cả 2 feature); 3 quyết định HITL sau review-defects (TC-038 nhận `400` hoặc `200 []`; BUG-58 biến thể `PATCH` giữ Medium / P2; RB-101 tần suất 1/1); `docs/learning/10-test-api.md` (mới), `README.md`, `docs/ai-log.md` (#17 → #21), `docs/tong-quan-du-an.md` §7 / §12, `docs/thuat-ngu.md` (`git diff` + file mới).
- **Nguồn đối chiếu**: `requirement.md`, `q-and-a.md` (Q7 f nguyên văn), `viewpoint.csv`, `test-cases.csv`, `tests/specs/restful-booker-*.spec.ts`, `run-results/*.json`, `triage.md`, `known-issues.md`, `defects.md`, 24 README `evidence/bugs/*/manual/`, `reviews/review-defects.md` (bảng "Xử lý sau review"), `CLAUDE.md` (khung bài học), `package.json`.
- **Cách kiểm** (không gửi request nào, không chạy test / repro / evidence / `test:run`; chỉ đọc và script nháp ngoài repo):
  - `npm run check:docs`: **0 ERROR**, 1 WARN đã biết (SD-103 TC-035, ngoài phạm vi); 2 feature Bài 10: 0 / 0, đọc được trạng thái 4/4 và 20/20 bug.
  - Script nháp đọc `test-cases.csv` + run JSON + spec: tự đếm TC, priority, câu đầu `notes`, `expected_status`, tổng annotation `requests`, `error_details`, teardown.
  - Đọc `rtm.md` cả 2 feature, so với `rtm-report.html` (lọc text), đọc từng dòng diff của docs, so từng con số với nguồn.
  - Phân tích tĩnh oracle mới của TC-038 (`spec:1176-1205`) với 4 kiểu phản hồi (hiện trạng, sửa bằng `400`, sửa bằng `200 []`, `500`).
  - Quét riêng tư (đường dẫn máy, tên máy, token, email) trên docs, README, RTM, defects, 24 README `manual/`, 2 file repro: sạch. Chỉ làm mới cache stat của git (`update-index --refresh`), không stage gì.

## Đã kiểm chứng, đạt (không cần sửa)
- **Số liệu tự đếm, khớp mọi nơi** (`rtm.md`, `rtm-report.html`, bài 10 §7, `tong-quan-du-an.md` §12, README):
  - TC: CSV 30 + 69 = **99**, run JSON 30 + 69, mọi TC `automatable`, `approved`. Priority RB-102: 31 high · 25 medium · 13 low.
  - Kết quả: RB-101 `run-20261128-051405` 17 `passed/expected` + 13 `failed/expected`; RB-102 `run-20261128-052139` 34 + 35. RTM 17/13 và 34/35, tổng 51 · 48. 0 flaky, 0 skip.
  - Câu đầu `notes` có BUG ⇔ `expected_status: failed`: khớp **99/99** TC (0 lệch). Bug từ câu đầu: BUG-37 → 40 và BUG-41 → 60 = **24**; RTM "Bug đang mở" đủ 4 + 20, HTML 4 + 20 id.
  - Severity (`defects.md` bảng tổng hợp): RB-101 2 Medium + 2 Low; RB-102 6 High · 7 Medium · 7 Low → tổng **High 6 · Medium 9 · Low 9**.
  - Request: annotation `requests` cộng lại 141 và 962, teardown 1 và 15 → **1119**; đăng nhập sai 30 / 0; sổ 8 + 159 booking, dọn sót 0; thời gian 71,4 s / 390,6 s.
  - `error_details` RB-102: **263** lỗi / 35 TC (bài 10 §3 và `triage.md:24` đúng; review-defects ghi 298 là số của reviewer, không ảnh hưởng tài liệu).
  - AC: 5/5 và 8/8 có TC, 1/5 và 1/8 đạt; viewpoint 31 + 56 trong phạm vi đều có TC. Số lượt review 10 + 9 = 19 trong 10 file (đếm các mục "Kiểm lại lượt n").
- **RTM** dùng đúng lần chạy chính thức duy nhất của mỗi feature (RB-101 có thêm run cũ 27/11, RTM chọn run mới nhất, đúng L7); `test.fail()` được tính **Failed**, không tính Passed; `rtm-report.html` cùng số (Passed 17/30, 34/69; AC đạt 1/5, 1/8; Bug đang mở 4, 20).
- **3 quyết định HITL đã vào đủ chỗ**:
  - TC-038: `test-cases.csv:39` (title, expected, notes trích Q7 f "400 hoặc 200 với mảng rỗng `[]`"), `spec:1190-1203`, `defects.md:701`. Phân tích tĩnh oracle mới: hiện trạng (`200` + toàn bộ danh sách) → 2 lỗi × 7 biến thể = **14**, đúng con số "chạy lại riêng" ở review-defects; dev sửa bằng `400` hoặc `200 []` → test pass bất ngờ (báo bug đã sửa); dev đổi sang `500` → `softCommon` bắt trước cổng cứng → **đỏ thật**, không bị `test.fail()` che (L18). Đạt.
  - BUG-58 biến thể `PATCH`: `defects.md:328` (Priority) và `:782`, `known-issues.md` (Medium / P2, "Đã chốt 2026-11-29").
  - RB-101 tần suất 1/1: `defects.md` RB-101 dòng "Tần suất" ("Đã chốt … chấp nhận 1/1").
- **Bài 10** đúng khung `CLAUDE.md` (🎯 · 🏭 · 👨‍🏫 · 👉 · ⚠️ · ✅ · ❓, giống bài 08, 09), tiêu đề "Câu hỏi liên quan", **không** có từ cấm của dự án (grep 0 ở mọi file trong phạm vi). Đối chiếu code: `hardGate()` = `expect(test.info().errors…).toEqual([])` (`spec RB-101:69-72`), `api.derived` (`rb-client.ts:149`), `withResetGuard` (`rb-run.ts:160`), `restful-booker.teardown.ts`, `Buffer.alloc(0)` (`spec RB-102:904`, `rb-client.ts:232`), 8 kiểm tra của `check:docs`, kiểm đột biến cổng cứng bằng stub (review-script-gen RB-101 dòng 23, 31) đều có thật. Link README → bài 10 có; README tiếng Anh.
- **Riêng tư**: sạch (xem "Cách kiểm").

## Checklist (mục 5: "Bug report + RTM" + "API", phần cuối pipeline)
| Mục | Kết quả |
|---|---|
| RTM: mọi AC có TC | ✅ 5/5, 8/8 |
| RTM: số liệu khớp lần chạy **mới nhất** | ✅ `run-20261128-051405`, `run-20261128-052139` (dòng 4 của `rtm.md`) |
| RTM: skip / flaky / chưa chạy không tính đạt | ✅ 0 skip, 0 flaky; `test.fail()` tính Failed |
| RTM: bug gắn đúng AC (câu đầu `notes`) | ✅ 99/99 TC khớp `expected_status`; C4 của review-defects (BUG-49, BUG-58) đã vào RTM: AC-1 có BUG-49, AC-8 có BUG-58 |
| Bug report: severity khớp HITL | ✅ 24/24 (review-defects đã so 20/20 + 4/4; tổng tự đếm lại ở trên) |
| Mong đợi không hẹp hơn Q&A (L20) | ✅ TC-038 nay nhận `400` hoặc `200 []`, trích Q7 f nguyên văn. Còn sót title trong spec và evidence cũ (C1) |
| Báo lỗi thì không được ghi dữ liệu | ✅ BUG-49, 58, 60 có kiểm `GET` so mốc (đã review ở script-gen / defects) |
| Tài liệu tổng hợp khớp nguồn | ⚠️ Khớp số liệu chính; lệch số request tái hiện đợt B (C2), số lượt review sẽ cũ sau file này (C3) |
| Bài học: kỹ thuật đúng, khung đúng, code mẫu khớp spec | ⚠️ Đúng về kỹ thuật; ví dụ TC-004 rút gọn mà ghi "lấy từ spec", 2 cách đánh số "mẫu 5 bước" (D1) |
| Riêng tư | ✅ |
| Markdown hiển thị đúng | ❌ `docs/ai-log.md` dòng 29 → 30, 140 → 142 bị cắt (A1) |

## A. Phát hiện mới
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | **`docs/ai-log.md` mục #19 bị hỏng khi ghi file**: chuỗi `` `\n` `` và `` `\r` `` đã bị biến thành **ký tự xuống dòng thật**. Hậu quả: (1) dòng bảng tổng hợp #19 bị cắt làm 2 (dòng 29 kết thúc ở "tách theo `` ` ``", dòng 30 bắt đầu bằng "`` ` `` nên đọc **0/4**…"), GitHub hiển thị thành 2 dòng bảng lệch cột, dấu `` ` `` lẻ; (2) đoạn chi tiết #19 (dòng 140 → 142) mất đúng 2 ký hiệu là nội dung chính của bài học ("tách dòng theo `` ` `` / `` ` `` rồi so…", "kết thúc bằng `` ` `` / `` ` `` nên…"). `check:docs` vẫn 0 ERROR vì không kiểm loại lỗi này. Đây là file công khai, bài học #19 lại là bài học về "công cụ im lặng ghi sai" | `awk` đếm dấu `` ` `` lẻ trên các dòng ngoài khối code: chỉ dòng 29, 30, 140, 142 của `ai-log.md` (mọi file khác trong phạm vi: 0); `cat -A` dòng 29 → 31; bài 10 dòng 77 viết cùng ý thì **đúng** (`` `\n` ``, `` `\r` `` còn nguyên) | 🟠 | Nối lại dòng 29 + 30 thành một dòng: "…tách theo `` `\n` `` nên đọc **0/4**…"; dòng 140 → 142 thành: "…tách dòng theo `` `\n` `` rồi so `` `\| ([^\|]+) \|$` ``: dòng tổng hợp kết thúc bằng `` `\r` `` nên **0/4**…". Ghi bằng Edit, không qua `echo` / `sed` / template literal (cùng kiểu lỗi với ai-log #15). Sau khi sửa: chạy lại lệnh `awk` đếm `` ` `` lẻ (E1) |

## B. Thiếu sót
Không có thiếu sót về độ phủ: mọi AC có TC, mọi viewpoint trong phạm vi có TC, mọi bug có TC bắt và bug report; biến thể 🆕 đã ghi `known-issues.md`, TC để Bài 11 (đã chốt ở bước defects).

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | **TC-038 đổi sau lần chạy chính thức nhưng chỉ ghi ở review-defects.** (1) Tên test trong spec vẫn là bản cũ "…: **400**, không trả toàn bộ danh sách", CSV và RTM đã là "…: **400 hoặc []**, …" (`check:docs` chỉ so id, không so tên). (2) Evidence tự động TC-038 (`evidence/all-cases/TC-038/README.md`, bản trong `bugs/[id_bug_48]_BUG-48/TC-038/`) là của lần chạy chính thức: tiêu đề cũ, "Cần xem: 400, không 5xx…"; RTM link tới đây. (3) `triage.md:46` ghi mong đợi "400 + không trả toàn bộ" mà không có chú thích; lần chạy lại riêng TC-038 (14 lỗi) không có file kết quả, chỉ nằm trong bảng "Xử lý sau review". **Kết quả RTM vẫn đúng**: hiện trạng (`200` + toàn bộ danh sách) trượt cả oracle cũ lẫn mới, nên TC-038 Failed (BUG-48) không đổi; không cần chạy lại cả feature | `spec:1176` (title), `test-cases.csv:39`, `rtm.md:88`, `evidence/all-cases/TC-038/README.md:1, 13`, `triage.md:46`, `review-defects.md` dòng D1 của bảng "Xử lý sau review" | 🟡 | (1) Đổi title spec dòng 1176 thành đúng title CSV (tên test là thứ ghi vào run JSON và evidence lần sau). (2) + (3) Thêm vào `triage.md` một mục ngắn "Thay đổi sau lần chạy chính thức": TC-038 nhận `400` hoặc `200 []` (Q7 f, người dùng chốt 2026-11-29); chạy lại riêng (ngày giờ, lệnh, kết quả: expected fail, 14 lỗi đúng BUG-48, không lưu `run-results/` vì không phải lần chính thức); evidence TC-038 hiện là bản theo oracle cũ, làm mới ở lần chạy chính thức kế tiếp (Bài 11). RTM tự sinh, **không** sửa tay |
| C2 | **Số request / thời điểm tái hiện RB-102 lệch README hiện có.** Sau review-defects, orchestrator chạy lại BUG-51 và BUG-59 lúc **04:07Z** (thêm `ownerBeforeWrite`, E1): README BUG-51 / BUG-59 nay ghi `2026-11-29T04:07:08Z` / `04:07:38Z`, 44 và 16 request mỗi lần. `defects.md` dòng 6 vẫn nói BUG-59 chạy lại "03:25Z → 03:26Z", không nhắc lần 04:07Z, và khẳng định "số request không đổi nên tổng đợt B (**422** request, 52 booking) vẫn đúng". Tự cộng "Số request" của 10 README đợt B: (44 + 15 + 15 + 17 + 36 + 17 + 16 + 16 + 16 + 22) × 2 = **428** (đợt A 466 vẫn đúng). Bài 10 §5 và `tong-quan-du-an.md` §12 chép "888 request (466 + 422)". Ngoài ra `ai-log.md` #21 cho biết đợt A thực tế đã gửi **822** request (chạy lại nhiều lần): "tổng 888 request" ở bài 10 dễ đọc thành tổng tải đã gửi lên máy chủ công khai, trong khi bài này dạy chính về ngân sách request | 24 README `manual/` (dòng "Số request"), `defects.md` RB-102 dòng 6, bài 10 dòng 69, `tong-quan-du-an.md:130`, `ai-log.md` #21 "Bổ sung" (3) | 🟡 | `defects.md` dòng 6: thêm "Chạy lại 2026-11-29 04:07Z: BUG-51, BUG-59 sau khi thêm kiểm chủ sở hữu trước mọi lần ghi (review-defects E1); README hiện là lần này (44, 16 request mỗi lần); đợt B theo README: 428 request" (bỏ câu "vẫn đúng"). Bài 10 §5 và §12 tổng quan: ghi "theo README hiện có: 466 + 428 = 894 request" và thêm 1 câu "tải thực tế đã gửi lớn hơn vì chạy lại (đợt A 822, ai-log #21)" |
| C3 | **Số lượt review sẽ cũ ngay sau file này.** `tong-quan-du-an.md` §7 "✅ Xong (**19 lượt review đã xử lý**…)", §12 "**10 file review, 19 lượt**", bài 10 §7 "19, trong 10 file `reviews/`": sau review cuối là **12 file, 21 lượt**. Cùng §12: "99 test + **1 teardown mỗi lần chạy**" đúng cho từng feature nhưng đọc liền với "99 test" dễ hiểu là 1 lần chạy cả 99 (thực tế 2 lần chạy, 2 teardown: 1 + 15 request) | `tong-quan-du-an.md:71, 127, 132`; bài 10 dòng 89 | 🟡 | Sau khi xử lý file này: cập nhật 3 chỗ thành 12 file / 21 lượt (RB-101 11, RB-102 10); §12 dòng 127: "30 + 69 test, mỗi feature một lần chạy kèm 1 teardown" |

## D. Sai kỹ thuật / sai chuẩn
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | **Bài 10 §3 / §4: ví dụ chưa chính xác với code thật.** (1) Khối code ghi "lấy từ `restful-booker-auth-api.spec.ts` (TC-004)" nhưng đã rút gọn: tag chỉ còn `['@AC-2', '@BUG-37']`, bỏ `@security`, `@auth` và nhất là **`@bad-login`** (nhóm gắn TC-004 với ngân sách TD-27, chính là điều bài dạy ở §2); danh sách biến thể thành comment. (2) "Mẫu 5 bước" đánh số khác TD-29 trong `notes` của mọi TC bug: bài học 1 = đối chứng, 5 = `test.fail()` + soft phần bug; CSV "(1) gửi mọi biến thể … (4) `test.fail()` (5) `expect.soft` phần dự kiến FAIL". Người học đọc CSV rồi đọc bài sẽ thấy 2 cách đếm. (3) §4 "gửi `data: ''` thì Playwright đổi thành chuỗi JSON `""`": chỉ đúng khi header `Content-Type` là JSON (Playwright `JSON.stringify` chuỗi không parse được khi gửi JSON; content type khác thì gửi nguyên chuỗi rỗng). TC-023 biến thể 4 có `Content-Type: application/json` nên kết luận của dự án đúng, nhưng câu tổng quát thiếu điều kiện | `spec RB-101:174-181`; bài 10 dòng 46 → 55, 62; `test-cases.csv` RB-102 dòng 36 (TC-035 notes: "Thứ tự TD-29: (1)… (5)"); `ai-log.md` #17 ("`Content-Type: application/json` và body rỗng") | 🟡 | (1) Giữ đúng tag của spec (ít nhất `@bad-login`) hoặc ghi "(rút gọn từ TC-004)". (2) Đánh số theo TD-29: "0. đối chứng (nếu có) · 1. gửi · 2. soft phần đúng · 3. cổng cứng · 4. `test.fail()` · 5. soft phần bug". (3) Thêm "khi `Content-Type: application/json`" |
| D2 | **`thuat-ngu.md` "Idempotent" tự mâu thuẫn**: định nghĩa "gọi nhiều lần cho **cùng kết quả** như gọi một lần", ví dụ ngay bên cạnh "`DELETE` lần 2 vào booking đã xóa phải **404**" (lần 1 là `201`). Theo RFC 9110 §9.2.2, idempotent là **cùng hiệu quả lên trạng thái server**; mã trả về lần sau có thể khác. Người học dễ hiểu sai thành "mã phải giống nhau" và viết oracle sai | `docs/thuat-ngu.md` dòng "Idempotent" (diff +81) | 🟡 | "Gọi nhiều lần để lại **cùng trạng thái ở server** như gọi một lần (mã trả về có thể khác: `DELETE` lần 2 → 404)" |
| D3 | **README: lệnh và cấu trúc lệch code.** `npm test  # run all tests` nhưng `package.json:8` là `playwright test --project=chromium` (chỉ web, không chạy API: đúng chủ ý, sai mô tả). "Project structure" thiếu `tests/api/` (client Restful Booker) và `scripts/` thiếu `check-docs` | `README.md:46, 74-75`; `package.json:8`; `CLAUDE.md` mục Lệnh ("chạy toàn bộ test WEB") | 🟡 | `npm test  # run all web tests (the API project is excluded; use test:api)`; `tests/ … · api/ (Restful Booker client) · repro/`; `scripts/ … · check-docs` |
| D4 | **Mẫu chữ của RTM chưa hợp với feature API** (do `build-rtm.mjs` sinh): "RTM ghi **Failed** vì **web** chưa làm đúng expected"; "\"Cả 3\" = cả 3 màn hình" trong khi RB-101 dùng "Cả 2" và cột là endpoint, không phải màn hình | `rtm.md` dòng 15, 28 (cả 2 feature); `rtm-report.html` cùng câu | 🟡 | Bài 11: `build-rtm.mjs` đổi "web" → "sản phẩm" (hoặc "API" khi tên feature kết thúc `-api`), "màn hình" → "màn hình / endpoint", bỏ "Cả 3" cứng. Không sửa tay RTM |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | `check:docs` 0 ERROR mà `ai-log.md` vẫn hỏng (A1): công cụ chỉ quét `qa-runs/<feature>` và không kiểm cấu trúc Markdown. Cùng họ lỗi với ai-log #15 (ký tự thoát bị nuốt khi ghi file bằng script) | A1; `check:docs` "1. Line endings" ✅ | 🟡 | Mở rộng `check:docs` (hiện chỉ quét `qa-runs/<feature>` + spec / repro, `scripts/check-docs.mjs:12, 46`) sang `docs/**/*.md`, `README.md` cho link, riêng tư và kiểm tra 9 mới: dòng không bắt đầu bằng `\|` nằm ngay sau một dòng bảng (dòng bảng bị cắt); số `` ` `` lẻ chỉ báo WARN vì code span hợp lệ chứa một dấu backtick (viết bằng 2 backtick bao quanh) cũng có số lẻ (file này dòng 48, 71, 78). Đã tự kiểm link của bài 10, README, tổng quan, ai-log, thuật ngữ: không có link hỏng. Thêm bài học L21 vào `qa-reviewer.md` mục 8: "chữ có `\n`, `\r`, `\|` ghi bằng Edit, đọc lại sau khi ghi" |
| E2 | `git status` báo `M` cho 4 file nhưng `git diff` rỗng (chỉ khác CRLF / LF ở bản làm việc): `q-and-a.md`, `requirement/requirement.md`, `improvements.md` của RB-102 và `saucedemo-checkout-screen/reviews/review-test-impl.md` | `git diff --raw` rỗng; `git ls-files --eol` i/lf w/lf | 🟡 | Khi liệt kê file cho commit Bài 10: bỏ 4 file này (không có nội dung thay đổi), tránh commit message nhắc tới việc không làm |

## Kết luận: Bài 10 lên PR được chưa?
**Được, sau khi sửa A1** (khoảng 5 phút, một file). Không có gì chặn ở phần QA: số liệu khớp 99/99 TC, 24/24 bug, 2 lần chạy chính thức, 2 RTM; 3 quyết định HITL đã vào đủ chỗ; oracle mới của TC-038 đúng Q7 (f) và vẫn fail được.

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)
1. 🟠 A1: sửa dòng 29 → 30 và 140 → 142 của `docs/ai-log.md` (ghi bằng Edit), kiểm lại bằng lệnh đếm `` ` `` lẻ.
2. 🟡 C3: sau khi xử lý review cuối, đổi số lượt review (12 file, 21 lượt) ở `tong-quan-du-an.md` §7, §12 và bài 10 §7; câu "1 teardown mỗi lần chạy".
3. 🟡 C1: title TC-038 trong spec theo CSV; mục "Thay đổi sau lần chạy chính thức" trong `triage.md`.
4. 🟡 C2: `defects.md` dòng 6 ghi lần chạy lại 04:07Z, đợt B 428; bài 10 §5 + tổng quan §12 sửa 888 → 894 và nói rõ tải thực tế.
5. 🟡 D1, D2, D3: câu chữ bài 10, thuật ngữ "Idempotent", README.
6. 🟡 E2: bỏ 4 file không có diff khỏi danh sách commit.
7. 🟡 D4, E1: Bài 11 (sửa `build-rtm.mjs`, thêm kiểm tra Markdown vào `check:docs`).

## Xử lý sau review
| # | Mức | Việc | Trạng thái | Ghi chú của bên sửa |
|---|---|---|---|---|
| A1 | 🟠 | `ai-log.md` #19 bị cắt dòng | ✅ | Nối lại dòng bảng #19 và đoạn chi tiết (3 chỗ: `\n`, `\n`, `\r`); đếm lại `` ` `` lẻ: chỉ còn dòng 115 (code span hợp lệ) |
| C1 | 🟡 | TC-038 sau lần chạy chính thức | ✅ | Title spec theo CSV; `triage.md` thêm mục "Thay đổi sau lần chạy chính thức". RTM / evidence không sửa tay |
| C2 | 🟡 | Số request / thời điểm tái hiện đợt B | ✅ | `defects.md` dòng 6: lần chạy lại 04:07Z, đợt B 428; bài 10 §5 và tổng quan §12: 466 + 428 = 894 "theo README hiện có", kèm câu tải thực tế lớn hơn (ai-log #21) |
| C3 | 🟡 | Số lượt review, câu teardown | ✅ | 12 file / 21 lượt (RB-101 11, RB-102 10) ở bài 10 §7 và tổng quan §12; "30 + 69 test, mỗi feature một lần chạy kèm 1 teardown" |
| D1 | 🟡 | Ví dụ và đánh số mẫu 5 bước ở bài 10, điều kiện `data: ''` | ✅ | Đủ tag của spec (có `@bad-login`), ghi "rút gọn", đánh số theo TD-29 (0 → 5), thêm điều kiện `Content-Type: application/json` |
| D2 | 🟡 | Định nghĩa idempotent | ✅ | "cùng trạng thái ở server … mã trả về lần sau có thể khác" |
| D3 | 🟡 | README `npm test`, cấu trúc | ✅ | `npm test` = web tests; thêm `api/` và `check-docs` vào cấu trúc |
| D4 | 🟡 | Mẫu chữ RTM cho API (Bài 11) | ⏭ Bài 11 | Sửa `build-rtm.mjs`, không sửa tay RTM |
| E1 | 🟡 | Kiểm tra Markdown trong `check:docs` (Bài 11) | ⏭ Bài 11 | Mở rộng sang `docs/**/*.md`, README + kiểm dòng bảng bị cắt; thêm L21 cho qa-reviewer |
| E2 | 🟡 | 4 file `M` không có diff | ✅ | Không đưa 4 file này vào commit |

## Orchestrator tự kiểm
- 2026-11-29: không còn 🔴 / 🟠 sau khi sửa A1, nên không cần lượt 2 (quy tắc tinh gọn). Đã kiểm: `npm run typecheck` sạch; `npm run check:docs` cả 2 feature 0 ERROR, 0 WARN; đếm `` ` `` lẻ ở `ai-log.md` chỉ còn dòng 115 (hợp lệ); mỗi chỗ sửa ở tài liệu thay đúng 1 lần (script dừng nếu chuỗi gốc không xuất hiện đúng 1 lần).
- Tự gặp lại đúng lỗi A1 khi điền bảng này bằng script Node (regex mất `\`, chèn chữ lên đầu file): phát hiện ngay khi đọc lại, gỡ phần chèn, điền lại bằng Edit. Củng cố đề xuất E1 / L21: chữ có `\n`, `\r`, `\|` ghi bằng Edit rồi đọc lại.
