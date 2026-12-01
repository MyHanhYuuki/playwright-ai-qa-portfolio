# Review: review cuối Bài 11 (cấp repo), trước commit / PR

Biên bản review cuối Bài 11 ở cấp repo, trước commit / PR.

- **Ngày**: 2026-11-30 · **Reviewer**: qa-reviewer · **Nhánh**: `feat/bai11-hoan-thien` (mọi thay đổi chưa commit)
- **Phạm vi**: phần mới sau 2 lượt review trước: tài liệu Bài 11, workflow CI, ESLint, file agent
- **Kết luận**: **Cần sửa** · 0 Critical · 3 Major · 16 Minor · 2 điểm nghi ngờ
- **Nguồn**: `git diff`, `.mcp.json`, `.claude/agents/*.md`, `qa-runs/*`, `tests/specs/*.spec.ts` · không chạy test

## Phạm vi và cách kiểm
- **Phạm vi**: phần **mới** từ sau 2 lượt review trước. (1) Tài liệu mới: `docs/learning/11-eslint-ci-va-hoan-thien.md`, `docs/mcp.md`, `docs/ke-hoach-kiem-thu.md`, `docs/audit-test-fail-l18.md`, `docs/tong-quan-du-an.md` §4, `docs/thuat-ngu.md` (thuật ngữ mới), `docs/ai-log.md` #22, #23. (2) Code / cấu hình: `.github/workflows/playwright.yml`, `eslint.config.mjs`, `package.json`, `scripts/run-tests.mjs` (khối `MASKED_CORRECT`), 2 dòng `eslint-disable-next-line`, 7 file agent + `qa-orchestrator.md`. (3) Nhất quán chéo. (4) Riêng tư, từ cấm, LF. README, `docs/test-summary-report.md`, `docs/ai-agent-workflow.md` + `.html` chỉ kiểm phát hiện cũ đã được sửa (`reviews/review-readme-bai11.md`, `reviews/review-ai-agent-workflow.md`), không review lại từ đầu.
- **Nguồn đối chiếu**: `git diff`, `git status`; `.mcp.json`; dòng `tools:` của `.claude/agents/*.md`; `package-lock.json`; `qa-runs/*/test-cases.csv`, `triage.md`, `defects.md`, `run-results/*.json`; `tests/specs/*.spec.ts`; `playwright.config.ts`; `CLAUDE.md`.
- **Cách kiểm** (không chạy test, không gửi request tới máy chủ đang test):
  - `npx eslint .` (0 error, 15 warning, 43 file, 2 chỗ tắt luật), `npm run typecheck` (sạch), `npx playwright test --list` (web 133, web `@smoke` 16, API 100, API `@smoke` 10 + teardown), `npm run check:docs` (0 ERROR, 1 WARN có từ trước: SD-103 TC-035 `semi-auto`).
  - Parse workflow bằng `yaml` (hợp lệ, 3 job); đếm lockfile bằng Node; `npm view <gói> time` (ngày phát hành); đếm `priority` / `automation_feasibility` trong 5 CSV bằng Python; đếm `test.fail(` và đối chiếu số dòng trong spec; chạy lại logic `MASKED_CORRECT` trên mọi `run-results/*.json` đã lưu bằng script nháp ngoài repo; `git rev-list` / `git log main`.
  - Script nháp ngoài repo quét CRLF, link tương đối + anchor, thông tin cá nhân, từ cấm, dòng bảng có số dấu `` ` `` lẻ (L21) trên 23 file trong phạm vi.
  - Gọi API công khai của GitHub (không đăng nhập) đọc trạng thái nhánh `main`: `protected: false`, `required_status_checks.contexts: []`.

## Checklist
| # | Mục | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Lint, typecheck | Đạt | `npx eslint .`: 0 error, 15 warning (`no-nth-methods`: repro 9 + 2, spec 3, fixture 1), khớp bài 11 §1.4 và tổng quan §4.5; `tsc --noEmit` sạch |
| 2 | 2 dòng `eslint-disable-next-line` có `-- lý do`, lý do đứng vững | Đạt (1 góp ý) | `restful-booker-booking-api.spec.ts:268` `valid-expect`: matcher gọi động qua Proxy, đúng là báo sai. `saucedemo-products-cart-screen.spec.ts:473`: lý do đúng nhưng tránh được (D3) |
| 3 | Workflow: YAML, biểu thức, bước Docker | Đạt (xem A1, A2) | YAML parse được; `inputs` dùng được trong `jobs.<id>.env` và `if` của step; lịch tuần `inputs.rb_target` rỗng → nhánh public; vòng chờ `/ping` an toàn với `bash -e` (lệnh hỏng nằm trong `&&`); local không truyền secrets |
| 4 | PR smoke và bộ đủ | Đạt | Web: `--grep @smoke` khi `pull_request`, đủ khi khác; `api-smoke` bỏ `continue-on-error`; `api-full` có `rb_target` |
| 5 | Phiên bản gói | Đạt (D4) | Lockfile: `eslint` 10.15.0, `typescript-eslint` 8.74.0, `eslint-plugin-playwright` 2.12.2, `minimatch` 11.0.9, `@playwright/test` 1.65.1, `typescript` 5.9.3, 103 gói. Ngày phát hành khớp bảng bài 11 §6 (11-13, 11-23, 11-02); 8.72.0 → 8.74.0 đúng 5 bản |
| 6 | `docs/mcp.md` khớp `.mcp.json` và `tools:` | Đạt | Bảng §3 khớp từng công cụ của 5 agent; test-impl, executor không có; `.claude/settings.local.json` nằm trong `.gitignore`; 0 `healing-log.md`; 5/5 `triage.md` ghi script-issue 0; câu trích ai-log có thật (dòng 43) |
| 7 | `ke-hoach-kiem-thu.md`: chuyên nghiệp, không emoji, không trùng tổng quan | Đạt (D5, D6, D7) | 0 emoji; tổng quan §5, §10, §11 chỉ tóm tắt và link sang kế hoạch; kế hoạch §8 link về tổng quan §7. TC high / tổng tự đếm khớp: 14/33, 21/46, 24/53, 11/30, 31/69; tự động 33, 46, 52 + 1 bán tự động, 30, 69 |
| 8 | `audit-test-fail-l18.md`: số liệu | Không đạt (B1) | 41 = 2 + 17 + 22, `grep` 51 dòng ở 3 spec web, A 9 · B 10 · C 22: đúng; số dòng trong bảng khớp spec hiện tại (kể cả sau dòng tắt luật mới ở 473). Nhưng bảng §5 thiếu 1 dòng |
| 9 | Tổng quan §4: mọi khẳng định có căn cứ | Đạt | 8 Page Object; 3 project; 89 test bug đã biết (2 + 17 + 22 + 13 + 35); 31 file review trong `qa-runs/*/reviews/`; `main` 92 commit, 3 merge (PR #1, #2, #3), 1 tác giả noreply, 0 `Co-Authored-By`; ai-log 23 mục; số §12 có thật (1119, 66/66, 92/92, 106/106) |
| 10 | `thuat-ngu.md`, ai-log #22 / #23 | Đạt (C1) | Thuật ngữ mới giải thích đúng và có ví dụ trong dự án; #22 khớp L21; tên bước workflow hiện không còn dấu `:` |
| 11 | Agent / command: lint, số bước 6 | Đạt | 1/6 → 6/6 ở `description` và câu mở đầu; lint ở script-gen bước 6, healer bước 5 + ranh giới, executor, bug-reporter, qa-reviewer, `qa-orchestrator.md` bước 3; thêm `review-executor.md` khớp sơ đồ `ai-agent-workflow.md` (R4) |
| 12 | Mô tả CI giống nhau ở 8 nơi | Đạt về nội dung, sai về chữ "chặn" (A1) | README:64, report:21, tổng quan:78-79, bài 11 §2, `ai-agent-workflow.md`:105-109 + `.html`:193, `CLAUDE.md`:32, kế hoạch §5, §6 đều khớp workflow |
| 13 | "PR < 3 phút" ghi chưa đo | Đạt (D2) | Bài 11:123, 209, 244; kế hoạch:100, 201; tổng quan:79, 159; report:69; README:199. README:64 câu chữ dễ hiểu nhầm |
| 14 | Phát hiện của 2 review trước đã vào file | Đạt | Kiểm mẫu: README có "My role", bỏ "0 flaky", số 231 / 57 / 34/34, link audit; `ai-agent-workflow.md` 0 emoji, có R4 sau executor, review cuối, link `mcp.md` mở được; HTML ghi "6 agent", healer chưa chạy; `CLAUDE.md` có chỗ cho `reviews/` cấp repo (E3 cũ) |
| 15 | Link, riêng tư, từ cấm, LF | Đạt (D10) | 23 file: 0 CRLF, 0 đường dẫn máy / e-mail / tên tài khoản khác `MyHanhYuuki`; link tương đối mở được, anchor `#bug-xx` có `<a id>` thật; 0 dòng bảng có số dấu backtick lẻ; từ cấm chỉ xuất hiện như tiêu chí kiểm trong file review |

## A. Phát hiện mới (đã kiểm chứng)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | **"Chặn PR / blocking" là nói quá.** Nhánh `main` **không** bật branch protection, không có status check bắt buộc: job đỏ thì PR hiện dấu ✗ nhưng **vẫn gộp được**. Điều Bài 11 thật sự đổi là `api-smoke` bỏ `continue-on-error`, nên đỏ thì đỏ thật (trước đó đỏ vẫn thành xanh) | GitHub API `GET /repos/…/branches/main`: `protected: false`, `contexts: []`. Câu "chặn": README.md:64 ("**blocking**"), test-summary-report.md:21 ("blocking"), tong-quan-du-an.md:78 ("job này chặn PR"), 11-eslint-ci-va-hoan-thien.md:116, 144, ke-hoach-kiem-thu.md:79, ai-agent-workflow.md:107 ("Cả hai chặn PR"), ai-agent-workflow.html:193, CLAUDE.md:32 ("có chặn"), playwright.yml:135 ("BLOCKING") | 🟠 | Người dùng chọn một trong hai: (a) sau lần CI xanh đầu tiên của PR Bài 11, bật branch protection cho `main` với check bắt buộc `test` và `api-smoke`, rồi giữ chữ "chặn"; (b) đổi chữ ở 10 chỗ trên thành "đỏ thật (không còn `continue-on-error`); chưa bắt buộc qua branch protection". Bài 11 nên có 1 câu phân biệt "job đỏ" và "chặn gộp" (kiến thức đáng học) |
| A2 | **`api-smoke` trên container chưa chạy lần nào, nhưng tài liệu viết như đã biết là ổn định.** Bài 11 §3 "Vì ổn định nên được chặn PR", tổng quan §4.6 "job này chặn PR". Chính bài 11 §3 và kế hoạch §6 ghi bản cục bộ có thể khác bản công khai về bug và **chưa đối chiếu**. 10 TC smoke API có oracle chi tiết (vd TC-054: `Content-Type` MSG-11, body `Created`; TC-029 lọc tên) chỉ từng được kiểm trên bản công khai. Lần chạy đầu chính là CI của PR Bài 11: đỏ vì môi trường là đúng loại "đỏ không do code" mà job này muốn tránh | 11-eslint-ci-va-hoan-thien.md:141-147; tong-quan-du-an.md:78; ke-hoach-kiem-thu.md:79, 198; không có `run-results` nào chạy với `RB_BASE_URL=http://localhost:3001`; review README ❓1 còn mở | 🟠 | Trước khi gộp: (1) đọc log lần CI đầu (`ready after Ns`, 10/10 smoke + teardown); đỏ thì phân loại môi trường / code trước khi sửa test; (2) ghi link lần chạy vào tổng quan §12 và bài 11 §3; (3) tới lúc đó viết "dự kiến ổn định, xác nhận ở lần CI đầu" thay vì khẳng định |

## B. Thiếu sót
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | **Bảng chi tiết của audit thiếu SD-103 TC-020.** §4 ghi checkout 22 (A 4 · B 6 · C 12) nhưng §5 chỉ có 21 dòng checkout (C 11). Dòng thiếu là `test.fail()` ở `saucedemo-checkout-screen.spec.ts:592` (TC-020, BUG-25, tiền), trong khi Top 10 §6 mục 4 lại nhắc TC-020. Người đọc tự đếm theo bảng ra 40, không ra 41 | audit-test-fail-l18.md:40-41 (§4), §5 (21 dòng `co`), §6 mục 4; spec dòng 592 | 🟠 | Thêm 1 dòng `co TC-020 · 592 · BUG-25 · C` với nội dung như Top 10 mục 4 (Tax / Total 9 biến thể, chốt `đã quét đủ 120 giỏ`). Đây là tài liệu số liệu được README, bài 11, kế hoạch, tổng quan trích; sửa rẻ |
| B2 | Backlog hứa ở ai-log #22 ("mở rộng `check:docs` sang `docs/`, README, kiểm dòng bảng bị cắt") và review README E1 không được ghi ở đâu là "chưa làm". Tổng quan §7 dòng 11 chỉ liệt kê "đo thời gian PR, GitHub Pages" | ai-log.md:161; tong-quan-du-an.md §7 dòng 11; `scripts/check-docs.mjs` dòng 3 (chỉ quét `qa-runs/`) | 🟡 | Thêm vào cột "Chưa làm" của §7 dòng 11: mở rộng `check:docs`, sửa top 10 `test.fail()` |

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | Số cảnh báo `npm audit` của `typescript-eslint` 8.72.2 lệch: ai-log ghi **7 lỗ hổng** mức trung bình, bài 11 ghi **một cảnh báo** moderate | ai-log.md #23 (bảng + mục chi tiết) ; 11-eslint-ci-va-hoan-thien.md:187 | 🟡 | Thống nhất một cách nói, vd "1 advisory của `minimatch`, `npm audit` đếm 7 mục (theo đường phụ thuộc)" nếu đúng là vậy; không chắc thì ghi như bài 11 ("mã advisory không được ghi lại") ở cả hai |
| C2 | Bài 11 §5 "kiểm lại trên **19 file** kết quả đã lưu (**174 lượt** test bug đã biết)" không tự đếm lại được. 19 là số file trong `run-results/`, nhưng 4 file không có danh sách test (3 `stability-*`, 1 `manual-*`); 15 file `run-*.json` có **210** lượt test bug đã biết (web 149, API 61). Kết luận vẫn đúng: 0 cảnh báo khi đọc dòng đầu, 2 khi đọc cả đoạn (SD-103 TC-052 ở `run-20261126-135457`, `run-20261126-143604`) | 11-eslint-ci-va-hoan-thien.md:170, 213 | 🟡 | Sửa thành "15 file `run-*.json` (210 lượt test bug đã biết)" hoặc ghi rõ cách đếm ra 174 |
| C3 | Bài 11 nói ESLint "**không** quét `scripts/*.mjs`" nhưng số "43 file" lại gồm 7 file `.mjs` (`scripts/*` + `eslint.config.mjs`): ESLint có **đọc (parse)** chúng, chỉ không áp luật nào. 43 = 34 file `tests/**/*.ts` + 2 config + 7 `.mjs` | 11-eslint-ci-va-hoan-thien.md:47, 83, 103; `npx eslint . --format json` | 🟡 | "ESLint đọc cả `scripts/*.mjs` (bắt được lỗi cú pháp) nhưng không áp luật nào; 36 file được áp 13 luật" |
| C4 | `tong-quan-du-an.md` §4.7 "2 ở `reviews/`": file này là file thứ 3 | tong-quan-du-an.md §4.7 dòng Claude Code | 🟡 | Cập nhật số lúc commit |

## D. Sai kỹ thuật / sai chuẩn
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | `http://localhost:3001` lặp 3 chỗ trong workflow (env `RB_LOCAL_URL`, biểu thức `api-full`, env `api-smoke`) + cổng trong `docker run` ×2. Lý do lặp là đúng (`env` context không dùng được trong `jobs.<id>.env`), nhưng không có chữ nào nói vậy: người sau đổi cổng một chỗ là hỏng | playwright.yml dòng 30 (`RB_LOCAL_URL`), 107 (`api-full`), 140 (`api-smoke`), 2 bước Docker | 🟡 | Thêm comment cạnh `RB_LOCAL_URL`: "giữ khớp với 2 chỗ `RB_BASE_URL` (job env không đọc được `env.*`)" |
| D2 | README:64 "PR time target: under 3 min, measured in the lesson 11 PR" đọc như **đã đo** | README.md:64; so với README:199 "not measured yet", report:69 "to be measured" | 🟡 | "…, to be measured in the lesson 11 PR" |
| D3 | Dòng tắt luật ở `saucedemo-products-cart-screen.spec.ts:473`: lý do đúng tại dòng đó, nhưng tránh được: kiểm giá ở danh sách bằng `await expect.soft(inv.item(backpack).getByTestId('inventory-item-price'), 'giá ở danh sách').toHaveText(priceText(backpack))` **trước** khi bấm tên (danh sách còn trên màn hình). Khi đó không cần tắt luật, và assertion tự chờ | spec dòng 464-474; bài 11 §1.3 (dòng 78) | 🟡 | Đưa vào backlog cùng top 10 audit (TC-013 là test `test.fail()` BUG-14, sửa phải qua pipeline); giữ dòng tắt tới lúc đó |
| D4 | Bảng phiên bản bài 11 §6 ghi "bản đủ 2 tuần là 8.72.2", đúng **tại ngày quyết định** (2026-11-29, ai-log #23: 8.73.0 phát hành 11-16 mới 13 ngày). Bảng lại ghi "tuổi lúc viết bài" tính tới 2026-11-30, ngày đó 8.73.0 tròn 14 ngày | `npm view typescript-eslint time`: 8.73.0 = 2026-11-16; 11-eslint-ci-va-hoan-thien.md:179-187 | 🟡 | Thêm "(tại ngày quyết định 2026-11-29)" sau 8.72.2 |
| D5 | Kế hoạch §5 "mỗi bug được tái hiện bằng script riêng trong `tests/repro/`, 2 lần": SD-101 (BUG-01 → 04) tái hiện **bằng tay**, không có `tests/repro/saucedemo-login-screen.repro.ts`. Tổng quan §4.3 nói đúng phạm vi (SD-102, SD-103, RB-102) | ke-hoach-kiem-thu.md:70; `ls tests/repro`; `qa-runs/saucedemo-login-screen/defects.md` dòng 5, 23 | 🟡 | "Từ SD-102: script riêng trong `tests/repro/`, 2 lần; SD-101: tái hiện bằng tay" |
| D6 | Kế hoạch §3 suy "mức rủi ro" từ tỉ lệ TC `priority = high` (vòng tròn: priority vốn phải suy từ rủi ro) và không nêu ngưỡng: RB-101 37 % → Trung bình, SD-101 42 % → Cao. RB-101 là **xác thực** (bảo mật, mọi endpoint ghi phụ thuộc token): xếp Trung bình khó bảo vệ trước một QA lead | ke-hoach-kiem-thu.md:42, 46-50 | 🟡 | Ghi ngưỡng đang dùng, hoặc đánh giá lại theo khả năng × ảnh hưởng (bảo mật, tiền, mất dữ liệu = cao) và để tỉ lệ TC high làm số tham khảo |
| D7 | Kế hoạch §9 "Điều phối (test manager hành chính)": cụm "hành chính" khó hiểu | ke-hoach-kiem-thu.md:134 | 🟡 | "Điều phối (vai test manager về quy trình, không ra quyết định)" |
| D8 | README hướng dẫn chạy local `RB_BASE_URL=http://localhost:3001 npm run test:api`: `test:api` gồm nhóm `@bad-login`, mà ngân sách 30 lần / ngày UTC lưu ở **một** file tạm không phân biệt máy chủ. Chạy local trước sẽ tiêu ngân sách của bản công khai trong ngày (lần chạy public sau đó bị từ chối gửi) | README.md:160-161; tests/api/rb-run.ts:22 (`rb-bad-login-<day>.json`, không có host) | 🟡 | Ví dụ local thêm `-- --grep-invert @bad-login`, hoặc (backlog) gắn tên host vào tên file ngân sách |
| D9 | Audit §6 "Việc rẻ làm ngay … Hiện regex chỉ bắt …" đã cũ: một phần đã làm bằng `MASKED_CORRECT` (3 cụm từ), phần còn lại (`Blocked`, `mốc`, `đã quét đủ`, hết giờ của `expect`) chưa làm | audit-test-fail-l18.md:103; run-tests.mjs:135-143 (`MASKED_CORRECT` ở dòng 139) | 🟡 | Thêm 1 dòng trạng thái: "2026-11-30: đã thêm `MASKED_CORRECT` (3 cụm từ, đọc dòng đầu); các cụm còn lại chưa làm" |
| D10 | `reviews/review-readme-bai11.md` dòng 48, 50 có link Markdown trỏ tới `docs/ai-log.md`, `qa-runs/restful-booker-booking-api/rtm.md`, `docs/learning/10-test-api.md`: đường dẫn tính từ gốc repo, nhưng file nằm trong `reviews/` nên mở trên GitHub bị 404 | script nháp kiểm link | 🟡 | Thêm `../` vào trước, hoặc bỏ dạng link (để trong backtick) nếu chỉ là trích nguyên văn README |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | Không có bước nào kiểm "câu chữ của tài liệu có khớp cấu hình GitHub thật không" (A1 lọt qua 2 lượt review vì chỉ đọc workflow, không đọc cài đặt repo) | A1 | 🟡 | Review CI cấp repo: thêm 1 mục checklist "đọc trạng thái branch protection / required checks trước khi viết chữ 'chặn'" |

## ❓ Câu hỏi
| # | Câu hỏi | Vì sao hỏi | Cách kiểm |
|---|---|---|---|
| ❓1 | Image có đọc biến `PORT` không, và digest ghim có đúng là bản `latest` hiện tại? | Workflow và bài 11 khẳng định "image chỉ có tag `latest`", reviewer không kiểm Docker Hub. `PORT=3001` trùng mặc định nên dù không đọc cũng không hỏng | Log lần CI đầu: `docker run` kéo được digest, `ready after Ns` |
| ❓2 | Có bật branch protection cho `main` không (A1, phương án a)? | Quyết định của chủ repo; ảnh hưởng chữ "chặn" ở 10 chỗ | Người dùng quyết sau lần CI xanh đầu |

## Việc cần làm trước khi commit / PR (xếp theo mức độ)
1. 🟠 **A1**: chọn (a) bật branch protection sau CI xanh, hoặc (b) đổi chữ "chặn / blocking" ở 10 chỗ.
2. 🟠 **A2**: coi CI của PR Bài 11 là lần kiểm đầu của `api-smoke` local; đọc log, ghi link vào tổng quan §12 + bài 11 §3; tới lúc đó viết "dự kiến ổn định".
3. 🟠 **B1**: thêm dòng `co TC-020` vào bảng §5 audit.
4. 🟡 C1 → C4, D2, D4, D5, D7, D9, D10: sửa câu chữ / số (mỗi mục vài phút).
5. 🟡 B2, D1, D3, D6, D8, E1: ghi backlog hoặc sửa nếu còn thời gian.

## Xử lý sau review
| # | Đã sửa thế nào | Trạng thái |
|---|---|---|
| A1 | Chữ "blocking / chặn PR" đổi thành "lỗi là đỏ thật (không `continue-on-error`), chưa là check bắt buộc vì `main` chưa bật branch protection" ở README, report, tổng quan, bài 11, kế hoạch, ai-agent-workflow md + html, CLAUDE.md, chú thích workflow. Bật branch protection: hỏi người dùng (❓2) | ✅ |
| A2 | Bài 11 §3: "dự kiến ổn định", lần chạy đầu trên bản cục bộ là CI của PR Bài 11; link lần chạy ghi vào tổng quan §12 và bài 11 sau khi CI chạy | ✅ (đã ghi link [PR #4](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169): 11/11 xanh trên bản cục bộ) |
| B1 | Thêm dòng SD-103 TC-020 (dòng 592, BUG-25, C) vào bảng chi tiết audit §5: 22 dòng checkout | ✅ |
| B2 | Tổng quan §7 dòng 11 thêm mục "Backlog": mở rộng `check:docs`, top 10 audit, branch protection | ✅ |
| C1 | Bài 11 §6 ghi rõ `npm audit` báo 7 mục (`minimatch` + 6 gói `typescript-eslint`) | ✅ |
| C2 | Đếm lại: 15 file `run-*.json`, 210 lượt test bug đã biết (bài 11 §5 và bảng số liệu) | ✅ |
| C3 | Bài 11: `scripts/*.mjs` được ESLint đọc nhưng không áp luật nào | ✅ |
| C4 | Tổng quan §4.7: "4 ở `reviews/` (cấp repo, Bài 11)" | ✅ |
| D1 | Chú thích workflow ở job `api-smoke`: giữ `localhost:3001` khớp `RB_LOCAL_URL` và biểu thức `api-full` | ✅ |
| D2 | README: "to be measured in the lesson 11 PR" | ✅ |
| D3 | Giữ dòng tắt luật (lý do đúng); chuyển kiểm giá lên lúc còn ở danh sách làm cùng đợt sửa top 10 audit (phải chạy lại test) | ⏭ Backlog |
| D4 | Giữ: bảng ghi đúng tại ngày quyết định (ai-log #23) | ⏭ Không sửa |
| D5 | Kế hoạch §5: "từ SD-102 … script riêng; SD-101 tái hiện bằng tay" | ✅ |
| D6 | Kế hoạch §3 nêu quy tắc: Cao nếu ≥ 40 % TC high hoặc chạm bảo mật / tiền; RB-101 thành Cao (xác thực) | ✅ |
| D7 | "Điều phối (vai test manager về quy trình, không ra quyết định)" | ✅ |
| D8 | README thêm ghi chú: ngân sách đăng nhập sai đếm theo máy, chạy cục bộ cũng dùng chung ngân sách | ✅ |
| D9 | Audit §6 thêm đoạn "Đã làm (2026-11-29)": `MASKED_CORRECT` 3 cụm từ, chỉ so dòng đầu; lý do chưa thêm `Timed out` | ✅ |
| D10 | Link trong `review-readme-bai11.md` đổi sang `../docs/…`, `../qa-runs/…` | ✅ |
| E1 | Ghi nhận: review CI phải đọc cả cài đặt repo (branch protection), không chỉ workflow; đưa vào backlog checklist qa-reviewer cùng đợt mở rộng `check:docs` | ⏭ Backlog |
| ❓1 | Orchestrator đã kiểm Docker Hub API 2026-11-29: tag `latest` có digest `sha256:a87ae093…` = digest đã ghim. `PORT`: chưa kiểm, vô hại vì 3001 là mặc định; CI của PR sẽ xác nhận | ✅ |
| ❓2 | Người dùng chọn bật (2026-11-30): `test` + `api-smoke` là check bắt buộc, áp cả admin; tài liệu cập nhật ở PR #5 | ✅ |

## Orchestrator tự kiểm
- 2026-11-30: không còn 🔴; 3 🟠 đã sửa (A2 chờ link CI). Không cần lượt 2 (quy tắc tinh gọn). Sửa bằng script thay chuỗi chính xác (dừng nếu chuỗi không xuất hiện đúng 1 lần, không có ký tự thoát) và Edit; YAML parse lại OK; `npm run lint` 0 error; `npm run typecheck` sạch; `check:docs` chạy lại trước commit.
