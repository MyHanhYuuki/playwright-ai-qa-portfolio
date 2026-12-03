# Tổng quan dự án: Playwright AI QA Portfolio

Hồ sơ dự án: mục đích, công cụ, tiến độ theo bài và số liệu nổi bật.

- **Cập nhật**: 2026-12-04
- **Phạm vi**: SauceDemo (3 feature web), Restful Booker (2 feature API); The Internet dự kiến
- **Số liệu**: 5 feature · 231 TC · bug BUG-01 → BUG-60 (chi tiết mục 12)
- **Liên quan**: [kế hoạch kiểm thử](ke-hoach-kiem-thu.md) · [hướng dẫn automation](huong-dan-automation.md) · [quy trình AI agent](ai-agent-workflow.md)

## 1. Mục đích
1. **Học và chứng minh** khả năng tự thiết kế, xây dựng test automation bằng **Playwright**, có **AI agent** hỗ trợ.
2. Làm theo **quy trình QA chuẩn**: phân tích yêu cầu → thiết kế test → viết code → chạy → phân loại lỗi → báo bug → truy vết. Không phải kiểu "AI cứ thế sinh code".

## 2. Thông tin chung
| Mục | Nội dung |
|---|---|
| Người thực hiện | MyHanhYuuki (QC tester) |
| Vai trò AI | Claude Code: hướng dẫn, làm mẫu, chạy pipeline agent |
| Vai trò người thực hiện | **Kiểm tra và duyệt mọi kết quả AI tạo ra** trước khi dùng: trả lời câu hỏi, duyệt test case, xác nhận bug, quyết định commit/push |
| Bắt đầu | 2026-11-23 · Dự kiến khoảng 6 tuần |
| Repo | https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio |
| Phiên bản trước | [learn-ai-automation-test](https://github.com/MyHanhYuuki/learn-ai-automation-test) (v1: pipeline QA với form đăng nhập đơn giản) |

## 3. Hệ thống được test
| Hệ thống | Loại | Phạm vi test | Lý do chọn |
|---|---|---|---|
| [SauceDemo (Swag Labs)](https://www.saucedemo.com) | Web bán hàng (UI) | Đăng nhập, sản phẩm, giỏ hàng, thanh toán, đăng xuất | Có bug cố ý, có `data-test`, ổn định |
| [Restful Booker](https://restful-booker.herokuapp.com) | REST API | Xác thực, CRUD đặt phòng | Có tài liệu API, có bug cố ý |
| [The Internet](https://the-internet.herokuapp.com) | Web (UI) | iframe, alert, upload, nội dung động | Luyện các tình huống khó |

## 4. Công nghệ, công cụ và kết quả áp dụng
Mục này kể lại những công cụ đã thật sự dùng sau 10 bài thực hành và phần đầu Bài 11: dùng để làm gì, đã áp dụng cụ thể thế nào, kết quả kiểm được ở đâu. Phiên bản lấy từ `package-lock.json`; số dễ thay đổi ghi kèm ngày đếm (2026-11-30). Công cụ không kiểm được từ repo (vd trình soạn thảo code) không ghi. Trình duyệt: chỉ Chromium (Firefox / WebKit chưa làm).

### 4.1 Kiểm thử và ngôn ngữ
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| Playwright Test 1.65.1 | Khung chạy test cho cả web (SauceDemo) và API (Restful Booker) | 3 project tách theo tên file (`chromium`, `api`, `api-teardown`); tag `@smoke`, `@AC-x`, `@BUG-xx`, `@full`, `@bad-login` để chọn nhóm bằng `--grep`; web-first assertion và `expect.soft`; ảnh khi lỗi, trace khi chạy lại, video khi `EVIDENCE=1`; reporter line + JSON + HTML cho lần chạy chính thức | [playwright.config.ts](../playwright.config.ts) · 231 TC trong 5 spec ([README](../README.md)) · 133 test web, trong đó 16 test `@smoke` (đếm bằng `--list`, 2026-11-30) |
| Playwright cho tình huống khó | Kiểm các điểm khó của luồng thanh toán | `timezoneId` chạy test theo múi giờ khác UTC (ngày trên biên nhận); bắt sự kiện tải file để lấy biên nhận PDF; config riêng cho script tái hiện | [saucedemo-checkout-screen.spec.ts](../tests/specs/saucedemo-checkout-screen.spec.ts) · [playwright.repro.config.ts](../playwright.repro.config.ts) |
| `APIRequestContext` | Test API không mở trình duyệt | Client riêng: đếm request, che token / mật khẩu trong log, sổ lần chạy, chỉ coi là "máy chủ đã reset" khi đủ 3 dấu hiệu, dọn dẹp và teardown; project `api` chạy 1 worker, `retries: 0` | [tests/api/](../tests/api/) · 2 lần chạy chính thức: 1119 request, dọn sót 0 (§12) |
| Chrome DevTools Protocol (CDP, qua Playwright) | Giả lập máy chậm để lộ lỗi chờ thiếu | Fixture mở phiên CDP và gọi `Emulation.setCPUThrottlingRate`; bật bằng `npm run test:stability -- <feature> --official N --cpu 4` | [tests/fixtures/index.ts](../tests/fixtures/index.ts) · [run-stability.mjs](../scripts/run-stability.mjs) · tái hiện được lỗi "chỉ chờ URL" của CI ([ai-log](ai-log.md) #9) |
| TypeScript 5.9.3 + `tsc --noEmit` | Ngôn ngữ viết test; kiểm kiểu trước khi chạy | Playwright chạy TypeScript **mà không kiểm kiểu**, nên thêm `npm run typecheck`, chạy tay và trong CI | [ai-log](ai-log.md) #10 (lỗi biến chưa khai báo bị `test.fail()` che) · bước Type check trong [workflow](../.github/workflows/playwright.yml) |
| Node.js (LTS trong CI) + npm | Môi trường chạy test và script | `package-lock.json` được commit; CI cài bằng `npm ci` (đúng phiên bản đã ghim) | [package.json](../package.json) · [workflow](../.github/workflows/playwright.yml) |

### 4.2 Thiết kế code test
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| Page Object Model (POM) | Tách locator và thao tác của từng màn hình khỏi test | 8 Page Object: `AppPage` dùng chung (đầu trang, giỏ, menu) + 7 màn hình; sau mỗi lần đổi trang, Page Object tự chờ phần tử chỉ trang đích mới có; locator theo thứ tự `getByRole` → `getByLabel` → `getByTestId` | [tests/pages/](../tests/pages/) · lỗi TC-022, TC-043 hết sau khi đổi cách chờ ([ai-log](ai-log.md) #9) |
| Fixture tùy biến | Chuẩn bị và dọn dẹp dùng chung | `index.ts` (web: trang đã đăng nhập, đăng nhập theo tài khoản, phiên thứ hai, evidence, giả lập CPU), `api.ts` (API: client, sổ lần chạy, không mở trình duyệt) | [tests/fixtures/](../tests/fixtures/) |
| Dữ liệu tách riêng | Một nguồn dữ liệu cho mọi spec | `users`, `messages`, `products` (giá chuẩn để tính tiền kỳ vọng, không đọc số từ trang), `checkout`, `bugs`, `restful-booker`; mật khẩu đọc từ `process.env`, không ghi cứng | [tests/data/](../tests/data/) · [.env.example](../.env.example) |
| Mẫu test cho bug đã biết | Giữ test đỏ có chủ đích, không che bug | `test.fail()` + tag `@BUG-xx`; test API dùng mẫu 5 bước: kiểm cứng phần còn đúng trước assertion của bug (bài học L18) | 89 test "bug đã biết" fail đúng chỗ ([README](../README.md)) · [rà soát 41 lời gọi `test.fail()`](audit-test-fail-l18.md) |

### 4.3 Bằng chứng và tiện ích tự viết
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| Evidence tự viết | Bằng chứng cho từng TC và từng bug | Ảnh khoanh đỏ + ghi chú "cần nhìn gì", video, mục lục README tự sinh; evidence API ghi request / response đã che bí mật | [evidence.ts](../tests/utils/evidence.ts) · [api-evidence.ts](../tests/api/api-evidence.ts) · [mục lục evidence thanh toán](../qa-runs/saucedemo-checkout-screen/evidence/README.md) |
| Đọc PDF bằng `node:zlib` | Kiểm nội dung biên nhận PDF mà không thêm thư viện | Giải nén luồng nội dung bằng `zlib.inflateSync`, ghép chữ từ toán tử `TJ` | [pdf.ts](../tests/utils/pdf.ts) · dùng ở SD-103 |
| Đo bố cục | Phát hiện lệch giao diện của `visual_user` | So vị trí phần tử với `standard_user`, sai số 5 px, không so ảnh từng pixel | [layout.ts](../tests/utils/layout.ts) |
| Tái hiện độc lập | Chứng minh bug có thật, không do code test | Script riêng trong `tests/repro/`, không dùng Page Object / client của bộ test; mỗi bug chạy 2 lần | [tests/repro/](../tests/repro/) · 2/2 lần cho mọi bug của SD-102, SD-103, RB-102 (§12) |

### 4.4 Script Node tự động hóa quy trình
Mọi script chỉ dùng thư viện có sẵn của Node và gọi Playwright **không qua shell**: trên Windows, shell cắt `-g "A|B"` ở dấu `|` nên 0 test chạy mà không báo lỗi ([ai-log](ai-log.md) #7).

| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| `run-tests.mjs` (`npm run test:run`) | Lần chạy chính thức của một feature | Tự chọn project theo tên feature, lưu JSON kết quả vào `run-results/` (tên theo giờ UTC), cảnh báo khi lỗi trong test `test.fail()` giống lỗi của code test | [run-tests.mjs](../scripts/run-tests.mjs) · [kết quả RB-102](../qa-runs/restful-booker-booking-api/run-results/) |
| `run-evidence.mjs` (`npm run test:evidence`) | Chạy kèm evidence | Bật `EVIDENCE=1`, dựng lại mục lục; `EVIDENCE_KEEP_VIDEOS=1` giữ video cũ | [run-evidence.mjs](../scripts/run-evidence.mjs) |
| `run-stability.mjs` (`npm run test:stability`) | Đo độ chập chờn | Chạy lặp N lần, `--cpu 4` giả lập máy chậm, lưu bản tóm tắt | [stability SD-102](../qa-runs/saucedemo-products-cart-screen/run-results/stability-20261126-1636.json) · chạy lặp 66/66, 92/92, 106/106, không test chập chờn (§12) |
| `build-rtm.mjs` (`npm run rtm`) | Sinh ma trận truy vết | Đọc requirement, viewpoint, test case, kết quả chạy, defects → `rtm.md` + `rtm-report.html` tự chứa | [RTM RB-102](../qa-runs/restful-booker-booking-api/rtm.md) |
| `check-docs.mjs` (`npm run check:docs`) | Máy kiểm tài liệu trước khi người / agent review | 11 kiểm tra: CRLF, link tương đối, số cột CSV, TC id khớp giữa CSV và spec, truy vết AC, BUG id giữa các file, đọc trạng thái bug, thông tin cá nhân, dòng bảng Markdown bị cắt, từ cấm, trình bày thân bài (chỉ cảnh báo). Quét mọi feature trong `qa-runs/` và cả README, CLAUDE.md, `docs/`, `reviews/`, `.claude/` (`--repo`); chạy trong CI (job `test`). Đã thử cố tình làm hỏng 1 file: 4 kiểm tra mới đều báo lỗi | [check-docs.mjs](../scripts/check-docs.mjs) · ra đời sau [ai-log](ai-log.md) #19 (CRLF làm RTM đọc 0/4 trạng thái bug), mở rộng sau #22 (dòng bảng bị cắt) |
| `lib/csv.mjs` | Bộ đọc CSV tự viết | Xử lý dấu ngoặc kép, dấu phẩy và xuống dòng trong ô; dùng chung cho `build-rtm` và `run-evidence` | [csv.mjs](../scripts/lib/csv.mjs) |

### 4.5 Chất lượng code
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| ESLint 10.15.0 + typescript-eslint 8.74.0 + eslint-plugin-playwright 2.12.2 | Kiểm tra tĩnh code test (đọc code, không chạy) | Chỉ bật 13 luật gắn với lỗi đã gặp (thiếu `await`, chờ cứng, `force`, `networkidle`, test bị skip / only…), mỗi luật có comment lý do; luật có kiểu đọc `tsconfig`; tắt luật chỉ bằng `eslint-disable-next-line <luật> -- <lý do>`; chạy trong job CI `test` trước khi chạy test | [eslint.config.mjs](../eslint.config.mjs) · tại 2026-11-30: 0 error, 15 warning (`no-nth-methods`), 2 chỗ tắt luật có lý do · [Bài 11](learning/11-eslint-ci-va-hoan-thien.md) |
| Chọn phiên bản gói | Giảm rủi ro chuỗi cung ứng (gói quá mới / gói có lỗ hổng) | Quy tắc chọn bản đã phát hành ít nhất 2 tuần; ngoại lệ có ghi lý do cho `typescript-eslint` 8.74.0 để tránh cảnh báo lỗ hổng của `npm audit` | [ai-log](ai-log.md) #23 |

### 4.6 Môi trường, CI và quản lý mã
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| Docker | Chạy Restful Booker cục bộ trong runner CI | `docker run` ảnh `mwinteringham/restfulbooker` **ghim theo digest** (`@sha256:…`; tag `latest` có thể đổi bất cứ lúc nào), chờ `/ping` tối đa 60 lần × 2 giây, lỗi thì in `docker logs`; chạy `local` thì không truyền secrets | job `api-smoke` trong [workflow](../.github/workflows/playwright.yml) · PR gửi 0 request lên máy chủ dùng chung; job này lỗi là đỏ thật (trước Bài 11: máy chủ công khai, `continue-on-error`); là check bắt buộc từ 2026-11-30 (branch protection trên `main`: `test` + `api-smoke`, áp cả admin) |
| GitHub Actions | CI | 3 job theo sự kiện: `test` (typecheck + ESLint; PR chạy 16 test web `@smoke`, push `main` / chạy tay chạy đủ 133 test web), `api-smoke` (PR, Docker cục bộ), `api-full` (thứ Hai hằng tuần 03:20 UTC trên máy chủ công khai; chạy tay chọn `public` / `local`); cache npm và cache Chromium theo phiên bản Playwright; `concurrency` hủy lần chạy cũ (có `event_name` để push không hủy `api-full`); Secrets / Variables cho tài khoản API; tải báo cáo HTML lên artifact | [workflow](../.github/workflows/playwright.yml) · cache: 11 phút 8 giây → 36 giây ở lần đo đầu (§12) · PR #1 (còn chạy đủ bộ web): 16 phút 9 giây · PR #4 sau Bài 11: cả lần chạy 65 giây ([run](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169)) |
| Git + GitHub | Quản lý mã, review qua PR | Nhánh tính năng `feat/*` → PR → gộp vào `main` bằng merge commit (giữ lịch sử nhánh; PR #1 → #4 gộp `--no-ff` trên máy, từ 2026-11-30 gộp bằng `gh pr merge --merge` vì branch protection chặn push thẳng); Conventional Commits (loại tiếng Anh + mô tả tiếng Việt, thân ghi vì sao); danh tính noreply `MyHanhYuuki`; quét thông tin cá nhân trước commit; hỏi người dùng trước mỗi commit / push | Tại 2026-11-30 (`git log`): 92 commit trên `main`, 3 merge commit (PR #1, #2, #3), 1 tác giả, 0 dòng `Co-Authored-By` · [ai-log](ai-log.md) #11 (suýt commit đường dẫn máy) |

### 4.7 AI
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| Claude Code: 6 subagent + `qa-reviewer` | Pipeline QA có người duyệt | test-design, test-impl, script-gen, executor, healer, bug-reporter: mỗi agent một file định nghĩa vai, đầu vào / đầu ra và công cụ được dùng; `qa-reviewer` soát sau mỗi bước; agent chỉ trao đổi qua file trong `qa-runs/<feature>/`. Healer đã thiết kế nhưng chưa chạy lần nào (chưa có test hỏng do script) | [.claude/agents/](../.claude/agents/) · [sơ đồ pipeline](ai-agent-workflow.md) · tại 2026-11-30: 31 file review trong `qa-runs/*/reviews/` + 4 ở [reviews/](../reviews/) (cấp repo, Bài 11) |
| Lệnh `/qa-orchestrator` | Điều phối từng bước và 3 điểm người duyệt (HITL) | Chỉ orchestrator gọi agent; dừng ở HITL #1 (trả lời câu hỏi), #2 (duyệt test case), #3 (duyệt bug); phiếu HITL do orchestrator tóm tắt cũng qua qa-reviewer | [qa-orchestrator.md](../.claude/commands/qa-orchestrator.md) · 5 feature đi hết pipeline (§7) |
| MCP server `playwright-test` | Cho agent thao tác trên trình duyệt thật | Cấu hình trong `.mcp.json`, chạy bằng `@playwright/test` của dự án; 5 agent có công cụ trình duyệt theo quyền tối thiểu (test-impl, executor không có) | [MCP trong dự án](mcp.md) · [.mcp.json](../.mcp.json) |
| Nhật ký dùng AI | Ghi AI sai ở đâu, ai bắt, thêm luật gì | Mỗi sai sót hoặc quyết định quan trọng thêm một mục | [ai-log.md](ai-log.md): 24 mục (2026-12-03) |

### 4.8 Tài liệu và truy vết
| Công cụ / công nghệ | Dùng để làm gì trong dự án | Đã áp dụng thế nào | Kết quả / bằng chứng (link) |
|---|---|---|---|
| Markdown + Mermaid | Tài liệu QA, bài học, sơ đồ | Sơ đồ Mermaid hiện trực tiếp trên GitHub; tài liệu lưu LF (CRLF bị `check:docs` chặn ở `qa-runs/`) | [README](../README.md) · [ai-agent-workflow.md](ai-agent-workflow.md) |
| CSV | Viewpoint và test case | Mở được bằng Excel; cột cố định (`priority`, `technique`, `linked_ac`, `screen`…) để script đọc | [test-cases.csv RB-102](../qa-runs/restful-booker-booking-api/test-cases.csv) |
| HTML | Báo cáo đọc được khi không có mạng | RTM HTML tự chứa; sơ đồ pipeline tương tác; báo cáo HTML của Playwright (artifact CI) | [rtm-report.html](../qa-runs/saucedemo-login-screen/rtm-report.html) · [ai-agent-workflow.html](ai-agent-workflow.html) |
| RTM (ma trận truy vết hai chiều) | Truy AC → viewpoint → TC → kết quả → bug | Sinh từ file, không gõ tay; AC viết dạng `- **AC-n**` để script đọc | 34/34 AC có test case ([README](../README.md)) |

### 4.9 Chuẩn và phương pháp
| Chuẩn | Áp dụng ở đâu |
|---|---|
| ISTQB (thuật ngữ; kỹ thuật EP, BVA, bảng quyết định, chuyển trạng thái, đoán lỗi) | Thiết kế test case (test-impl), review ([qa-reviewer.md](../.claude/agents/qa-reviewer.md)), [Bài 3](learning/03-thiet-ke-test-case.md) |
| ISO/IEC/IEEE 29119-3 | Mẫu bug report ([bug-reporter.md](../.claude/agents/bug-reporter.md)); khung [kế hoạch kiểm thử](ke-hoach-kiem-thu.md) |
| ISO/IEC 25010 | Phân loại đặc tính chất lượng khi review ([qa-reviewer.md](../.claude/agents/qa-reviewer.md) mục 3.5) |
| RFC 9110 | Kiểm mã trạng thái HTTP của test API ([qa-reviewer.md](../.claude/agents/qa-reviewer.md)) |
| Conventional Commits | Commit message ([CLAUDE.md](../CLAUDE.md) mục Git) |

## 5. Phạm vi
Tóm tắt: trong phạm vi là kiểm thử chức năng, dữ liệu đúng / sai / biên, luồng end-to-end, kiểm soát truy cập và API; ngoài phạm vi là hiệu năng, bảo mật chuyên sâu, mobile thật (chỉ ghi quan sát). Bản đầy đủ theo từng hệ thống: [Kế hoạch kiểm thử §4](ke-hoach-kiem-thu.md#4-phạm-vi-trong-và-ngoài).

## 6. Cách tiếp cận
**Pipeline 6 AI agent, có 3 điểm người duyệt (HITL):**
```
Requirement → [1] Phân tích yêu cầu → ⏸ Làm rõ yêu cầu → [2] Thiết kế test case → ⏸ Duyệt test case
           → [3] Viết code test → [4] Chạy và phân loại lỗi → [5] Sửa test sai → ⏸ Duyệt bug → [6] Bug report (bug-reporter) → RTM
```
Chi tiết: [Sơ đồ AI agent](ai-agent-workflow.md) · [Bản tương tác](ai-agent-workflow.html)

**Nguyên tắc kỹ thuật:**
- Thiết kế test case theo kỹ thuật: phân vùng tương đương, giá trị biên, bảng quyết định, chuyển trạng thái.
- Code theo **Page Object Model**. Locator ưu tiên `getByRole` → `getByLabel` → `getByTestId`.
- Không dùng chờ cứng. Mỗi test độc lập. Truy vết **AC → viewpoint → test case → kết quả → bug**.
- AI làm, **người duyệt**. AI không được sửa test để che bug.

## 7. Hạng mục công việc và tiến độ
| # | Hạng mục | Kết quả đầu ra | Trạng thái |
|---|---|---|---|
| 0 | Lời dặn, nguyên tắc làm việc | `docs/learning/00-…` | ✅ |
| 1 | Dựng dự án, CI, pipeline AI agent | Cấu trúc repo, CI chạy tự động | ✅ |
| 2 | Phân tích yêu cầu: Đăng nhập | spec-review, viewpoint, Q&A, đề xuất cải tiến | ✅ |
| 3 | Thiết kế test case: Đăng nhập | test-cases.csv, test-data | ✅ |
| 4 | Viết code test (POM) | `tests/pages`, `tests/specs` | ✅ |
| 5 | Chạy test và phân loại lỗi | triage.md, báo cáo HTML | ✅ |
| 6 | Sửa test hỏng (healer) | healing-log.md | ⏭ Lần này không có script-issue |
| 7 | Bug report + RTM | defects.md, rtm.md / rtm-report.html (`npm run rtm`) | ✅ |
| 8 | Sản phẩm + Chi tiết + Giỏ hàng (cả pipeline) | `qa-runs/saucedemo-products-cart-screen/`: 46 TC, 17 bug, RTM, evidence chia theo màn hình | ✅ Xong (review cuối đã xử lý) |
| 9 | Giỏ hàng → Thanh toán → Hoàn tất (cả pipeline, E2E mua hàng) | `qa-runs/saucedemo-checkout-screen/`: 53 TC (1 bán tự động: PDF làm tay), 21 bug, RTM, evidence + tái hiện độc lập | ✅ Xong (review cuối đã xử lý; gộp vào `main` qua PR #1, CI xanh) |
| 10 | Test API: Restful Booker (cả pipeline, 2 feature: RB-101 `restful-booker-auth-api`, RB-102 `restful-booker-booking-api`) | `qa-runs/restful-booker-*-api/`: 99 TC (30 + 69), 24 bug (BUG-37 → BUG-60), RTM, evidence + tái hiện độc lập; `tests/api` (client đếm request, che token, sổ lần chạy, kiểm reset 3 dấu hiệu, ngân sách đăng nhập sai, teardown), `npm run check:docs`; [bài 10](learning/10-test-api.md) | ✅ Xong (21 lượt review đã xử lý; PR #3 đã gộp vào `main` 2026-11-29) |
| 11 | Hoàn thiện CI, README, tổng kết | README tổng kết dự án, [báo cáo tổng kết](test-summary-report.md); Restful Booker cục bộ (Docker) trong CI; PR chỉ chạy smoke + ESLint; [soát `test.fail()` theo L18](audit-test-fail-l18.md); [kế hoạch kiểm thử](ke-hoach-kiem-thu.md); [MCP trong dự án](mcp.md); [bài 11](learning/11-eslint-ci-va-hoan-thien.md). Thời gian PR đã đo: 65 giây (PR #4). `check:docs` quét cả tài liệu repo, chạy trong CI (PR #6); top 3 `test.fail()` rủi ro nhất có cổng `gateThenFail` (PR #7), lần chạy đủ trên `main` sau đó: 133/133 đúng dự kiến, 15,4 phút ([run](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46436833169)). Không làm: báo cáo HTML trên GitHub Pages (tùy chọn). Việc sau đồ án: [backlog](audit-test-fail-l18.md#backlog-sau-đồ-án) | ✅ Xong (PR #4 → #7, 2026-11-30) |

## 8. Sản phẩm bàn giao
- **Tài liệu QA** cho mỗi chức năng (`qa-runs/<feature>/`): requirement, spec review, viewpoint, test case, triage, bug report, RTM.
- **Code test automation** (`tests/`): Page Object, spec, test data.
- **Kế hoạch kiểm thử** ([`docs/ke-hoach-kiem-thu.md`](ke-hoach-kiem-thu.md)): phạm vi, rủi ro và chiến lược theo tính năng, tiêu chí, vai trò.
- **CI** chạy theo sự kiện (PR: smoke + lint; `main`: bộ web đầy đủ; hằng tuần: API đầy đủ) và lưu báo cáo HTML.
- **Ghi chú học tập** (`docs/learning/`): giải thích từng bước bằng tiếng Việt. Kèm [bảng thuật ngữ](thuat-ngu.md).
- **Nhật ký dùng AI** ([`docs/ai-log.md`](ai-log.md)): AI làm gì, sai ở đâu, người kiểm soát thế nào.

## 9. Kết quả đạt được sau dự án
| Nhóm | Kỹ năng |
|---|---|
| Tư duy QA | Review requirement, thiết kế test case bằng các kỹ thuật chuẩn, viết bug report, truy vết RTM |
| Automation | Playwright + TypeScript, Page Object Model, locator ổn định, xử lý test chập chờn, test API |
| AI trong kiểm thử | Thiết kế pipeline AI agent, cho agent dùng trình duyệt thật qua MCP server `playwright-test`, kiểm soát và duyệt kết quả AI |
| DevOps cơ bản | Git, GitHub, CI với GitHub Actions, Docker, ESLint, tối ưu thời gian chạy |

Công cụ cụ thể và cách áp dụng từng công cụ: xem §4.

## 10. Tiêu chí hoàn thành
Tóm tắt, 2 nhóm:
- **Hoàn tất kiểm thử (quy trình)**: 100 % AC có test case; mọi TC `automatable` có code và pass hoặc fail kèm bug đã duyệt; không còn test chập chờn chưa rõ nguyên nhân; CI xanh, PR chạy smoke dưới 3 phút (PR #4: 65 giây), bộ web đầy đủ trên `main` không quá 30 phút. Trạng thái: **đạt**.
- **Sẵn sàng phát hành (chất lượng sản phẩm)**: không còn bug Critical / High mở khi chưa có quyết định chấp nhận rủi ro; mọi bug P1 có test bắt được; báo cáo tổng kết ghi khuyến nghị. Trạng thái: **không đạt** (3 Critical + 16 High đang mở).

Bản đầy đủ (kèm tiêu chí bắt đầu, tạm dừng, chạy lại): [Kế hoạch kiểm thử §7](ke-hoach-kiem-thu.md#7-tiêu-chí-bắt-đầu-kết-thúc-tạm-dừng).

## 11. Rủi ro và cách xử lý
Tóm tắt: web demo đổi giao diện, AI sinh kết quả sai mà trông hợp lý, test chập chờn do mạng, chi phí token, máy chủ API công khai không ổn định. Bảng rủi ro dự án và cách xử lý: [Kế hoạch kiểm thử §11](ke-hoach-kiem-thu.md#11-rủi-ro-dự-án-và-cách-xử-lý).

## 12. Số liệu nổi bật (cập nhật dần)
| Chỉ số | Giá trị |
|---|---|
| Thời gian CI | 11 phút 8 giây → 36 giây ở lần đo đầu. Lần sau 5,5 phút do bước apt của Ubuntu không ổn định. Đo lại sau Bài 9: xem dòng "Thời gian CI sau Bài 9"; đã xử lý ở Bài 11: xem dòng "Thời gian CI sau Bài 11" |
| Đăng nhập: phân tích yêu cầu | 7 AC, 25 quan sát, 25 viewpoint (20 trong phạm vi), 14 câu hỏi, 6 đề xuất cải tiến |
| Đăng nhập: bug phát hiện sớm (trước khi chạy test) | 4, trong đó 1 lỗi bảo mật: vượt đăng nhập bằng cookie tự tạo |
| Đăng nhập: test case | 33 TC, phủ 20/20 viewpoint, 7/7 AC |
| Đăng nhập: code test | 33 test (POM: 2 Page Object, 3 fixture gồm evidence), 5 test smoke (+1 seed = 6 khi chạy `test:smoke`) |
| Đăng nhập: kết quả chạy | 31 Passed + 2 Failed (bug đã biết, fail đúng chỗ), 0 chập chờn (chạy lặp 66/66). Lần chạy mới nhất (RTM dùng) `run-20261125-192636`: 27,3 giây |
| Đăng nhập: RTM | 7/7 AC có test case, 5/7 AC đạt, 2 bug đang mở (1 Critical bảo mật, chốt lại từ High ngày 2026-12-04; 1 Low giao diện) |
| Sản phẩm + giỏ: phân tích yêu cầu | 7 AC, 36 quan sát, ma trận 6 tài khoản × 3 trang, 45 viewpoint (36 trong phạm vi), 14 câu hỏi, 8 đề xuất cải tiến, 17 số bug (BUG-05 → BUG-21, trong đó BUG-17 chỉ ghi nhận) + 1 biến thể BUG-02, tức 17 bug report: khám phá ban đầu thấy phần lớn, các vòng review tìm thêm BUG-20, BUG-21 và nhiều biến thể (BUG-07 chiều ghi, xóa; BUG-11 ở trang giỏ; BUG-21 mất mô tả…) |
| Sản phẩm + giỏ: test case | 46 TC (45 duyệt ở HITL #2 + TC-046 cho BUG-21), phủ 36/36 viewpoint trong phạm vi, 7/7 AC |
| Sản phẩm + giỏ: code test | 46 test, 4 Page Object (AppPage dùng chung + 3 màn hình), tag theo màn hình `@list` / `@detail` / `@cart`; script tái hiện độc lập riêng (`npm run repro`) |
| Sản phẩm + giỏ: kết quả chạy | 29 Passed + 17 Failed (bug đã biết, fail đúng chỗ), 0 chập chờn (chạy lặp 92/92). Lần chạy mới nhất (RTM dùng) `run-20261126-163230`: 83,8 giây |
| Sản phẩm + giỏ: bug report | 17 bug report (16 số mới + biến thể BUG-02): 2 Critical (sai giá; biến thể BUG-02 vượt đăng nhập, chốt lại từ High ngày 2026-12-04), 6 High (gồm 1 bảo mật: giỏ của người trước), 5 Medium, 4 Low; BUG-17 chỉ ghi nhận (hiệu năng). Tái hiện độc lập 2/2 lần cho mọi bug |
| Sản phẩm + giỏ: RTM | 7/7 AC có test case, 0/7 AC đạt (AC nào cũng có bug), 17 bug đang mở |
| Thanh toán: phân tích yêu cầu | 7 AC, 47 quan sát, ma trận 5 tài khoản × 3 trang, 58 viewpoint (47 trong phạm vi), 14 câu hỏi, 11 đề xuất cải tiến, 15 bug mới (BUG-22 → BUG-36) + 6 biến thể bug cũ (BUG-02, 05, 07, 11, 16, 19) + biến thể BUG-03 chỉ ghi nhận (hiệu năng, chưa có AC) |
| Thanh toán: test case | 53 TC, phủ 47/47 viewpoint trong phạm vi, 7/7 AC; 1 TC bán tự động (biên nhận PDF: bước đọc bằng mắt làm tay) |
| Thanh toán: code test | 53 test, 3 Page Object mới, quét 120 giỏ (63 tổ hợp: 6 giỏ 1 sản phẩm + 57 giỏ nhiều sản phẩm × 2 thứ tự) cho số tiền; đọc chữ trong PDF; chạy theo múi giờ khác UTC; hàm đo bố cục dùng chung với SD-102 (`tests/utils/layout.ts`) |
| Thanh toán: kết quả chạy | 31 Passed + 22 Failed (bug đã biết, fail đúng chỗ), 0 chập chờn (chạy lặp 106/106). Lần chạy `run-20261126-143604`: 126 giây (9 worker); cộng dồn 12,2 phút (CI 1 worker) → giới hạn job CI nâng lên 30 phút |
| Thanh toán: bug report | 21 bug: 2 Critical (BUG-29 tính gấp đôi tiền, chốt lại từ High ngày 2026-12-03; biến thể BUG-02 cookie tự tạo đặt được hàng, chốt lại từ High ngày 2026-12-04), 6 High (gồm 1 bảo mật / dữ liệu: giỏ của người trước), 7 Medium, 6 Low. Tái hiện độc lập 2/2 lần cho mọi bug |
| Thanh toán: RTM | 7/7 AC có test case, 0/7 AC đạt, 21 bug đang mở |
| Thời gian CI sau Bài 9 | PR #1 (2026-11-26): 133 test đúng dự kiến, 0 chập chờn; chạy test 15,3 phút, cả job 16 phút 9 giây (1 worker, giới hạn 30 phút; ước lượng trước là ~21 phút). Rút ngắn: Bài 11 |
| Thời gian CI sau Bài 11 | [PR #4](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169) (2026-11-30): cả lần chạy **65 giây** (trước: 16 phút 9 giây). Job `test` 1 phút 0 giây: typecheck + lint (0 error) + 16 test web `@smoke` (11,1 giây). Job `api-smoke` 36 giây: Restful Booker cục bộ sẵn sàng sau 4 giây, 11/11 test xanh, 0 request lên máy chủ công khai. Bộ web đầy đủ chạy khi gộp vào `main` |
| API (Restful Booker): test case | 99 TC: RB-101 30 TC (5 AC, 31 viewpoint trong phạm vi), RB-102 69 TC (8 AC, 56 viewpoint trong phạm vi); 2 TC `@full` tốn nhiều request (TC-013, TC-067) |
| API: code test | 30 + 69 test, mỗi feature một lần chạy kèm 1 teardown (project `api`: không mở trình duyệt, `retries: 0`, 1 worker); 4 file hạ tầng `tests/api` + `tests/fixtures/api.ts`; mẫu 5 bước cho bug đã biết (bài học L18); script tái hiện độc lập `tests/repro/restful-booker-*.repro.ts` |
| API: kết quả chạy chính thức | RB-101 `run-20261128-051405`: 17 Passed + 13 Failed (bug đã biết, fail đúng chỗ), 71,4 giây, 141 request + 1 teardown, 30 lần đăng nhập sai (hết ngân sách TD-27). RB-102 `run-20261128-052139`: 34 Passed + 35 Failed (bug đã biết), 390,6 giây, 962 request + 15 teardown (ước lượng trước: ~864). Tổng 1119 request; 0 chập chờn, 0 `env-reset`, dọn sót 0 (sổ 8 + 159 booking) |
| API: bug report | 24 bug: High 6, Medium 9, Low 9 (RB-101: 2 Medium + 2 Low, gồm BUG-37 đăng nhập sai trả 200 và BUG-40 phục vụ HTTP thường không HSTS; RB-102: 6 High gồm BUG-42 `depositpaid = false` lưu thành `true`, BUG-51 `bookingid` trong body làm mất booking gốc) |
| Bug: severity và priority (5 feature) | 64 report: 5 Critical · 18 High · 21 Medium · 20 Low; 23 P1 · 23 P2 · 18 P3 (57 bug riêng: 3 / 16 / 20 / 18; 19 / 22 / 16). Chấm lại priority 2026-12-03 theo [tiêu chí](ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority): 10 report đổi, 13/64 khác cặp mặc định ([ai-log](ai-log.md) #24). 2026-12-04 (QA quyết theo uỷ quyền): BUG-02 High → Critical ở cả 3 report, BUG-40 giữ Medium |
| API: tái hiện độc lập | RB-102: 20/20 bug tái hiện 2/2 lần, theo README hiện có 894 request (đợt A 466 + đợt B 428; tải thực tế lớn hơn vì chạy lại, ai-log #21), tạo và xóa 116 booking, sót 0. RB-101: 1/1 cho request đăng nhập sai (ngân sách), 20 request, 8 lần đăng nhập sai |
| API: RTM | RB-101: 5/5 AC có TC, 1/5 AC đạt, 4 bug mở. RB-102: 8/8 AC có TC, 1/8 AC đạt, 20 bug mở |
| API: review và kiểm tự động | 12 file review, 21 lượt (RB-101: 11, RB-102: 10); bài học mới L17 → L20 (dữ liệu dùng chung, `test.fail()` che phần đang đúng, chạy thử ghi đè evidence, CRLF + mong đợi hẹp hơn Q&A); `npm run check:docs` (8 kiểm tra lúc Bài 10, nay 11: mục 4) chạy trước mỗi lượt review |

## Ghi chú
- File này trả lời câu hỏi "dự án này là gì, đã đi tới đâu" (mục đích học, người làm, công cụ, tiến độ theo bài, số liệu nổi bật); nên đọc file này đầu tiên.
- Kế hoạch kiểm thử (test cái gì, bằng cách nào, khi nào bắt đầu / dừng, ai quyết) nằm riêng ở [Kế hoạch kiểm thử và họp khởi động](ke-hoach-kiem-thu.md).
