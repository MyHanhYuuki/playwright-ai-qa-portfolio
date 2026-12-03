# Review: đợt A + B1 sau review QC lead, hướng dẫn automation

Biên bản review đợt A (số liệu, rủi ro, exit criteria, CI, cờ `--official`), đợt B1 (severity / priority) và `docs/huong-dan-automation.md`.

- **Ngày**: 2026-12-04 · **Reviewer**: qa-reviewer · **Nhánh**: `fix/review-tong-the-dot-a` (chưa commit)
- **Phạm vi**: 30 file sửa (`git diff`) + `docs/huong-dan-automation.md`
- **Kết luận**: **Cần sửa** · 0 Critical · 2 Major · 8 Minor · 2 điểm nghi ngờ
- **Nguồn**: 5 `defects.md`, 5 `q-and-a.md`, GitHub API (SHA của action), mermaid 11 · không chạy test

## Phạm vi và cách kiểm
- **Code**: đọc diff `scripts/run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs`, `playwright.config.ts`, `.github/workflows/playwright.yml`, `tests/data/users.ts`; đi từng nhánh của cờ (`--official`, `QA_OFFICIAL_RUN`, `--index-only`, `-g` / `--grep` / `--grep=`).
- **Máy kiểm**: `npm run typecheck` (0 lỗi), `npx eslint .` (0 error, 15 warning `no-nth-methods` đã biết), `npx playwright test --list` (233 test, 7 file), `npm run check:docs` (0 ERROR, 1 WARN có sẵn: SD-103 TC-035 "semi-auto", không thuộc diff).
- **SHA action**: `gh api repos/actions/<repo>/commits/<tag> --jq .sha` cho 4 action.
- **Tự đếm lại B1**: script đọc mọi dòng `| [BUG-xx]` của 5 `defects.md`, đếm severity / priority theo feature, tách 7 biến thể; so từng dòng tổng hợp với ô Severity / Priority của mục `### BUG-xx` (62 mục bằng script, 2 mục SD-101 đọc tay).
- **Hướng dẫn**: kiểm hơn 40 tên class / method / fixture / export / lệnh trong `tests/`, `playwright.config.ts`, `eslint.config.mjs`, workflow; parse 5 khối Mermaid bằng `mermaid@11` + `jsdom` trong thư mục nháp ngoài repo (có đối chứng: một khối hỏng cố ý bị từ chối); đếm từ phần mở đầu; tìm từ cấm, câu về đối tượng đọc, thông tin cá nhân.

## Kiểm chứng (✅ đã tự kiểm)
- ✅ **Cờ `--official`**:
  - Cả 3 script gỡ `--official` trước khi chuyển tham số cho Playwright (`run-evidence` gỡ cả `--index-only`, `--include-*`).
  - `--index-only` vẫn chạy khi thiếu cờ; `run-tests` gọi `run-evidence --index-only` nên không bị chặn.
  - `QA_OFFICIAL_RUN=1` tương đương cờ.
  - `run-stability` gỡ cờ trước khi đọc `N`, nên `-- <feature> --official 5` và `-- <feature> 5 --cpu 4 --official` đều đúng.
- ✅ **`--grep=`**: `isGrep` nhận cả 3 dạng; nhãn `scope` lấy đúng giá trị sau `=`; `explicitGrep` của `run-evidence` / `run-stability` cũng nhận `--grep=`.
- ✅ **`loadEnvFile`**: không có `.env` thì bỏ qua; biến đã đặt trong shell không bị ghi đè (hành vi của Node); typecheck qua. `SAUCE_PASSWORD ||` xử lý secret rỗng trên CI.
- ✅ **CI**: reporter trên CI là mảng `github` + `list` + `html` (`open: 'never'`). `permissions: contents: read` đủ cho checkout; `upload-artifact` và `cache` dùng token runtime riêng, annotation của reporter `github` là lệnh workflow, không cần token. Node ghim 24 ở cả 3 job.
- ✅ **SHA khớp tag**: checkout v7 `3d3c42e…`, setup-node v7 `8fccf15…`, cache v6 `55cc834…`, upload-artifact v7 `cf430e0…`.
- ✅ **B1, số liệu**: 64 report = 2 Critical · 21 High · 21 Medium · 20 Low; 23 P1 · 23 P2 · 18 P3.
  - Theo feature khớp bảng §4 của `test-summary-report.md` và dòng mở đầu của 5 `defects.md`.
  - 57 bug riêng: 2 / 17 / 20 / 18; 19 / 22 / 16. 7 biến thể: 4 High, 1 Medium, 2 Low; 4 P1, 1 P2, 2 P3.
  - 13/64 khác cặp mặc định; 10 report đổi (BUG-18, 24, 25, 35, 40, 46, 52, 53, 55, 57), trước đó 3/64 (BUG-06, 09, 12), tức 61/64 trùng cặp như ai-log #24 ghi.
  - Mọi dòng tổng hợp khớp ô Severity / Priority của mục bug.
  - README, `test-summary-report.md`, `tong-quan-du-an.md` §10 / §12, `ke-hoach-kiem-thu.md` §5.1 / §7, `ai-log.md` #24, `audit-test-fail-l18.md` mục 10, `known-issues.md` SD-103 thống nhất; RTM không chứa severity nên không cần sinh lại. 7/34 AC đạt (5 + 0 + 0 + 1 + 1).
- ✅ **README "My role"**: 64 câu Answered (11 + 11 + 14 + 14 + 14) khớp các phiếu Q&A.
- ✅ **Hướng dẫn**:
  - 5/5 khối Mermaid parse được (classDiagram, 2 sequence, 2 flowchart).
  - Tên kiểm đều có thật: 8 Page Object và method, dấu hiệu chờ sau đổi trang, 7 fixture web + `login` / `User` / `isLoginScreen`, `api` (auto) / `rbMaxDeletes`, 7 export `rb-run`, 9 method `RbApi`, export của `layout` / `pdf` / `evidence` / `known-bug` / `messages` / `products` / `checkout` / `restful-booker`, `hardGate`, luật ESLint, cấu hình 3 project, điều kiện job CI.
  - Mẫu code dùng đúng chữ ký (`addButton(p)`, `line(p)`, `shot(name, opts)`, `CORRECT`, `gateThenFail(reason)`).
  - Link và anchor mở được; phần mở đầu 79 từ, không emoji, không `>`; không có từ cấm (kiểm số 10) hay câu về đối tượng đọc.
- ✅ **Riêng tư**: diff và file mới không có đường dẫn máy, email (ngoài noreply), tài khoản khác MyHanhYuuki.

## 🟠 Nên sửa trước khi commit
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| M1 | Quy tắc mới "chấm severity như hệ thống thật, web demo không hạ severity" mâu thuẫn với dữ liệu đã duyệt | `docs/ke-hoach-kiem-thu.md:107`, `docs/test-summary-report.md:57`, ai-log #24 (bài học). Nhưng BUG-02 giữ High trong khi 3 bug report tự ghi "với hệ thống thật là Critical" (`saucedemo-login-screen/defects.md:55`, `saucedemo-checkout-screen/defects.md:111`, `saucedemo-products-cart-screen/defects.md:220`); BUG-40 Medium, ghi "High nếu là hệ thống thật" (`restful-booker-auth-api/defects.md:71`). Số tiêu đề README dựa trên quy tắc này | 🟠 | Chủ dự án chọn 1: (a) áp quy tắc, nâng BUG-02 (3 report) lên Critical và BUG-40 lên High, cập nhật mọi bảng số; (b) giữ số, sửa câu quy tắc thành "áp dụng từ 2026-12-03; severity đã duyệt ở HITL #3 giữ nguyên trừ BUG-29" và ghi BUG-02, BUG-40 vào backlog để xem lại |
| M2 | Bước bug-reporter của orchestrator thiếu `--official`: lệnh sẽ bị script từ chối (exit 2) | `.claude/commands/qa-orchestrator.md:167`: `npm run test:evidence -- <feature> -g "TC-xxx"` | 🟠 | Thêm `--official`; cập nhật `docs/ai-agent-workflow.md` / `.html` cùng commit nếu có nhắc |

## 🟡 Sửa sau được
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| m1 | Câu "All are Open. 3 observations…" dính vào ý con BUG-46 / BUG-40 | `docs/test-summary-report.md:61` | 🟡 | Tách thành đoạn riêng sau danh sách |
| m2 | Backlog còn ghi việc vừa làm xong | `docs/audit-test-fail-l18.md:136` "Ghim phiên bản GitHub Actions theo SHA" | 🟡 | Ghi "đã xong 2026-12-03", chỉ để lại hook lint |
| m3 | Còn chỗ hướng dẫn lệnh thiếu `--official` | `docs/ai-agent-workflow.html:167` (desc executor); `docs/learning/05-chay-test-va-phan-loai.md:27, 66`; dòng Usage của `scripts/run-tests.mjs:2, 15`, `run-evidence.mjs:2, 19`, `run-stability.mjs:2, 18`; chú thích `tests/api/api-evidence.ts:12`, `playwright.config.ts:62` | 🟡 | Thêm `--official` (bài 05: một dòng ghi chú "từ 2026-12-03 bắt buộc `--official`") |
| m4 | Tiêu chí priority không có yếu tố "đường đi thường gặp" nhưng lý do của nhiều bug dựa vào nó, nên đọc bảng thì thấy trái | `docs/ke-hoach-kiem-thu.md` §5.1 (P1: "sai đơn hàng", "mất dữ liệu"; P2: "dữ liệu sai"). BUG-24 "đặt được đơn không có sản phẩm" P2, BUG-26 "đơn không có tên, zip" P2 ("chỉ gặp khi gõ URL tay"), BUG-54 P3 ("xóa nhầm không phục hồi được"), BUG-06 P3 ("số giỏ sai") | 🟡 | Thêm 1 dòng vào "Cách dùng": chỉ gặp khi sửa URL / dữ liệu trình duyệt bằng tay thì hạ 1 bậc, ghi lý do |
| m5 | Điểm A của SD-102 trái thang chấm | `docs/ke-hoach-kiem-thu.md:60`: A = 2, nhưng thang ghi A = 3 cho kiểm soát truy cập / mất dữ liệu, và cột "Rủi ro chính" của chính SD-102 có giỏ lộ sang tài khoản khác, giỏ mất | 🟡 | A = 3 (mức 9, áp độ sâu mức 9), hoặc ghi lý do vì sao không tính phần giỏ là A = 3 |
| m6 | Lệnh ghi trong kết quả stability không chạy lại được | `scripts/run-stability.mjs:75`: `command` không có `--official` | 🟡 | Thêm `--official` vào chuỗi `command` |
| m7 | Cấu hình repro không nạp `.env` | `playwright.repro.config.ts` không gọi `process.loadEnvFile()`; `npm run repro` bỏ qua giá trị trong `.env` | 🟡 | Thêm cùng khối `try / catch`, hoặc ghi rõ trong hướng dẫn §1 "Biến môi trường" |
| m8 | `catch` nuốt mọi lỗi của `loadEnvFile`, không chỉ "không có file" | `playwright.config.ts:15-18` | 🟡 | `catch (e) { if (e.code !== 'ENOENT') throw e; }` |

## ❓ Cần quyết định
| # | Điểm nghi ngờ | Cách kiểm |
|---|---|---|
| Q1 | BUG-57 (giá âm được lưu) Severity Low nhưng Priority P1 "sai tiền"; với quy tắc "chấm như hệ thống thật", lỗi tiền ở mức Low khó giải thích (BUG-43 cắt lẻ tiền là High) | Chủ dự án xem cùng M1 |
| Q2 | README "61 of 64 … took the agent's proposal": RB-101 Q5 chốt "theo đính chính của qa-reviewer", được tính là đề xuất của agent. Chưa đếm lại từng câu của 5 phiếu | Đếm cột trả lời từng phiếu; nếu không tính Q5 thì ghi 60 of 64 |

## Xử lý sau review
| # | Xử lý | Trạng thái |
|---|---|---|
| M1 | Viết lại quy tắc severity cho khớp dữ liệu đã duyệt: giữ mức HITL #3, chỉ BUG-29 nâng lên Critical; BUG-02 / BUG-40 ("với hệ thống thật cao hơn") đưa vào backlog mục 11 chờ chủ dự án (`ke-hoach-kiem-thu.md` §5.1, `test-summary-report.md`) | ✅ |
| M2 | Thêm `--official` cho lệnh `test:evidence -g` ở bước bug-reporter (`qa-orchestrator.md`); đồng bộ `ai-agent-workflow.html` | ✅ |
| m1 | Tách câu "All are Open…" thành đoạn riêng | ✅ |
| m2 | Backlog mục 5: ghim SHA ghi "đã làm 2026-12-03" | ✅ |
| m3 | `--official` ở `ai-agent-workflow.html`, bài 05, `thuat-ngu.md`, `tong-quan-du-an.md`, dòng Usage của 3 script | ✅ |
| m4 | Thêm "yếu tố điều chỉnh" dưới bảng P1/P2/P3: thao tác bất thường (mở thẳng URL, sửa tay) hạ 1 bậc; nêu lý do BUG-24 / BUG-26 giữ P2 | ✅ |
| m5 | SD-102: A = 3 (kiểm soát truy cập, giỏ lọt sang người khác) → điểm 9 | ✅ |
| m6 | `run-stability.mjs`: lệnh ghi vào kết quả có `--official` | ✅ |
| m7 | `playwright.repro.config.ts` nạp `.env` cùng cách | ✅ |
| m8 | `catch` chỉ bỏ qua `ENOENT`, lỗi khác ném ra | ✅ |
| Q1 | BUG-57 Low / P1: đúng tiêu chí (sai tiền → P1, severity giữ mức HITL #3); xem cùng backlog mục 11 nếu chủ dự án muốn nâng severity | ✅ Giữ |
| Q2 | "61 of 64" giữ, đã ghi trong README cách đếm (câu theo đính chính của qa-reviewer tính là chấp nhận đề xuất) | ✅ Giữ |

## Orchestrator tự kiểm
- 2026-12-04: không còn Critical / Major sau khi sửa M1, M2; không cần lượt 2. `npm run typecheck` sạch, `npx eslint .` 0 error, `--list` 233 test, `check:docs` 0 ERROR (1 WARN có sẵn SD-103 TC-035); 3 script từ chối chạy khi thiếu `--official` (đã thử).
