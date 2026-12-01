# Review: toàn bộ pipeline (review cuối), saucedemo-products-cart-screen

Biên bản review cuối pipeline của SD-102: nhất quán đầu cuối và mức sẵn sàng làm mẫu cho Checkout.

- **Ngày**: 2026-11-25 · **Reviewer**: qa-reviewer
- **Phạm vi**: toàn bộ feature, `tests/`, `scripts/`, `.claude/`, `docs/`
- **Kết luận**: **Cần sửa** · 0 Critical · 3 Major · 21 Minor · 0 điểm nghi ngờ
- **Xử lý**: hoàn tất (6/6)
- **Nguồn**: `run-20261125-140215.json` · tự đếm lại số liệu · kiểm trên web thật

## Tóm tắt
Kết luận: ⚠️ Cần sửa (**đóng được sau khi sửa**: số liệu và truy vết khớp xuyên suốt, nhưng có **1 bug report sai bản chất + 1 test âm tính giả** (A1), và **2 điểm sẽ hỏng âm thầm khi dùng làm mẫu** cho Checkout (D1, D2)). Tiến độ xử lý: ✅ Hoàn tất (6/6).

## Phạm vi và cách kiểm
- **Phạm vi**: toàn bộ `qa-runs/saucedemo-products-cart-screen/` (requirement → RTM, run-results, evidence, 6 file review cũ và phần "Xử lý sau review" / "Trao đổi"), `tests/specs/saucedemo-products-cart-screen.spec.ts`, `tests/pages/*`, `tests/fixtures/index.ts`, `tests/data/*`, `tests/utils/evidence.ts`, `tests/repro/saucedemo-products-cart-screen.repro.ts`, `playwright.repro.config.ts`, `scripts/run-tests.mjs`, `run-evidence.mjs`, `build-rtm.mjs`, `lib/csv.mjs`, `.claude/agents/*.md`, `.claude/commands/qa-orchestrator.md`, `CLAUDE.md`, `README.md`, `docs/tong-quan-du-an.md` §7 §10 §12, `docs/ai-log.md`, `docs/learning/08-…`, `docs/ai-agent-workflow.md/.html`, `docs/thuat-ngu.md`, `knowledge-base/q-and-a-archive.md`.
- **Nguồn đối chiếu**: `requirement.md` (AC-1 → AC-7), `q-and-a.md` (kèm Q2 bổ sung), run chính thức `run-20261125-140215.json` (`error_details`, `annotations`), `stability-20261125-1405.json`, mẫu `qa-runs/saucedemo-login-screen/reviews/review-final.md`.
- **Cách kiểm**:
  - Tự đếm lại mọi số liệu bằng script Node **ngoài repo** (dùng `scripts/lib/csv.mjs`): AC, O-xx, Q, IMP, TVP (in/out), TC, BUG ở câu đầu `notes`, tag trong spec ↔ CSV (AC, smoke, security, BUG, màn hình), số lỗi trong `error_details` từng test.
  - **Tạo lại RTM ngoài repo** (copy requirement, CSV, run-results, defects sang thư mục tạm, chạy `build-rtm.mjs`): `rtm.md` và `rtm-report.html` **giống từng byte** bản trong repo.
  - Kiểm 1 151 link trong 175 file `.md` / `.html` (qa-runs, docs, .claude, knowledge-base, README, CLAUDE.md): đều trỏ tới file có thật, anchor khớp (1 "lỗi" là chữ mẫu `(...)` trong `bug-reporter.md`).
  - `npm run typecheck`: sạch. `--list`: spec 46 test, repro 13 test. Không chạy `test:run` / `test:evidence` / `rtm` / `repro` trong repo.
  - **Web thật**, script Node ngoài repo (Chromium của repo, context mới mỗi tình huống, 1280×720), mỗi tình huống **2 lần**: 5 tài khoản × trang chi tiết id 0–5 (mô tả, ảnh), mở chi tiết bằng URL và bằng bấm tên; console / `pageerror` / request `backtrace` ở danh sách, chi tiết, giỏ của `error_user` và `standard_user`; mô tả trong giỏ của `error_user`. Đã đóng trình duyệt, script nằm ngoài repo.
  - Mở 3 ảnh: `bugs/[id_bug_11]_BUG-11/manual/01`, `bugs/[id_bug_21]_BUG-21/manual/01`, `all-cases/TC-046/01`.
  - Quét thông tin cá nhân (tên máy, đường dẫn máy, `AppData`, token `ghp_` / `github_pat_` / `sk-ant` / `gho_`, email) trên mọi file văn bản của repo (trừ `node_modules`, `.git`) và `grep -a` trên nhị phân trong `qa-runs/`, `docs/`. Đọc trạng thái CI (chỉ đọc) của 6 lần chạy gần nhất.

## Đã kiểm chứng, đạt (không cần sửa)
- **Số liệu khớp xuyên suốt** (tự đếm): 7 AC · 36 quan sát O-01 → O-36 · 14 câu hỏi (6 blocking, 8 non-blocking, Answered 14, Open 0) · 8 IMP · 45 viewpoint (36 `in`, 9 `out`), mọi viewpoint `in` có TC, không TC nào trỏ viewpoint `out` · 46 TC, cả 46 `approved` + `automatable` · 17 TC có BUG ở câu đầu `notes` = 17 `test.fail()` = 17 tag `@BUG-xx` trong spec (BUG-02, 05 → 16, 18 → 21) · spec 46 test · run `140215`: 46 test, `summary.passed` 46 (cách đếm Playwright), `expected_fail` 17 ⇒ **29 Passed / 17 Failed** theo TC, 86 361 ms · chạy lặp 92/92 `expected` · evidence 46 thư mục `all-cases` + 17 thư mục bug (mỗi thư mục có `TC-xxx/` và `manual/`) · `defects.md` 17 bug: 1 Critical, 7 High (2 bảo mật), 4 Medium, 5 Low; P1 6 · P2 5 · P3 6 · RTM 7/7 AC có TC, 0/7 đạt, 75 dòng chi tiết (= tổng TC của 7 AC), 17 bug mở. Khớp `triage.md`, `tong-quan-du-an.md` §12 dòng 113–118, `rtm.md`, `rtm-report.html`.
- **Tag ↔ CSV 46/46**: `@AC-x` = `linked_ac`, `@smoke` 5 TC (001, 006, 015, 027, 038), `@security` 3 TC (040, 043, 045), `@BUG-xx` = câu đầu `notes`, tag màn hình `@list/@detail/@cart` = cột `screen` ("Cả 3" = cả 3 tag).
- **Triage khớp `error_details`** từng bug: số lỗi bắt được (BUG-05: 3, 06: 11, 07: 8, 10: 24, 11: 36, 13: 24, 14: 7, 16: 13, 02: 6, 08: 6, 09: 6, 12: 9, 15: 1, 20: 8, 21: 6, 18: 1, 19: 2) và giá trị đo (186,02 / 28,98 px, `matrix(0.99863, 0.052336, …)`, 54 px, 412 px, Backpack `$72.98`, sắp xếp 5 026 → 5 037 ms). Không lỗi nào là hết giờ / lỗi code test. Thời lượng N2 (79 / 57 / 56 / 29 giây) khớp `duration_ms`.
- **Thứ tự chạy đúng như C1 của review-defects**: run 14:02 → chạy lặp (file 14:05) → evidence 07:06–07:07Z (14:06–14:07 giờ +07). "Chụp ngay sau, cùng code" nay đúng.
- **Tái hiện độc lập**: 17 README `manual/` ghi 2 lần (16 "2/2 giống nhau", BUG-14 "2/2 đều có lỗi"), có script trong repo (`tests/repro/…`). Ảnh có khung đỏ thật (đã mở 2 ảnh).
- **Web thật khớp phần đã viết**: `error_user` mở chi tiết (URL hoặc bấm tên) → console `Error: This component failed to render!` + 1 request `POST submit.backtrace.io/…`; `standard_user` không có; danh sách và giỏ của `error_user` không có lỗi console (2/2 lần).
- **Privacy**: không có tên máy, đường dẫn máy, token. Email duy nhất là `…@users.noreply.github.com`. Tài khoản duy nhất: MyHanhYuuki. `.qa-state.json`, `CLAUDE.local.md` bị `.gitignore`. Run JSON thay đường dẫn repo bằng `<repo>`, `annotations` chỉ còn `type` / `description`.
- **Review cũ đã xử lý thật** (kiểm từng chỗ, bài học L8): review-test-design (A1–A7, B1–B6, C2–C7, D1–D3), review-test-impl (A1, A2, B1–B5, C1–C6, D1–D9), review-test-impl-r2 (A1–A5, B1–B6, C1–C6, D1–D4, E1, Trao đổi B5), review-script-gen (cùng phần kiểm lại trong review-executor), review-executor (C1, D1, C2, B1–B3, D2–D4), review-defects (A1, A2, B1–B6, B8, B9, C1–C4, D1). Các ✅ còn thiếu một phần: xem mục "✅ chưa đủ".

## Checklist (mục 5)
| Bước | Kết quả | Bằng chứng |
|---|---|---|
| Phân tích yêu cầu | ⚠️ Gần đạt | AC đánh giá đủ, 14 Q có đề xuất + ảnh hưởng, ma trận tài khoản × trang × thao tác. **Thiếu**: ô "Chi tiết: hiển thị đủ ảnh, tên, mô tả, giá" theo từng tài khoản → bỏ sót A1. `spec-review.md:21-23` vẫn ghi "chờ trả lời" (C3) |
| Test case | ⚠️ | Mọi viewpoint `in` có TC, mọi bug có TC. Expected cụ thể. **TC-046**: expected có "không gửi báo lỗi ra ngoài; tên, giá đúng TD-06" nhưng code không kiểm (B1) |
| Code test | ⚠️ | Locator đúng thứ tự ưu tiên, chờ trang đích, `test.fail()` + `expect.soft`, typecheck sạch, timeout đủ dư. **Âm tính giả**: TC-032 (dương tính `error_user`) pass dù trang chi tiết mất mô tả (A1) |
| Kết quả chạy | ✅ Đạt | Đọc 17 test bug: lỗi đều đúng assertion của bug; 92/92 chạy lặp. CI xanh ở commit `444b65d` (run 45556296951) nhưng **code hiện tại chưa commit** nên chưa chạy CI (C6) |
| Bug report + RTM | ⚠️ | 16/17 bug đạt (bước rõ, nguồn mong đợi, severity tách priority có lý do, biến thể, link mở được). **BUG-21 sai "Thực tế" và lý do severity** (A1). RTM: đúng run mới nhất, tạo lại giống từng byte |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | **Trang chi tiết của `error_user` không hiện MÔ TẢ sản phẩm** (cả 6 sản phẩm). Đây chính là "component failed to render" của BUG-21. Mọi tài liệu lại ghi BUG-21 là "lỗi ngầm, **giao diện vẫn đúng**, người dùng không thấy" và chọn severity **Low theo lý do đó**. Vi phạm AC-5 ("ảnh, tên, mô tả, giá giống ở danh sách"), người dùng **thấy được**. Thêm nữa đây là **âm tính giả**: TC-032 (test dương tính `error_user`, "mở chi tiết") pass vì `expectDetailOf` chỉ kiểm URL + tên; TC-046 chỉ kiểm console; TC-020 kiểm mô tả nhưng chỉ với `standard_user`. Ma trận ghi ô "Mở đúng chi tiết" của `error_user` là ✅. Chính ảnh evidence (tự động và tái hiện) đã cho thấy lỗi nhưng ghi chú nói "giao diện vẫn đúng" | Web, 2/2 lần, mở bằng URL `?id=0…5` và bằng bấm tên: `error_user` → `[data-test="inventory-item-desc"]` **0 phần tử** ở cả 6 trang; `standard_user`, `problem_user`, `visual_user`, `performance_glitch_user` → có mô tả. Danh sách và giỏ của `error_user` có mô tả bình thường. Ảnh `evidence/all-cases/TC-046/01-…jpg` và `bugs/[id_bug_21]_BUG-21/manual/01-error_user.png`: không có đoạn mô tả dưới tên (so `manual/02-standard_user.png`). Câu sai: `defects.md:372, 378`, `known-issues.md:36`, `spec-review.md:65` (O-36), `spec-review.md:76` (ma trận), `triage.md:48`, `tests/repro/saucedemo-products-cart-screen.repro.ts:352` (câu kết luận viết cứng "dù giao diện vẫn đúng"). Code: `saucedemo-products-cart-screen.spec.ts:40-44` (`expectDetailOf`), `:514-528` (TC-032) | 🟠 | (1) Sửa "Thực tế" BUG-21: "trang chi tiết không hiện mô tả; console báo …; gửi 1 request tới `submit.backtrace.io`". (2) **Đưa lại người duyệt chốt severity** (lý do Low không còn đúng; đề xuất Medium: thiếu thông tin sản phẩm, có cách khác là xem mô tả ở danh sách), cập nhật tiêu đề, priority. (3) Test: thêm kiểm mô tả vào **TC-046** (`detail.description` = `p.description`, `expect.soft`); **không** thêm vào TC-032 vì TC-032 phải pass (lý do đã nêu ở review-defects A3). Cân nhắc cho `expectDetailOf` kiểm thêm mô tả + giá để mọi test mở chi tiết đều bắt được lỗi kiểu này. (4) Sửa O-36, ô ma trận `error_user` (thêm cột "Chi tiết: đủ ảnh, tên, mô tả, giá"), TVP-045 / TC-046 expected, `known-issues.md`, `triage.md`, câu viết cứng trong repro (đo thật rồi mới ghi). (5) Chạy lại `test:run`, chụp evidence TC-046, `rtm`. (6) Thêm bài học L12 (mục E3) |

## B. Thiếu sót
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | TC-046 không kiểm 2 phần trong expected của chính nó: "**không gửi báo lỗi ra ngoài**" và "giá đúng TD-06". Nếu dev chỉ tắt `console.error` mà trang vẫn gửi báo lỗi (hoặc ngược lại), test vẫn báo như cũ. Chú ý khi thêm: lúc đăng nhập, **mọi** tài khoản đều gửi 2 request tới `events.backtrace.io` (thống kê phiên), nên chỉ được lọc `submit.backtrace.io` | `test-cases.csv:47` (expected). Spec `:332-350` chỉ có `console` + `pageerror` + URL + tên. Web: `standard_user` và `error_user` sau đăng nhập đều có `POST events.backtrace.io/api/unique-events/submit` và `…/summed-events/submit`; chỉ `error_user` ở chi tiết có `POST submit.backtrace.io/…` | 🟡 | Thêm `page.on('request')` lọc host `submit.backtrace.io`, `expect.soft(reports).toEqual([])`, và kiểm giá. Repro BUG-21 (`repro.ts:346`) cũng đổi `includes('backtrace.io')` thành đúng host `submit.backtrace.io` |
| B2 | Link "tự động: **6 trang chi tiết**, nội dung lỗi ghi trong ảnh" của BUG-21 trỏ tới thư mục chỉ có **1 ảnh** (Backpack) | `defects.md:382`. `evidence/bugs/[id_bug_21]_BUG-21/TC-046/`: 1 jpg. Spec `:348` chỉ chụp khi `p === backpack` | 🟡 | Sửa nhãn "1 ảnh (Backpack), test kiểm 6 trang, nội dung lỗi trong `annotations`" (như cách sửa B8 của review-defects) |
| B3 | Bảng thuật ngữ vẫn thiếu `expect.soft`, `test.fail()`, `pageerror`, "tái hiện độc lập" (Login review-final B5 để backlog; nay đây là khái niệm chính của SD-102 và Bài 8) | `docs/thuat-ngu.md`: grep 0 kết quả cho 3 từ đầu | 🟡 | Bổ sung (CLAUDE.local.md yêu cầu thuật ngữ mới vào `thuat-ngu.md`) |
| B4 | `knowledge-base/q-and-a-archive.md` chưa có 2 quyết định mới, rất dễ gặp lại ở Checkout (`error_user` cũng có lỗi ở bước thanh toán): Q2 bổ sung (dữ liệu trùng thì bỏ phần trùng) và "lỗi console / request báo lỗi khi chỉ mở trang = bug" | File kết thúc ở các câu ngày 2026-11-24 | 🟡 | Thêm 2 dòng |

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | Số liệu cũ sau khi thêm TC-046 / BUG-21: "Evidence đầy đủ của **45** test case"; Bài 8 "(**16** bug)"; "BUG-05 → **BUG-20**" | `triage.md:76`. `docs/learning/08-tinh-nang-nhieu-man-hinh.md:3`. `known-issues.md:5`, `spec-review.md:102` | 🟡 | Đổi thành 46, 17, BUG-05 → BUG-21 (hoặc ghi rõ BUG-21 thêm ở bước defects) |
| C2 | §12 "15 bug phát hiện sớm (BUG-05 → BUG-19) … Các vòng review tìm thêm **3** bug (gồm BUG-20, BUG-21)": BUG-18 vừa nằm trong 15 bug "sớm" vừa là bug do review tìm (O-29 "Phát hiện ở review A2"), cộng lại 15 + 3 + 1 biến thể = 19 ≠ 18. Thêm nữa §7 đặt tên feature tiếp theo `saucedemo-checkout-screen`, CLAUDE.md lấy ví dụ `saucedemo-cart-checkout` | `docs/tong-quan-du-an.md:113, :70`. `spec-review.md:58` (O-29). `CLAUDE.md:28` | 🟡 | Viết lại: "17 bug + 1 biến thể BUG-02. test-design tìm 13, các vòng review tìm thêm 4 (BUG-18, BUG-20, BUG-21, biến thể BUG-02)…" (tự đếm lại theo cột "Ghi chú" của O-xx). Chốt một tên feature cho Checkout |
| C3 | `spec-review.md` chưa cập nhật sau HITL #1 / Q2 bổ sung: mục "Hành vi hiện tại, chưa phải quy tắc (**chờ trả lời**)" vẫn ghi "Chờ Q3", "Chờ Q2" (đúng lỗi Login review-final C4) | `spec-review.md:21-23`. `q-and-a.md:9` (Open 0), `q-and-a.md:31` (Q2 bổ sung) | 🟡 | Đổi thành "Đã chốt: Q3 giỏ theo tài khoản (BUG-07); Q2 + bổ sung 2026-11-25 (BUG-06)" |
| C4 | Câu "**bằng tay**" còn sót sau review-defects E1, và có câu **khẳng định không có bằng chứng**: script repro tự ghi vào mọi README "Làm bằng tay theo đúng các bước trong `defects.md` cho kết quả như nhau", `defects.md` nhắc lại "Các bước dưới đây làm bằng tay cho kết quả như nhau". Script in câu này ở mọi lần chạy dù không ai làm tay (trái `bug-reporter.md:21`) | `tests/repro/saucedemo-products-cart-screen.repro.ts:83`, 17 `manual/README.md` dòng 5, `defects.md:5`. Nhãn cũ: `.claude/commands/qa-orchestrator.md:146` ("Ảnh tái hiện bằng tay"), `.claude/agents/bug-reporter.md:3` (description), `.claude/agents/qa-reviewer.md:165`, `docs/ai-agent-workflow.html:169` | 🟡 | Bỏ câu "làm bằng tay … như nhau" khỏi script và `defects.md` (hoặc làm tay thật vài bug rồi ghi rõ bug nào, mấy lần). Đổi các nhãn còn lại thành "tái hiện độc lập" |
| C5 | README lệch: bảng agent không có `bug-reporter` (dòng 57 và 83 lại nói 6 agent gồm bug-reporter); sơ đồ pipeline không có bug-reporter; "Run locally" thiếu `typecheck`, `repro`; cấu trúc thiếu `tests/repro/`, `playwright.repro.config.ts`; mục Progress SD-102 và "Bug reports (problem_user, error_user…)" chưa tick | `README.md:14-26, 41-52, 55-63, 85, 87` | 🟡 | Bổ sung khi đóng feature |
| C6 | `triage.md` N1 vẫn ghi "CI … đỏ … Sẽ xanh lại khi commit". Thực tế CI đã xanh ở `444b65d` (run 45556296951) và **mất ~7,5 phút** (05:50 → 05:57Z, 1 worker), trong khi tiêu chí §10 là "dưới 2 phút" và §12 chưa có số đo này. Code hiện tại (TC-046, biến thể 4 TC-040) chưa commit nên chưa qua CI | `triage.md:81`. `docs/tong-quan-du-an.md:93, :106`. `playwright.config.ts:40` (`workers: 1` trên CI). Tổng `duration_ms` 46 test = 477 giây | 🟡 | Sau khi commit, đợi CI xanh rồi mới đóng (Bài 8 checklist "CI xanh trước khi chốt"). Cập nhật N1, ghi thời gian CI vào §12, đưa "CI > 2 phút" vào Bài 10 (sharding / workers) trước khi Checkout làm CI dài thêm |
| C7 | Bài 8 bảng "Thử mọi biến thể" chỉ có "Đọc và **ghi**", thiếu chiều **xóa** (L11, BUG-07 biến thể 4) và thiếu bài học BUG-21 "xem console / mạng khi **chỉ mở trang**" (đã thêm vào `bug-reporter.md:37`) | `docs/learning/08-…:49-56` | 🟡 | Thêm 2 dòng; sau khi sửa A1 thêm ví dụ "lỗi 'ngầm' hóa ra thấy được: so từng trường với tài khoản chuẩn" |
| C8 | `ai-log.md` không có mục cho 2 sai sót của AI ở bước defects: (1) bỏ sót BUG-21 (test-design, bug-reporter đều chỉ xem console khi bấm, reviewer tìm ra), (2) gọi script là "tái hiện bằng tay" (review-defects E1). Nay thêm (3) A1: ghi "giao diện vẫn đúng" khi ảnh của chính mình cho thấy mất mô tả | `docs/ai-log.md:9-22` (dừng ở #12). CLAUDE.md "Quy ước tài liệu": AI có sai sót thì thêm mục | 🟡 | Thêm #13 (BUG-21 + A1, cùng bài học), #14 (nhãn "bằng tay") |

## D. Sai kỹ thuật / sai chuẩn (chủ yếu: dùng làm mẫu)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | **RTM "Theo màn hình" viết cứng 3 màn hình của SD-102.** Feature Checkout có cột `screen` khác ("Thông tin", "Tổng quan", "Hoàn tất"…) sẽ cho bảng toàn số 0 hoặc thiếu dòng, **không cảnh báo**. "Cả 3" cũng viết cứng | `scripts/build-rtm.mjs:58-59` (`ALL_SCREENS = ['Danh sách', 'Chi tiết', 'Giỏ']`, `/cả 3/i`) | 🟠 | Lấy danh sách màn hình từ dữ liệu (tách cột `screen` theo `+`, `→`, `;`), "Cả N" = mọi màn hình; hoặc đọc từ một dòng cấu hình trong `requirement.md`. Cảnh báo khi có TC mà `screensOf` rỗng |
| D2 | **Mẫu định dạng trong agent vẫn lệch file thật** (Login review-final D4, để backlog), nay nguy hiểm hơn vì RTM dựa vào các cột này: `test-design.md` mẫu `viewpoint.csv` chỉ có 5 cột (thiếu `scope`, `source`, `screen`) → thiếu `scope` thì RTM coi mọi viewpoint là "trong phạm vi" và **không báo** viewpoint chưa có TC (`inScopeNoTc` lọc `scope === 'in'`). `test-impl.md` ghi "15 cột" (thật 16, có `screen`), `TD-001`, `"smoke,regression"`, `draft`, test-data dạng `## TD-001` (thật: `TD-01`, `smoke;regression`, bảng) | `.claude/agents/test-design.md:82-84`. `.claude/agents/test-impl.md:30-33, 44-48`. `scripts/build-rtm.mjs:79-80, 96-97` | 🟠 | Sửa mẫu theo đúng `qa-runs/saucedemo-products-cart-screen/` (viewpoint 8 cột, test-cases 16 cột, test-data dạng bảng). `build-rtm.mjs` cảnh báo khi `viewpoint.csv` không có cột `scope` |
| D3 | **Lệnh chạy lặp không có trong repo**: `stability-*.json` (định dạng `stats` / `per_test`) được tạo bằng cách làm ngoài repo; `executor.md` không nhắc tới, còn cấm "tự chạy lại test" ngoài bước xác nhận flaky. Feature sau không tạo lại được file mà triage và `defects.md` dùng làm bằng chứng "0 chập chờn" | `grep stability scripts/ .claude/` = 0. `.claude/agents/executor.md:111`. `stability-20261125-1405.json` chỉ ghi `command` | 🟡 | Thêm `--repeat-each` vào `run-tests.mjs` (vd `npm run test:run -- <feature> --repeat-each=2 --triggered-by stability` ghi `stability-*.json`), ghi vào `executor.md` Phase 2 |
| D4 | `npm run repro` **không theo feature** (khác mọi lệnh khác): khi có `checkout.repro.ts`, chạy không tham số sẽ chạy lại cả repro SD-102 và **ghi đè** `manual/` của 17 bug (ngày, giá BUG-14 đổi). Các hàm dùng chung (`login`, `shot`, `reproduce`) nằm trong file của feature, feature sau phải chép lại. `baseURL` viết cứng, bỏ qua `BASE_URL` | `CLAUDE.md:22`. `playwright.repro.config.ts:5-6`. `repro.ts:14, 19-97, 69` | 🟡 | CLAUDE.md ghi `npm run repro -- <feature>` (lọc theo tên file, `repro.ts:5` đã có). Tách `tests/repro/lib.ts`. Dùng `process.env.BASE_URL ?? …` |
| D5 | Quy ước code cho feature nhiều màn hình chỉ nằm trong code: tag `@list/@detail/@cart`, `test.describe` theo màn hình với tiêu đề bắt đầu "Màn hình n" / "Chung" (mục lục evidence sắp xếp dựa vào chữ "Chung", `run-evidence.mjs:166`), `AppPage` dùng chung. `script-gen.md` và CLAUDE.md "Quy ước viết test" không nhắc | `script-gen.md:37` ("1 file cho mỗi màn hình"). Spec `:1-10` (chỉ ở chú thích đầu file) | 🟡 | Thêm vào `script-gen.md` và CLAUDE.md mục 7 |
| D6 | Tài liệu điều phối lệch vai trò mới: `executor.md` "KHÔNG viết bug report. **Orchestrator** làm sau HITL #3" (nay là bug-reporter); orchestrator bước 6 không nhắc script `tests/repro/<feature>.repro.ts` / `npm run repro`. `ai-agent-workflow.md` sơ đồ mermaid không có bug-reporter, qa-reviewer sau script-gen / executor / defects; §4 thiếu `evidence/`, `rtm.md`, `tests/repro/` (Login review-final C9 backlog) | `executor.md:110`. `qa-orchestrator.md:134-148`. `docs/ai-agent-workflow.md:72-100, 117-137` | 🟡 | Cập nhật theo pipeline thật |
| D7 | CLAUDE.md "Bắt đầu chức năng mới" còn trỏ mẫu Login và ví dụ đánh số cũ: "feature sau bắt đầu từ **BUG-05**" (Checkout phải bắt đầu từ BUG-22) | `CLAUDE.md:27, 33` | 🟡 | "Làm mẫu theo Login (1 màn hình) hoặc `saucedemo-products-cart-screen` (nhiều màn hình)"; ví dụ đánh số: "SD-102 dùng tới BUG-21, feature sau bắt đầu từ BUG-22" |
| D8 | Chú thích của `logout()` nằm nhầm trên `closeMenu()` (sau khi thêm `closeMenu` vào giữa); `logout` mất giải thích vì sao phải chờ nút Login (bài học L2). TC-046 nằm giữa TC-025 và TC-026 trong spec | `tests/pages/AppPage.ts:51-63`. Spec `:332` | 🟡 | Chuyển khối chú thích xuống trên `logout()`; xếp TC-046 sau TC-026 |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | Mẫu evidence / repro cho phép **ghi kết luận cứng** trước khi đo ("dù giao diện vẫn đúng", "làm bằng tay … như nhau"). Đây là nơi A1 lọt: câu đúng ở lần viết đầu (theo review) được script lặp lại mãi | `repro.ts:83, 352` | 🟡 | Quy tắc cho `bug-reporter.md`: câu kết luận trong README phải sinh từ giá trị đo (như cột "Kết quả thấy được"), không viết cứng |
| E2 | Test dương tính của tài khoản đặc biệt chỉ kiểm vài trường ở trang chi tiết (URL + tên), nên một trường biến mất không ai thấy | A1 | 🟡 | `test-impl.md` / ma trận: với mỗi trang, cột "hiển thị đủ mọi trường của AC" cho từng tài khoản; helper so **mọi trường** với dữ liệu chuẩn |
| E3 | Thêm bài học vào `qa-reviewer.md` mục 8 | A1 | 🟡 | **L12**: "Lỗi 'ngầm' (console / request) được kết luận 'giao diện vẫn đúng' chỉ vì tên, giá đúng (SD-102 BUG-21 mất mô tả)" → "Thấy lỗi console kiểu *component failed to render*: so **từng trường** của trang với tài khoản chuẩn, mở ảnh evidence đối chiếu" |

## ✅ chưa đủ (bài học L8)
| File review · mục | Ghi ✅ | Thực tế |
|---|---|---|
| review-defects · **A3** | BUG-21 + TC-046 "6 trang chi tiết, 6 lỗi bắt được" | TC-046 không kiểm request báo lỗi và giá dù expected có (B1); câu "giao diện vẫn đúng" sai (A1) |
| review-defects · **E1** | "gọi đúng tên là tái hiện độc lập" | Còn "bằng tay" ở `qa-orchestrator.md:146`, `bug-reporter.md:3`, `qa-reviewer.md:165`, `ai-agent-workflow.html:169`; script tự ghi câu "làm bằng tay cho kết quả như nhau" (C4) |
| review-defects · **B7** | Khung đỏ, "vd BUG-11 01 khoanh tên" | Khung đỏ có (đã mở ảnh). Phần đề xuất "thêm chú thích URL `?id=` lên ảnh" chưa làm (README có URL nên chấp nhận được) |
| review-defects · **E2** | "bản dùng chung bên repo learn-ai-automation-test cập nhật theo" | ❓ Ngoài phạm vi repo này, chưa kiểm được |
| review-executor · **B4–B6** | "chạy lặp lưu thành `stability-*.json`" | Có file, nhưng không có script / lệnh trong repo để tạo lại (D3) |

## Sẵn sàng làm mẫu cho Checkout (màn hình 4–7)?
**⚠️ Dùng được SAU KHI sửa D1, D2** (và nên làm D3–D7). Phần nội dung QA (cấu trúc tài liệu chia màn hình, ma trận tài khoản, bug report có Priority riêng, biến thể, tái hiện độc lập 2/2, RTM tự sinh, evidence chia nhóm) là mẫu tốt.
- **Copy nguyên**: cấu trúc `qa-runs/<feature>/` (16 cột test-cases, 8 cột viewpoint, `reviews/`), `defects.md` (bảng tổng hợp có Màn hình + Priority, mục theo màn hình, "Không đưa vào bug report"), `run-tests.mjs` (schema `error_details`, `annotations`, cảnh báo lỗi code test), `evidence.ts`, `run-evidence.mjs`, fixture `loginAs` / `otherSession`, `AppPage`.
- **Phải đổi / làm trước**: D1 (màn hình viết cứng trong RTM), D2 (mẫu cột trong agent), số BUG bắt đầu từ BUG-22 (D7), `repro` theo feature (D4), MSG mới vào `MSG_SHOP` hoặc nhóm mới, `bugs.ts`.
- **Riêng cho SauceDemo** (không hỏng nhưng phải nhớ): `testIdAttribute: 'data-test'`, mật khẩu mặc định, `cart-contents` trong `localStorage`, host `submit.backtrace.io`.

## Việc cần làm trước khi đóng feature (xếp theo mức độ)
1. 🟠 **A1** (+ B1, B2): sửa BUG-21 theo thực tế, **người duyệt chốt lại severity**, TC-046 kiểm mô tả (+ request `submit.backtrace.io`, giá), sửa O-36 / ma trận / TVP-045 / known-issues / triage / câu viết cứng trong repro; chạy lại `test:run`, evidence TC-046, `npm run repro -- -g BUG-21`, `rtm`.
2. 🟠 **D1, D2**: sửa trước khi bắt đầu Checkout (không chặn việc đóng SD-102 nếu ghi rõ là việc đầu tiên của Checkout).
3. 🟡 **C1–C8**: số liệu, chữ "bằng tay", README, ai-log, Bài 8, spec-review; sau khi commit chờ CI xanh rồi cập nhật N1 và §7 (✅), §12 (thời gian CI).
4. 🟡 **D3–D8, B3, B4, E1–E3**: gom một commit "chuẩn bị mẫu cho Checkout".

**Chưa kiểm được**: không chạy lại cả bộ test trong repo (theo phạm vi giao); mô tả thiếu ở A1 kiểm bằng script và 2 ảnh có sẵn, chưa chạy TC-046 đã sửa. Hành vi `allow pasting` của Chrome, phần "bản dùng chung" ở repo khác, và nội dung video không kiểm. Ảnh nhị phân chỉ quét chuỗi, không xem hết.

## Xử lý sau review (2026-11-25)
**Kiểm chứng lại:** A1 đúng: tự chạy 2/2 lần, `error_user` không có mô tả ở 6/6 trang chi tiết, `standard_user` có đủ 6/6; ảnh tái hiện cũ cũng cho thấy điều này. D1, D2 và các điểm B, C đối chiếu trong file: đúng.
**Người duyệt quyết** (2026-11-25): A1 chọn **Medium / P2** cho BUG-21; D1, D2 **sửa luôn** trước khi đóng.

| # | Xử lý |
|---|---|
| A1 | ✅ BUG-21 viết lại đúng hành vi (mất mô tả + lỗi console + request báo lỗi), **Medium / P2** ở `defects.md`, `known-issues.md`, O-36, ma trận (`error_user`: "mở đúng sản phẩm, nhưng mất mô tả"), `triage.md`, TVP-045, TC-046, `test-data.md`. TC-046 kiểm mô tả, giá, lỗi console, request tới `submit.backtrace.io` × 6 trang (18 điểm sai); thử với `standard_user`: pass. Hàm `expectDetailOf` kiểm mặc định cả mô tả, giá (TC-024, TC-032 tắt có ghi lý do: lỗi thuộc TC khác). Chạy lại, chụp lại, tái hiện lại, tạo lại RTM |
| B1 | ✅ TC-046 đếm request tới `submit.backtrace.io` (bỏ `events.backtrace.io` gửi lúc đăng nhập với mọi tài khoản) và kiểm giá |
| B2 | ✅ TC-046 chụp 6 ảnh (mỗi trang chi tiết một ảnh), link ghi "6 ảnh" |
| B3 | ✅ `thuat-ngu.md` thêm `expect.soft`, `test.fail()`, `pageerror` |
| B4 | ✅ `knowledge-base/q-and-a-archive.md` thêm 2 quy tắc (dữ liệu trùng; lỗi chỉ thấy ở console phải so với chuẩn) |
| C1 | ✅ `triage.md` 46 test case; bài 08 "17 bug"; `known-issues.md`, `spec-review.md` "BUG-05 → BUG-21" |
| C2 | ✅ `tong-quan-du-an.md` viết lại câu đếm bug (không đếm trùng BUG-18); tên feature sau thống nhất `saucedemo-checkout-screen` (CLAUDE.md theo `tong-quan`) |
| C3 | ✅ `spec-review.md` mục "Hành vi hiện tại" ghi câu trả lời Q2, Q3 |
| C4 | ✅ Bỏ câu "làm bằng tay … như nhau" trong script và `defects.md`; nhãn "bằng tay" ở `qa-orchestrator.md`, `bug-reporter.md`, `qa-reviewer.md`, sơ đồ HTML đổi thành "tái hiện độc lập" |
| C5 | ✅ README: bảng agent có `bug-reporter`, lệnh `test:stability`, `repro`, `typecheck`, cấu trúc có `tests/repro`, `run-stability`, tiến độ đánh dấu xong |
| C6 | ✅ `triage.md` N1 ghi trạng thái CI mới và việc CI ~7 phút để Bài 11 |
| C7 | ✅ Bài 08 thêm biến thể xóa của BUG-07 và bài học BUG-21 (bảng biến thể + lỗi hay gặp) |
| C8 | ✅ `ai-log` #13 (BUG-21 chấm sai do không so chuẩn; gọi nhầm "bằng tay") |
| D1 | ✅ `build-rtm.mjs` tự lấy tên màn hình từ cột `screen` (tách `+ → ; ,`, "Cả n" / "Tất cả" = mọi màn hình), cảnh báo TC thiếu `screen`. Tạo lại RTM SD-102: số liệu giống hệt bản trước |
| D2 | ✅ `test-design.md`: `viewpoint.csv` 8 cột (`scope`, `source`, `screen`) kèm giải thích. `test-impl.md`: 16 cột, `TD-01`, `MSG-01`, tag ngăn bằng `;`, `draft` → `approved` sau HITL #2, BUG id ở câu đầu `notes`; mẫu `test-data.md` dạng bảng |
| D3 | ✅ Thêm `npm run test:stability -- <feature> [N]` (`scripts/run-stability.mjs`) tạo `stability-*.json` (chỉ số liệu, không đường dẫn máy) |
| D4 | ✅ `npm run repro -- <feature>` chỉ chạy file của feature đó; phần dùng chung tách ra `tests/repro/repro-kit.ts`; `baseURL` lấy từ config (`BASE_URL`) |
| D5 | ✅ `CLAUDE.md` mục 7 ghi cách đặt `describe` ("Màn hình n" / "Chung"), tag màn hình, cách ghi cột `screen` |
| D6 | ✅ `executor.md`: bug report do `bug-reporter` viết; `qa-orchestrator.md` bước 6 nêu script tái hiện; sơ đồ `ai-agent-workflow.md` có khối `bug-reporter` |
| D7 | ✅ `CLAUDE.md`: feature sau bắt đầu từ **BUG-22** |
| D8 | ✅ `AppPage.ts`: chú thích đặt đúng trên `logout()` |
| E1 | ✅ `bug-reporter.md` (và bản dùng chung): script tái hiện không ghi kết luận cứng, câu kết luận dựa trên giá trị đo; checklist thêm "so từng trường với chuẩn" |
| E2 | ✅ `test-impl.md`: test dương tính của tài khoản đặc biệt kiểm mọi trường AC liệt kê; `expectDetailOf` kiểm mặc định tên, mô tả, giá |
| E3 | ✅ `qa-reviewer.md` thêm L12 |
| Partial (L8) | ✅ review-defects A3, E1: xem A1, C4 ở trên. review-defects E2: bản dùng chung bên repo learn-ai-automation-test đã cập nhật (commit cùng đợt này). review-executor B4–B6: có lệnh `test:stability` để tạo lại |
