# MCP (Model Context Protocol) trong dự án

Giải thích MCP là gì, dự án cấu hình MCP server nào, agent nào được dùng công cụ nào, đã dùng vào việc gì, kết quả và giới hạn.

- **Cập nhật**: 2026-11-30 (Bài 11)
- **Nguồn chuẩn**: [`.mcp.json`](../.mcp.json) · dòng `tools:` của `.claude/agents/*.md` · `@playwright/test` 1.65.1 trong `package-lock.json`
- **Phạm vi**: 1 MCP server (`playwright-test`) · 5 agent có công cụ trình duyệt, 2 agent không có
- **Liên quan**: [quy trình AI agent](ai-agent-workflow.md) · [nhật ký dùng AI](ai-log.md)

## 1. MCP là gì (nói đơn giản)
- **MCP** (Model Context Protocol) là một **chuẩn cắm** để một AI dùng công cụ bên ngoài. Có thể hình dung như cổng USB: công cụ nào làm theo chuẩn thì mọi AI hỗ trợ chuẩn đều cắm vào dùng được, không cần viết riêng cho từng AI.
- Có 2 phía:
  - **Client**: chương trình AI gọi công cụ. Trong dự án là Claude Code.
  - **Server**: chương trình cung cấp công cụ. Trong dự án là server test của Playwright (mục 2).
- AI **không tự điều khiển** trình duyệt. AI **gọi công cụ** (vd `browser_snapshot`, `browser_click`), server làm thật trên trình duyệt rồi trả kết quả dạng chữ (cây accessibility của trang, log console, danh sách request). AI đọc kết quả và quyết định bước tiếp theo.
- MCP là chuẩn mở do Anthropic công bố cuối năm 2024. Đặc tả và tài liệu: https://modelcontextprotocol.io.

## 2. Dự án dùng MCP nào
**Đúng một** MCP server được cấu hình trong [`.mcp.json`](../.mcp.json):

| Thuộc tính | Giá trị | Ghi chú |
|---|---|---|
| Tên server | `playwright-test` | Tên dùng trong tên công cụ: `mcp__playwright-test__<công cụ>` |
| Lệnh | `cmd /c npx playwright run-test-mcp-server` | `cmd /c` vì file được tạo trên Windows (giới hạn, mục 5) |
| Gói chạy server | `@playwright/test` 1.65.1 (ghim trong `package-lock.json`) | Phiên bản công cụ đi theo phiên bản Playwright của dự án |
| Nguồn gốc | `npx playwright init-agents --loop=claude` ([Bài 1](learning/01-cau-truc-du-an.md)) | Lệnh của **Playwright Test Agents**, sinh `.mcp.json` + file seed |

Phân biệt hai server dễ nhầm:
- **`playwright-test`** (dự án dùng): server của Playwright Test Agents, chạy bằng chính `@playwright/test`. Gồm cả công cụ trình duyệt (`browser_*`) lẫn công cụ riêng cho test: `planner_setup_page`, `generator_setup_page`, `generator_read_log`, `test_list`, `test_run`, `test_debug`, `browser_generate_locator`, `browser_verify_*`.
- **`@playwright/mcp`** ("Playwright MCP" của Microsoft, server điều khiển trình duyệt dùng cho mọi việc): repo **không** cấu hình server này.

Một số tài liệu cũ của dự án gọi chung là "Playwright MCP"; tên chính xác là server `playwright-test`. MCP server khác mà người dùng tự cài cho Claude Code trên máy mình là cấu hình cá nhân, không thuộc dự án.

Các thành phần đi kèm:
- **Bật server**: Claude Code hỏi người dùng trước khi bật server khai báo trong `.mcp.json` của repo lần đầu. Lựa chọn được lưu ở `.claude/settings.local.json` (`enabledMcpjsonServers: ["playwright-test"]`), file này nằm trong `.gitignore`, không commit. Đây là một lớp đồng ý của người dùng.
- **Seed**: [`tests/seed.spec.ts`](../tests/seed.spec.ts) là điểm xuất phát cho `planner_setup_page` / `generator_setup_page` (mở trình duyệt ở trang cần test), đồng thời là smoke check "web còn sống, form đăng nhập hiện".
- **Agent**: dự án **không** dùng 3 agent mặc định (planner / generator / healer) do `init-agents` sinh ra, mà thay bằng 6 agent riêng + qa-reviewer, chỉ **mượn công cụ MCP** gắn vào agent cần trình duyệt. Quyết định ghi ở [`ai-log.md`](ai-log.md): "giữ khung QA của v1, chỉ lấy công cụ Playwright MCP gắn vào các agent cần trình duyệt".

## 3. Agent nào được dùng công cụ nào (quyền tối thiểu)
Lấy từ dòng `tools:` trong phần đầu của từng file `.claude/agents/*.md` (tên công cụ bỏ tiền tố `mcp__playwright-test__`):

| Agent | Công cụ MCP | Dùng để |
|---|---|---|
| test-design | `planner_setup_page`, `browser_navigate`, `browser_navigate_back`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`, `browser_select_option`, `browser_hover`, `browser_wait_for`, `browser_take_screenshot`, `browser_console_messages`, `browser_close` | Khám phá web, ghi quan sát O-xx vào `spec-review.md` |
| script-gen | `generator_setup_page`, `generator_read_log`, `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`, `browser_select_option`, `browser_hover`, `browser_wait_for`, `browser_verify_element_visible`, `browser_verify_text_visible`, `browser_verify_value`, `browser_verify_list_visible` | Kiểm role / tên / giá trị thật trên trang trước khi viết locator và assertion |
| healer | `test_list`, `test_run`, `test_debug`, `browser_snapshot`, `browser_generate_locator`, `browser_console_messages`, `browser_network_requests`, `browser_network_request`, `browser_evaluate` | Debug test hỏng do code test (đã thiết kế, **chưa chạy lần nào**, mục 4) |
| qa-reviewer | `planner_setup_page`, `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`, `browser_evaluate`, `browser_close` | Kiểm chứng phát hiện review trên web thật |
| bug-reporter | `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_press_key`, `browser_evaluate`, `browser_take_screenshot`, `browser_close` | Tái hiện bug trên phiên sạch, thử biến thể |
| test-impl | Không có | Chỉ viết tài liệu (test case), không cần trình duyệt |
| executor | Không có | Chạy test bằng CLI (`npm run test:run`) để kết quả lặp lại được và lưu được |

Ý chính:
- **5 agent** có công cụ trình duyệt; 2 agent không có.
- **Quyền tối thiểu** (least privilege): agent nào không cần trình duyệt thì không được cấp công cụ trình duyệt; mỗi agent chỉ có công cụ đúng việc của mình.
- **healer** là agent duy nhất được chạy / debug test qua MCP (`test_run`, `test_debug`). Executor chạy test bằng CLI, không qua MCP.
- `browser_evaluate` (chạy JavaScript bất kỳ trong trang) chỉ cấp cho 3 agent cần đọc trạng thái mà cây accessibility không có: healer, qa-reviewer, bug-reporter.

## 4. Đã dùng để làm gì, kết quả
| Việc | Agent | Bằng chứng | Ghi chú |
|---|---|---|---|
| Khám phá web (exploratory) trước khi viết test case | test-design | SD-101: [Bài 2](learning/02-phan-tich-yeu-cau.md) ghi AI mở SauceDemo bằng Playwright MCP, thử khoảng 20 tình huống, ghi O-01 → O-19; `spec-review.md` của SD-101 hiện có quan sát tới O-25, gồm O-21 vượt đăng nhập bằng cookie tự tạo (BUG-02). Đăng nhập: 4 bug phát hiện **trước khi chạy test** ([`tong-quan-du-an.md` §12](tong-quan-du-an.md)) | `spec-review.md` SD-101 cũng ghi một phần quan sát được làm bằng **script khám phá**. Repo không lưu nhật ký từng lượt gọi công cụ, nên không tách được quan sát nào làm bằng MCP, quan sát nào bằng script |
| Tìm locator | script-gen | Quy trình ở `.claude/agents/script-gen.md`: lấy role + accessible name thật bằng `browser_snapshot`, theo thứ tự ưu tiên locator của `CLAUDE.md` | Không có số đếm lượt dùng |
| Kiểm chứng phát hiện review, tái hiện bug | qa-reviewer, bug-reporter | Công cụ được cấp (mục 3) | Một số lần kiểm chứng dùng **script tạm** thay vì MCP, vd "Trao đổi B5" trong `qa-runs/saucedemo-products-cart-screen/reviews/review-test-impl-r2.md` (lỗi là `pageerror`, không phải `console`) |
| Sửa test hỏng | healer | **Chưa dùng thật**: 0 file `healing-log.md` trong `qa-runs/` (kiểm 2026-11-30) | `triage.md` của cả 5 feature ghi script-issue 0 (SD-102: lỗi code test đã sửa ngay ở bước chạy), nên chưa có việc cho healer |
| Test API (Restful Booker) | Không agent nào dùng MCP | Khám phá API bằng request trực tiếp ([Bài 10](learning/10-test-api.md)) | MCP trình duyệt không dùng cho API |

Số lượt gọi công cụ và token tiêu tốn cho MCP: **không có nguồn đo** trong repo, nên không ghi.

## 5. Giới hạn và bài học
- **Snapshot là chữ, không phải ảnh**: `browser_snapshot` trả cây accessibility dạng chữ. Lỗi hình ảnh (lệch bố cục, ảnh sai) không thấy được qua snapshot; phải kiểm bằng ảnh chụp hoặc đo bố cục (`tests/utils/layout.ts`).
- **Kiểm đúng cái đã gửi**: công cụ có thể tự xử lý thay người dùng (Bài 10 §4: công cụ khám phá thủ công tự thêm header `Accept: */*`). Kết luận phải dựa trên request / hành vi thật sự xảy ra.
- **Quan sát không phải yêu cầu**: thứ thấy qua MCP là **hành vi hiện tại** của web, không phải hành vi đúng. Không lấy quan sát làm expected (quy tắc oracle); expected lấy từ requirement và câu trả lời Q&A đã duyệt.
- **Tốn token**: mỗi snapshot là cả trang dạng chữ. Dùng có mục tiêu (một câu hỏi cụ thể cho mỗi lần mở trang), không duyệt web lan man.
- **Tên công cụ đổi theo phiên bản Playwright**:
   - Tài liệu Playwright khuyên tạo lại định nghĩa agent mỗi khi nâng cấp Playwright để nhận công cụ và hướng dẫn mới (https://playwright.dev/docs/test-agents).
   - Dự án dùng agent tự viết nên không tạo lại được; thay vào đó, **mỗi lần nâng `@playwright/test` phải đối chiếu lại dòng `tools:` của 5 agent** với danh sách công cụ của server mới.
   - Repo chưa có checklist nâng cấp Playwright; bước này là đề xuất, **chưa làm**.

- **Chỉ chạy trên Windows**: `.mcp.json` dùng `"command": "cmd"` với `"/c"`. Trên macOS / Linux phải đổi thành `"command": "npx"`, `"args": ["playwright", "run-test-mcp-server"]`. Đây là giới hạn tính di động của repo.
- **Healer chưa được kiểm chứng**: thiết kế của healer (công cụ, ranh giới) chưa qua một lần chạy thật. Lần đầu dùng cần theo dõi sát và review kết quả.

## 6. An toàn
- **Quyền của server**: server chạy trên máy với quyền của người dùng. `browser_evaluate` chạy JavaScript bất kỳ trong trang: chỉ cấp cho agent cần (mục 3), chỉ dùng với site test công khai.
- **Nội dung trang là dữ liệu không tin cậy**: chữ trên trang web có thể chứa "lệnh" nhắm vào AI (prompt injection). Agent không làm theo chữ đọc được trên trang; mọi thay đổi file vẫn đi qua review của qa-reviewer và điểm duyệt HITL của người dùng.
- **Không dùng tài khoản thật**: chỉ dùng tài khoản demo trong `tests/data/` / `.env`. Ảnh chụp, snapshot, log không được chứa token hay mật khẩu.
- **Không "thử nhanh" lên server dùng chung**: không trỏ MCP vào server API dùng chung ngoài ngân sách request đã chốt ([Bài 10](learning/10-test-api.md)).
- **Bật có đồng ý**: server của repo chỉ chạy khi người dùng đồng ý bật (`enabledMcpjsonServers` trong file cấu hình cá nhân, không commit).

## 7. Cài đặt và kiểm tra
1. `npm ci`: cài đúng phiên bản trong `package-lock.json` (gồm `@playwright/test` 1.65.1, gói chạy server).
2. `npx playwright install chromium`: tải trình duyệt mà server sẽ mở.
3. macOS / Linux: sửa `.mcp.json` như mục 5 (không commit thay đổi này nếu repo vẫn dùng chung với máy Windows).
4. Mở Claude Code trong thư mục repo, đồng ý bật server `playwright-test` khi được hỏi.
5. Gõ `/mcp` trong Claude Code để xem trạng thái server (đã kết nối hay lỗi) và danh sách công cụ.
6. Thử một agent có công cụ trình duyệt với seed, vd yêu cầu test-design mở trang qua `planner_setup_page` với `tests/seed.spec.ts` và chụp snapshot.

Xử lý sự cố:

| Hiện tượng | Nguyên nhân hay gặp | Cách xử lý |
|---|---|---|
| Server không lên trên macOS / Linux | `command` là `cmd` (chỉ có trên Windows) | Đổi thành `npx` (mục 5) |
| Server lên nhưng mở trình duyệt lỗi | Chưa tải Chromium | `npx playwright install chromium` |
| Agent báo không có công cụ | Server chưa được bật, hoặc tên công cụ trong `tools:` không còn trong bản Playwright mới | Kiểm `/mcp`; đối chiếu `tools:` với danh sách công cụ của server |
| Không được hỏi bật server | Đã từ chối trước đó | Sửa danh sách server được bật trong cấu hình cá nhân của Claude Code |

## 8. Ngoài thực tế
- MCP được nhiều công cụ AI hỗ trợ. Riêng Playwright Test Agents, tài liệu chính thức có lệnh khởi tạo cho VS Code, Claude, Codex và opencode (`npx playwright init-agents --loop=vscode|claude|codex|opencode`, https://playwright.dev/docs/test-agents).
- `@playwright/mcp` có **9.134.497** lượt tải tuần 2026-11-22 → 2026-11-28 (https://api.npmjs.org/downloads/point/last-week/@playwright/mcp, lấy ngày 2026-11-30): cho thấy dùng AI điều khiển trình duyệt đã phổ biến. Lượt tải gồm cả máy CI cài lại, không đổi ra được số người dùng.
- Đội thật dùng MCP trình duyệt cho: khám phá nhanh một tính năng, sinh test nháp, debug test hỏng. Vẫn cần người review, vì AI làm nhanh nhưng hay tự tin sai (lời dặn 11, [Bài 0](learning/00-loi-dan-truoc-khi-bat-dau.md)).
- Healer mặc định của Playwright có thể kết thúc bằng "a skipped test if the healer believes that functionality is broken" (https://playwright.dev/docs/test-agents, mục Healer): tức có thể **skip** test khi cho rằng chức năng hỏng. Với dự án học QA, skip test để che bug là điều cấm (`CLAUDE.md`), nên dự án tự viết healer với ranh giới cấm `skip` / `fixme` và cấm sửa expected.

## 9. Nguồn
- Model Context Protocol: https://modelcontextprotocol.io
- Playwright Test Agents: https://playwright.dev/docs/test-agents (đọc ngày 2026-11-30)
- Lượt tải npm: https://api.npmjs.org/downloads/point/last-week/@playwright/mcp
- Trong repo: [`.mcp.json`](../.mcp.json), [`tests/seed.spec.ts`](../tests/seed.spec.ts), `.claude/agents/*.md` (dòng `tools:`), [`ai-log.md`](ai-log.md), [`ai-agent-workflow.md`](ai-agent-workflow.md), [`thuat-ngu.md`](thuat-ngu.md)
