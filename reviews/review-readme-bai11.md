# Review: README + test summary report, Bài 11 (cấp repo)

Biên bản review cấp repo cho README và báo cáo tổng kết kiểm thử, Bài 11.

- **Ngày**: 2026-11-29 · **Reviewer**: qa-reviewer · **Nhánh**: `feat/bai11-hoan-thien`
- **Phạm vi**: `README.md`, `docs/test-summary-report.md`
- **Kết luận**: **Cần sửa** · 0 Critical · 5 Major · 14 Minor · 2 điểm nghi ngờ
- **Nguồn**: `rtm.md`, `defects.md`, `test-cases.csv`, run JSON của 5 feature; workflow CI · không gửi request

## Phạm vi và cách kiểm
- **Lưu ý**: trong lúc review, workflow, `CLAUDE.md` và `docs/tong-quan-du-an.md` được sửa song song (thêm bước Lint, PR chỉ chạy smoke, tiêu chí kết thúc mới). Báo cáo đã đối chiếu bản **mới nhất** lúc nộp; README và report chưa đổi theo
- **Phạm vi**: `README.md` (viết lại, `git diff`) và `docs/test-summary-report.md` (file mới). Hai góc nhìn: (1) QA lead đọc lướt; (2) độ chính xác của số liệu, link, sơ đồ, cấu trúc thư mục, CI.
- **Vị trí file review**: `CLAUDE.md` chỉ quy định review theo feature (`qa-runs/<feature>/reviews/`), chưa có chỗ cho review cấp repo, nên ghi ở `reviews/` (gốc repo). Đề xuất E3.
- **Nguồn đối chiếu**: 5 × `qa-runs/<feature>/rtm.md`, `defects.md`, `test-cases.csv`, `run-results/*.json` (lần chạy chính thức RTM dùng), `known-issues.md` (SD-101, SD-102), `evidence/bugs/*/manual/README.md`; `docs/tong-quan-du-an.md` §10 (tiêu chí kết thúc) và §12; `docs/ai-log.md`; `docs/learning/10-test-api.md`; `.github/workflows/playwright.yml` (bản đang sửa trên nhánh); `playwright.config.ts`; `package.json` / `package-lock.json`; `scripts/run-tests.mjs`; `CLAUDE.md`.
- **Cách kiểm** (không gửi request tới máy chủ đang test, không chạy test):
  - `npm run check:docs -- restful-booker-booking-api`: 0 ERROR, 0 WARN. Script chỉ quét thư mục feature, **không** quét README / `docs/`, nên phần link, CRLF, riêng tư của 2 file này mình tự kiểm bằng script nháp (ngoài repo).
  - Script nháp đếm lại từ JSON lần chạy + CSV + bảng tóm tắt `defects.md`; script nháp dò mọi link tương đối và anchor; parse 2 khối Mermaid bằng thư viện `mermaid` 11.16 (kèm 1 khối sai cố ý làm đối chứng: báo lỗi đúng).
  - `git diff` workflow để so phần CI.

## Kiểm chứng số liệu và link (✅ đã tự kiểm)
| # | Mục | Giá trị trong README / report | Nguồn tự đếm lại | Kết quả |
|---|---|---|---|---|
| 1 | TC từng feature | 33 / 46 / 53 / 30 / 69 = 231 | dòng `TC-` trong `test-cases.csv` = số test trong JSON = dòng "Test case" của `rtm.md` | ✅ |
| 2 | Passed / Known bug | 31/2, 29/17, 31/22, 17/13, 34/35 = 142 / 89 | `rtm.md` (Passed / Failed) và JSON `expected_status: failed` | ✅ |
| 3 | Unexpected fail / flaky ở lần chạy chính thức | 0 / 0 | JSON: mọi test `outcome: expected`, `summary.flaky: 0` | ✅ (xem B2 về ý nghĩa) |
| 4 | Severity từng feature, tổng 1 / 22 / 21 / 20 = 64 | | bảng tóm tắt `defects.md`: Login H1 L1; SD-102 C1 H7 M5 L4; SD-103 H8 M7 L6; RB-101 M2 L2; RB-102 H6 M7 L7 | ✅ |
| 5 | 57 bug riêng + 7 biến thể | | BUG-01 → BUG-60 trừ BUG-03, BUG-04, BUG-17 (quan sát, `known-issues.md`) = 57; biến thể: SD-102 có BUG-02 (1), SD-103 có BUG-02, 05, 07, 11, 16, 19 (6) | ✅ |
| 6 | AC có TC / AC đạt | 34/34, 7/34 (5+0+0+1+1) | `rtm.md` 5 feature | ✅ |
| 7 | Viewpoint trong phạm vi | 20 / 36 / 47 / 31 / 56 = 190 | `rtm.md` | ✅ |
| 8 | Thời gian chạy | 27,3 / 83,8 / 125,6 / 71,4 / 390,6 s | `total_duration_ms` của JSON | ✅ |
| 9 | Lần chạy chính thức (report §1) | 5 run id | trùng dòng "Nguồn" của từng `rtm.md`; là file `run-*.json` mới nhất của mỗi feature | ✅ |
| 10 | 31 file review | | `qa-runs/*/reviews/`: 6 + 6 + 6 + 5 + 8 | ✅ |
| 11 | 21 mục ai-log | | bảng "Tổng hợp" `docs/ai-log.md` #1 → #21 | ✅ |
| 12 | 8 kiểm tra `check:docs`, 8 Page Object, Playwright 1.65(.1), TypeScript 5.9 | | output `check:docs`; `tests/pages/` 8 file; `package-lock.json` 1.65.1; `typescript` 5.9.3 | ✅ |
| 13 | Chạy lặp 66/66, 92/92, 106/106 | | `tong-quan-du-an.md` §12 | ✅ |
| 14 | RB-102: 962 request + 15 teardown, ước lượng ~864 | | §12 dòng "API: kết quả chạy chính thức"; ai-log #20 | ✅ (cách diễn đạt: D1) |
| 15 | CI 16 phút 9 giây (PR #1, 1 worker); tiêu chí kết thúc "dưới 2 phút" | | §12 "Thời gian CI sau Bài 9"; §10 tiêu chí kết thúc (bản cũ) | ✅ số đo; tiêu chí đã đổi (C5) |
| 16 | 120 giỏ / 63 tổ hợp | | §12 "Thanh toán: code test" | ✅ |
| 17 | Tái hiện độc lập: SD-102, SD-103, RB-102 2/2; RB-101 1/1; Login bằng tay | | §12 + `evidence/bugs/*/manual/README.md` (BUG-37 "Số lần lặp: 1"; BUG-01 "tái hiện bằng tay") | ✅ |
| 18 | P1 trong report §8: BUG-14, 29, 02, 07, 42, 43, 44, 45, 46, 51 | | cột Priority `defects.md`: đều P1 | ✅ |
| 19 | Link | 63 link tương đối + 5 anchor (`#bug-14`, `#bug-29`, `#bug-02`, `#bug-51`, `#bug-37`, `#results-at-a-glance`) | script nháp: mọi file / anchor tồn tại | ✅ |
| 20 | Mermaid | 2 khối README | parse OK (`flowchart-v2`), khối đối chứng sai báo lỗi | ✅ |
| 21 | Cấu trúc thư mục | cây "Project structure" | `ls` thật: `.claude/agents` 7 file, `tests/{api,data,fixtures,pages,repro,specs,utils}` + `seed.spec.ts`, `tests/utils/{evidence,layout,pdf}.ts`, `scripts/` 5 script + `lib/csv.mjs`, `knowledge-base/`, 2 file config | ✅ |
| 22 | Môi trường (report §2) | Desktop Chrome, CI web 1 worker 2 retries, API 1 worker `retries: 0` | `playwright.config.ts` dòng 28, 30, 65, 71, 73 | ✅ |
| 23 | Riêng tư, từ cấm, CRLF | | không có đường dẫn máy, e-mail, tài khoản khác `MyHanhYuuki`; không có từ cấm của dự án; 0 ký tự CR ở cả 2 file | ✅ |
| 24 | The Internet | | README dòng 147 và report §1 đều ghi planned / chưa làm | ✅ (câu chữ: B7) |

## A. Phát hiện mới
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | README mô tả CI **trái với workflow mới** ở 2 job: (a) `api-smoke` giờ chạy với Restful Booker **local (Docker)** và **chặn** (đã bỏ `continue-on-error`), README ghi "non-blocking"; (b) job web `test` trên PR giờ chỉ chạy **type check + ESLint + `@smoke`**, bộ đầy đủ chỉ chạy khi push vào `main` / chạy tay, README ghi "every push / PR to main". Workflow đổi **trong lúc review** (lần đọc đầu chưa có bước Lint / smoke), nên bên sửa cần đối chiếu lại bản cuối | README dòng 48 "`test` (web, every push / PR to main, type check first), `api-smoke` (PRs, non-blocking)"; `git diff .github/workflows/playwright.yml`: bỏ `continue-on-error: true`, thêm `docker run … $RB_IMAGE`, `RB_BASE_URL: http://localhost:3001`; bước `Lint` (`npm run lint`), `Run Playwright tests (PR, smoke only)` `if: github.event_name == 'pull_request'` | 🟠 | Dòng CI: "`test`: type check + ESLint, then web `@smoke` on PRs (fast feedback) and the full web suite on push to `main` · `api-smoke` (PRs, **blocking**, against a local Restful Booker container: 0 requests to the shared server) · `api-full` (weekly on the public server; manual run can target `public` or `local`)". Thêm `npm run lint` vào "Run locally" và ESLint vào dòng "Test framework" / "Tooling". Chỉ ghi "blocking" và mốc thời gian PR sau khi có ít nhất 1 lần CI xanh (❓1) |

## B. Thiếu sót (góc nhìn QA lead)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | **Không thấy vai trò của người làm QA.** Câu mở đầu nói bộ test "produced by a pipeline of Claude Code AI agents"; dễ bị hiểu là "AI làm hết". Phần người làm (trả lời câu hỏi yêu cầu, duyệt TC, chốt severity, bắt lỗi của AI) chỉ hiện gián tiếp qua chữ "HITL" | README dòng 7–9; report chỉ có "prepared by MyHanhYuuki (QC)" | 🟠 | Viết lại câu mở và thêm 3 dòng "My role" ngay dưới số liệu, vd: "I designed the QA process and acted as QA lead at every gate: answered the agents' requirement questions, approved test cases and bug severities, and caught AI mistakes (21 logged in the [AI log](../docs/ai-log.md)). The agents did the typing; every decision that changes what is tested or reported is mine." Câu mở: "Web and API test automation (Playwright + TypeScript) built with AI agents **under a human QA lead**: …" |
| B2 | **"0 flaky tests" ở dòng tiêu đề là nói quá.** Project `api` chạy `retries: 0`, nên Playwright **không bao giờ** đánh dấu flaky cho test API: số 0 ở đây là "chưa đo", không phải "đã đo, không có". Phía web chỉ có 2 lần chạy lặp mỗi suite. Dòng 27 "0 in every run" cũng rộng hơn thực tế (chỉ là lần chạy chính thức mới nhất) | README dòng 10, 27, 40; `playwright.config.ts` dòng 71 (`retries: 0`); §12: chạy lặp chỉ có cho SauceDemo; RB-102 chỉ có 1 file run | 🟠 | Dòng 10: bỏ "0 flaky tests" hoặc đổi thành "0 unexpected failures in the latest official runs". Dòng 27: "…**0** in the latest official run of each feature." Dòng 40: "Stability: SauceDemo suites re-run twice (66/66, 92/92, 106/106), no flaky test; API suites run once by design (shared public server, `retries: 0`)." |
| B3 | **README thể hiện công cụ nhiều hơn tư duy QA.** Highlights có 7 dòng thì 5 dòng về hạ tầng / tooling; không có chữ "risk", "oracle"; "traceability" chỉ có trong câu liệt kê quy trình. Đây là 3 điều QA lead tìm đầu tiên, và repo **đã có** bằng chứng (RTM 2 chiều, P1 theo rủi ro, oracle phải fail được) | `grep -i "risk\|oracle\|traceab"` README: chỉ 1 lần "traceability" (dòng 8); report §7, §8 có nhưng README không dẫn | 🟠 | Thêm 1–2 dòng vào đầu bảng Highlights, vd: "**Two-way traceability** · every acceptance criterion → test condition → test case → run → bug, generated from the files, not typed by hand · [an RTM](../qa-runs/restful-booker-booking-api/rtm.md)" và "**Oracles that can fail** · expected results come from the requirement / approved Q&A, never from current behaviour; each assertion is checked against a 'before' state so it cannot pass by accident · [lesson 10 §4](../docs/learning/10-test-api.md) · [ai-log #14](../docs/ai-log.md)". Có thể gộp 2 dòng tooling (Machine checks, Evidence) để giữ bảng ≤ 7 dòng |
| B4 | **Bằng chứng mạnh nhất (một bug report tốt) không có link từ README.** Nên có link tới **một** bug report tiêu biểu; README chỉ dẫn tới `defects.md` cả feature, còn "Notable defects" nằm ở report §4 | README dòng 29–36; report dòng 46–51 | 🟡 | Thêm mục ngắn "Notable bugs found" (3 dòng) sau "Results at a glance", chép từ report §4 với link anchor: BUG-29 (tiền gấp đôi), BUG-02 (cookie tự tạo đặt được hàng), BUG-51 (`bookingid` trong body làm mất booking) |
| B5 | **Dòng số liệu tiêu đề đặt 64 "bug reports" trước 57 bug thật.** QA lead quan tâm số bug riêng và mức nặng; con số 64 (gồm 7 biến thể gộp ticket gốc) dễ bị đọc là thổi phồng | README dòng 10 | 🟡 | "**5 features · 231 test cases · 57 distinct bugs found (1 Critical, 22 High) · 34/34 acceptance criteria traced to tests.**" Giữ chi tiết 64 / 7 biến thể ở ghi chú dưới bảng (dòng 38 đã có) |
| B6 | Cột **"AC met"** và **"Viewpoints in scope"** không được giải thích trong README. 0/7 không giải thích trông như bộ test hỏng; "viewpoint" là từ quen ở QA Nhật / Việt, ít quen với người đọc dùng chữ ISTQB | README dòng 26–29 (chú thích chỉ định nghĩa Passed, Known bug) | 🟡 | Thêm vào chú thích: "**AC met** = every linked test case passed (low on purpose: the demo apps ship with bugs). **Test conditions** (we call them viewpoints) = what to test, derived from each AC; every in-scope one has a test case." Có thể đổi tiêu đề cột thành "Test conditions" |
| B7 | Chữ tiếng Việt "(dự kiến)" trong README tiếng Anh | README dòng 147; `CLAUDE.md` "README tiếng Anh" | 🟡 | "⏳ Planned, not started" |
| B8 | Bảng Highlights **dày, khó lướt**: ô "Why it matters" tới 50–60 từ, nhiều mã nội bộ ("lesson L18", "hard gate", "run ledger", "§") | README dòng 17–23 (dòng 19 dài nhất) | 🟡 | Mỗi ô "Why it matters" ≤ 25 từ, 1 ý; chi tiết để link lo. Vd dòng 19: "`test.fail()` can hide *new* breakage inside a known-bug test. Each one first hard-checks the still-correct part, then expects the bug. A runner warning flags script errors." Đổi "lesson L18" thành "lesson 10" (L18 là mã nội bộ) |
| B9 | Highlight dòng 19 ghi "older web tests **are audited** in lesson 11" như đã xong, trong khi roadmap dòng 166–167 ghi việc này chưa làm | README dòng 19 vs 166–167 | 🟡 | "(older web tests: audit planned in lesson 11)" |

## C. Không nhất quán giữa các file (phần CI đang đổi trên nhánh)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | README chưa phản ánh việc **chạy Restful Booker local**: bảng biến môi trường chỉ có máy chủ công khai; mục "Run locally" chỉ nói "public shared server: run only when needed". Đây vừa là điểm cộng an toàn (0 request lên máy chủ chung) vừa giúp người đọc tự chạy API mà không tải máy chủ chung | README dòng 120, 137; workflow `env.RB_IMAGE`, `RB_LOCAL_URL` | 🟠 | Thêm 2 dòng vào "Run locally": `docker run -d -p 3001:3001 -e PORT=3001 mwinteringham/restfulbooker` (ghi rõ CI pin theo digest) rồi `RB_BASE_URL=http://localhost:3001 npm run test:api`. Bảng biến: cột Default của `RB_BASE_URL` thêm "(CI PR smoke: `http://localhost:3001`)". Highlight "Safe on a shared public API" thêm: "PR smoke runs against a local Docker copy: 0 requests to the shared server" |
| C2 | Roadmap ghi "Restful Booker running locally in Docker for CI" và "fast PR smoke job + ESLint in CI" là việc đang làm, trong khi workflow trên nhánh đã có cả hai; sơ đồ Architecture nút CI không có container | README dòng 166–167, 96 | 🟡 | Khi có CI xanh: tách roadmap thành `[x] PR smoke (web + local API in Docker) + ESLint in CI` và `[ ]` phần còn lại (soát `test.fail()` L18). Sơ đồ: `CI["GitHub Actions: web / api-smoke / api-full"] --> RBL["Restful Booker in Docker (PR smoke)"]` (tùy chọn) |
| C3 | Report §2 chỉ nói API chạy trên máy chủ công khai (đúng cho lần chạy chính thức) nhưng chưa nói CI PR dùng container; §6 dòng "CI time" ghi cách xử lý là "local Restful Booker in Docker" (Docker không làm job **web** nhanh hơn, nó giải quyết rủi ro máy chủ chung); §8 liệt kê "fast PR smoke, ESLint, local API in Docker" là việc còn phải làm | report dòng 20, 64, 76 | 🟡 | §2 thêm: "PR: web `@smoke` + ESLint; API `@smoke` against a local Restful Booker container (pinned image), blocking." §6 "CI time": xử lý = "PR runs smoke only; full web suite on `main`"; bổ sung vào dòng "Shared public API": "PR smoke uses a local container". §8: bỏ các việc đã xong khỏi danh sách còn lại |
| C4 | Comment trong workflow "API (Restful Booker, public shared server)" và "Credentials: GitHub Secrets…" chưa nói tới nhánh local (ngoài phạm vi 2 file được review). `CLAUDE.md` lúc đầu ghi "PR … không chặn", **đã được sửa trong lúc review** (nay ghi "có chặn", PR lint + `@smoke`): ✅ khớp workflow | `playwright.yml` dòng 92 và comment ngay dưới; `CLAUDE.md` mục Lệnh, câu cuối (bản mới) | 🟡 | Sửa comment workflow: "API (Restful Booker): public shared server for `api-full`, local Docker container for PR smoke / `rb_target: local`" |
| C5 | **Tiêu chí kết thúc đã đổi** trong `tong-quan-du-an.md` §10 (sửa trong lúc review): "PR chỉ chạy smoke … dưới 3 phút; bộ web đầy đủ khi gộp vào `main` (giới hạn 30 phút); trước Bài 11 là dưới 2 phút". Report §6 vẫn so với "under 2 minutes" và kết luận "Exit criteria: not all met: CI time above target" | report dòng 64–65; `tong-quan-du-an.md` §10 (bản mới). Ghi nhận: §12 bản mới đã khớp RTM (Login `run-20261125-192636` 27,3 s; SD-102 `run-20261126-163230` 83,8 s) ✅ | 🟡 | §6 "CI time": "Before lesson 11: web job 16 min 9 s on every PR (old criterion: under 2 min). Lesson 11 criterion: PR smoke under 3 min, full suite on `main` (limit 30 min)" + số đo PR thật khi có. Dòng "Exit criteria" cập nhật theo kết quả đo đó, không ghi "met" khi chưa có lần CI xanh |

## D. Sai kỹ thuật / sai diễn đạt số liệu
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | "request estimates were **17 % low**" sai chiều phần trăm: lần chạy thật **nhiều hơn** ước lượng 17 % (1015 so với ~864), tức ước lượng thấp hơn ~15 %. Đặt cạnh dòng §6 (962 + 15 so với ~864) dễ gây nhầm vì 977 / 864 chỉ là +13 % | report dòng 72, 62; ai-log #20 "1015 request (+17 %…)", "đo lại lần chính thức: 977" | 🟡 | §7: "the first real run used 17 % more requests than estimated (1015 vs ~864), outside the ±15 % margin (ai-log #20)". §6: "…962 + 15 teardown = 977 (first estimate ~864; fixed after the trial run, ai-log #20)" |
| D2 | Cột "Run time" report §3 trộn số worker khác nhau (SauceDemo chạy local nhiều worker, vd checkout 9 worker; API 1 worker), người đọc có thể so sai | report dòng 23–30; §12 "126 giây (9 worker)" | 🟡 | Thêm câu dưới bảng: "Run time = local official run; SauceDemo in parallel workers, API in 1 worker by design. On CI (1 worker) the web suite takes ~15 min." |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | `check:docs` không quét README và `docs/`, nên link / CRLF / riêng tư của 2 file chính không được máy kiểm | output `check:docs` chỉ có mục feature | 🟡 | Thêm chế độ `npm run check:docs -- --repo` (hoặc mặc định) quét `README.md`, `docs/*.md`: link + anchor, CRLF, riêng tư, từ cấm của dự án |
| E2 | `docs/test-summary-report.md` viết tiếng Anh, trong khi `CLAUDE.md` quy định "Tài liệu tiếng Việt. README tiếng Anh." | `CLAUDE.md` mục Quy ước tài liệu | ❓ | Hợp lý để tiếng Anh (đọc cùng README), nhưng cần người dùng xác nhận và ghi ngoại lệ vào `CLAUDE.md`: "README và `docs/test-summary-report.md` tiếng Anh" |
| E3 | Chưa có quy ước chỗ để review cấp repo (README, report, tài liệu chung) | `CLAUDE.md` chỉ có `qa-runs/<feature>/reviews/` | 🟡 | Ghi vào `CLAUDE.md` mục Cấu trúc: "Review cấp repo (README, docs chung): `reviews/`" hoặc chọn chỗ khác rồi chuyển file này |

## ❓ Nghi ngờ cần kiểm
| # | Nghi ngờ | Lý do | Cách kiểm |
|---|---|---|---|
| ❓1 | `api-smoke` **chặn** PR với container local: chưa có lần CI nào trên nhánh này chạy xanh (nhánh chưa có commit mới so với merge PR #3). Container có thể khác máy chủ công khai (phiên bản app, dữ liệu mẫu, `/ping` lúc khởi động), và test API có cơ chế nhận biết reset theo cửa sổ x0:50 → x1:30 UTC vốn dành cho máy chủ công khai | `git log`; workflow mới; `docs/learning/10-test-api.md` mục 2. Đã kiểm: 8 test `@smoke` (RB-101 TC-001, 025, 029; RB-102 TC-001, 025, 029, 040, 047) **không** có `test.fail()`, nên ít rủi ro lệch do bug khác phiên bản | Mở PR nháp, xem job `api-smoke` xanh ≥ 1 lần (tốt nhất 2) và đo thời gian job web PR (mốc mới "dưới 3 phút") rồi mới ghi "blocking" / số phút vào README và report (A1, C5). Chạy tay `api-full` với `rb_target: local` một lần để biết bộ đầy đủ có khác kết quả máy chủ công khai không (bug nào không tái hiện trên image) trước khi quảng bá |

## Việc cần làm trước khi commit (xếp theo mức độ)
1. 🟠 A1: sửa dòng CI của README theo workflow mới (web PR = lint + smoke, API smoke local và chặn), sau khi ❓1 có lần CI xanh.
2. 🟠 B1: thêm vai trò của người làm QA (câu mở + 3 dòng "My role").
3. 🟠 B2: bỏ / sửa "0 flaky tests" và "0 in every run".
4. 🟠 B3: thêm dòng traceability + oracle (và ý rủi ro) vào Highlights.
5. 🟠 C1: hướng dẫn chạy API với Restful Booker local, cập nhật bảng biến môi trường.
6. 🟡 B4–B9, C2–C5, D1–D2, E1, E3.
7. ❓ E2: hỏi người dùng về ngôn ngữ report.

## Xử lý sau review
| # | Xử lý | Trạng thái |
|---|---|---|
| A1 | README "Tools & tech" dòng CI viết lại theo workflow mới: `test` = type check + ESLint, PR chạy web `@smoke` (16 test, đếm bằng `--list`), push `main` / chạy tay chạy đủ 133; `api-smoke` PR chặn, Restful Booker local (ảnh ghim digest); `api-full` hằng tuần public + chạy tay `public` / `local`. Thời gian PR chỉ ghi mục tiêu "under 3 min, measured in the lesson 11 PR" (orchestrator chốt ghi "blocking" ngay, chưa ghi số phút). Thêm `npm run lint` vào "Run locally", dòng "Static checks" (ESLint) | ✅ |
| B1 | Câu mở đổi thành "built with Claude Code AI agents under a human QA lead"; thêm mục "My role" 3 ý theo đúng phạm vi orchestrator chốt (scope + AC, mọi quyết định HITL, review và phản biện AI); 21 mục ai-log ghi là lỗi do qa-reviewer **hoặc** người học bắt được, không nhận hết về người | ✅ |
| B2 | Bỏ "0 flaky tests" khỏi dòng số liệu; chú thích bảng: "Unexpected failures: 0 in the latest official run of each feature"; dòng Stability: web chạy lặp 2 lần 66/66, 92/92, 106/106, API `retries: 0` nên flaky sẽ hiện thành fail. Report §3 thêm câu tương tự | ✅ |
| B3 | Highlights thêm "Two-way traceability" (link RTM, `build-rtm.mjs`) và "Oracles that can fail" (expected theo requirement / Q&A đã duyệt, cổng cứng trước `test.fail()`, ai-log #10, #14); gộp "Evidence" + "Machine checks" thành 1 dòng, bảng giữ 7 dòng | ✅ |
| B4 | Thêm "Notable bugs found" (BUG-29, BUG-02, BUG-51, link anchor) ngay sau bảng kết quả | ✅ |
| B5 | Dòng số liệu: "5 features · 231 test cases · 57 distinct bugs found (1 Critical, 18 High) · 34/34 acceptance criteria traced to tests". 18 High riêng = 22 báo cáo High trừ 4 biến thể High (BUG-02 ở SD-102; BUG-02, 07, 11 ở SD-103); chi tiết 64 / 7 biến thể để ở ghi chú dưới bảng; report §4 thêm phân bố mức của 57 bug riêng | ✅ |
| B6 | Chú thích bảng thêm định nghĩa "AC met" (thấp có chủ đích vì web demo có bug) và "Test conditions (we call them viewpoints)"; đổi tên cột thành "Test conditions" | ✅ |
| B7 | "⏳ Planned, not started" (bỏ chữ tiếng Việt) | ✅ |
| B8 | Rút gọn ô "Why it matters" về 1 ý; bỏ mã nội bộ "L18", "§" khỏi Highlights (dẫn "lesson 10") | ✅ |
| B9 | Highlight ghi "older web tests: audit in progress, lesson 11", khớp roadmap ("in progress"; `docs/audit-test-fail-l18.md` chưa có lúc sửa nên chưa link) | ✅ |
| C1 | "Run locally" thêm khối chạy Restful Booker local: `docker run -d -p 3001:3001 mwinteringham/restfulbooker` rồi `RB_BASE_URL=http://localhost:3001 npm run test:api` (ghi rõ local dùng `latest`, CI ghim digest); bảng biến: `RB_BASE_URL` thêm "(CI PR smoke: `http://localhost:3001`)"; highlight "Safe on a shared public API" thêm "PR smoke runs on a local Docker copy" | ✅ |
| C2 | Roadmap tách: [x] README + report, [x] Docker local trong CI + PR smoke + ESLint (theo quyết định orchestrator), [ ] soát `test.fail()` (đang làm), [ ] GitHub Pages (tùy chọn, chưa làm), [ ] The Internet (dự kiến). Sơ đồ Architecture thêm nút "Restful Booker in Docker" | ✅ |
| C3 | Report §2 thêm dòng CI từ Bài 11 (PR: lint + web `@smoke` + API `@smoke` trên container, chặn); dòng "Shared public API" thêm PR smoke dùng container; dòng "CI time" đổi cách xử lý thành "PR chỉ chạy smoke, bộ đủ trên `main`"; §8 bỏ các việc đã xong, còn lại: xác nhận CI xanh + đo thời gian PR, soát `test.fail()` | ✅ |
| C4 | Comment trong workflow: orchestrator sửa ở PR #4 ("public shared server, or LOCAL Docker container") | ✅ |
| C5 | Report §6 "CI time": trước Bài 11 16 phút 9 giây mỗi PR (tiêu chí cũ dưới 2 phút); tiêu chí mới PR smoke dưới 3 phút (đo ở PR Bài 11), bộ web đủ trên `main` trong 30 phút. Dòng "Exit criteria": "Not yet confirmed", không ghi "met" khi chưa có lần CI xanh | ✅ |
| D1 | Report §7: "the first real run used 17 % more requests than estimated (1015 vs ~864), outside the ±15 % margin"; §6: "962 + 15 teardown = 977 (first estimate ~864, revised after the trial run)" | ✅ |
| D2 | Report §3 thêm câu: run time là lần chạy chính thức ở máy, SauceDemo nhiều worker, API 1 worker; CI 1 worker bộ web đủ ~15 phút (§12: 15,3 phút) | ✅ |
| E1 | `check:docs` quét README, CLAUDE.md, `docs/`, `reviews/`, `.claude/` (`--repo`, mặc định khi không chỉ định feature) + 2 kiểm tra mới (dòng bảng bị cắt, từ cấm), chạy trong CI; đã thử làm hỏng 1 file: cả 4 kiểm tra báo lỗi (2026-11-30) | ✅ |
| E2 | Giữ tiếng Anh cho README và report : orchestrator đã quyết; `CLAUDE.md` mục Quy ước tài liệu đã ghi ngoại lệ | ✅ đã quyết |
| E3 | `CLAUDE.md`: review cấp repo nằm ở `reviews/` (orchestrator, PR #4) | ✅ |
| ❓1 | PR #4: `api-smoke` trên Docker cục bộ 11/11 xanh, cả lần chạy 65 giây | ✅ |
