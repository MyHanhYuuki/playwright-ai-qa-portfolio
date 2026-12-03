# Thuật ngữ

Bảng tra nhanh các thuật ngữ dùng trong dự án, sắp xếp theo nhóm.

- **Số nhóm**: 7 (Quy trình QA, Kỹ thuật thiết kế test case, Bug, Automation và Playwright, API và máy chủ dùng chung, AI agent, Git và CI)
- **Cách đọc**: mỗi thuật ngữ có nghĩa ngắn gọn và ví dụ trong dự án

## Quy trình QA
| Thuật ngữ | Nghĩa | Ví dụ trong dự án |
|---|---|---|
| **SUT / AUT** (System/Application Under Test) | Hệ thống đang được test | SauceDemo (saucedemo.com) |
| **Requirement** | Tài liệu mô tả chức năng cần làm | `qa-runs/saucedemo-login-screen/requirement/` |
| **User story** | Yêu cầu viết dạng "Là… tôi muốn… để…" | "Là khách hàng, tôi muốn đăng nhập để mua hàng" |
| **AC** (Acceptance Criteria) | Tiêu chí nghiệm thu: điều kiện để coi chức năng là "xong" | AC-3: bỏ trống thì báo lỗi |
| **Testable** | Đo lường được, kiểm tra được pass/fail | "Báo lỗi phù hợp" là **không** testable |
| **Spec review** | Review requirement để tìm chỗ thiếu, mơ hồ | `spec-review.md` |
| **Test Viewpoint** (TVP) | Góc nhìn cần kiểm tra ("test cái gì") | TVP-006: các tổ hợp ô trống |
| **Test case** (TC) | Cách kiểm tra cụ thể: bước, dữ liệu, kết quả mong đợi | TC-001 |
| **Test data** (TD) | Dữ liệu dùng để test | `tests/data/users.ts` |
| **Expected / Actual** | Kết quả mong đợi / kết quả thực tế | Expected "Swag Labs", Actual "Example Domain" |
| **Oracle** | Cách biết kết quả nào là đúng / sai. Oracle tốt phải **phân biệt được** đúng và sai (có đối chứng), nếu không test luôn xanh hoặc luôn đỏ vô nghĩa | Kiểm class `error` thay vì `input_error` (ai-log #14); body rỗng thật 0 byte (ai-log #17) |
| **Exploratory testing** | Vừa khám phá vừa thiết kế vừa chạy test, dựa trên quan sát | Bài 2: 19 quan sát O-01 → O-19 |
| **Happy path** | Luồng thành công, bình thường nhất | `standard_user` đăng nhập đúng |
| **Negative test** | Test với dữ liệu hoặc thao tác sai | Sai mật khẩu |
| **Smoke test** | Bộ test nhỏ kiểm tra hệ thống "còn sống", chạy trước tiên | `npm run test:smoke`; CI của PR chỉ chạy 16 test web `@smoke` (Bài 11) |
| **Shift-left** | Đưa việc kiểm tra về **sớm** hơn trong quy trình (lúc phân tích, lúc viết code), vì lỗi tìm càng sớm càng rẻ | Spec review trước khi viết test; lint ngay khi viết code test |
| **Regression test** | Chạy lại test cũ để chắc thay đổi mới không làm hỏng cái cũ | Toàn bộ suite chạy trên CI |
| **Test Plan** | Kế hoạch kiểm thử: mục tiêu, phạm vi, cách làm, tiêu chí xong, rủi ro | [`ke-hoach-kiem-thu.md`](ke-hoach-kiem-thu.md) |
| **Exit criteria** | Tiêu chí kết thúc: khi nào coi là test xong (quy trình) và sản phẩm đủ điều kiện phát hành (chất lượng) | [Kế hoạch kiểm thử §7](ke-hoach-kiem-thu.md#7-tiêu-chí-bắt-đầu-kết-thúc-tạm-dừng): 2 nhóm, báo riêng trạng thái từng nhóm |
| **RTM** (Requirement Traceability Matrix) | Ma trận truy vết: requirement → AC → TC → kết quả → bug | `rtm-report.html` |
| **Q&A sheet** | Phiếu hỏi đáp: câu hỏi và câu trả lời nằm chung một file, có trạng thái Open/Answered | `qa-runs/saucedemo-login-screen/q-and-a.md` |
| **Known issue (BUG-xx)** | Bug đã biết, thấy từ lúc phân tích (trước khi chạy test). Đánh số `BUG-01`, `BUG-02`… Test phải bắt được | `known-issues.md` |
| **Peer review** (review chéo) | Người khác (hoặc agent khác) soát lại kết quả trước khi đi tiếp | Agent `qa-reviewer` |
| **Scope in / out** | Trong / ngoài phạm vi test. Ghi cả mục ngoài phạm vi để biết là đã cân nhắc | Cột `scope` trong `viewpoint.csv` |
| **Coverage** | Độ phủ: bao nhiêu % yêu cầu đã có test case. Khác với tỉ lệ đạt: độ phủ không cần TC pass | Dự án dùng 2 chỉ số: **AC covered** = AC có ≥ 1 TC (34/34); **AC met** = mọi TC của AC đều đạt (7/34) |

## Kỹ thuật thiết kế test case
| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **EP** (Equivalence Partitioning, phân vùng tương đương) | Chia dữ liệu thành nhóm hành xử giống nhau, mỗi nhóm test 1 đại diện | Nhóm "sai mật khẩu" chỉ cần test 1 giá trị sai |
| **BVA** (Boundary Value Analysis, giá trị biên) | Test tại biên: min-1, min, max, max+1 | Ô dài tối đa 50 ký tự thì test 49, 50, 51 |
| **Decision Table** (bảng quyết định) | Liệt kê tổ hợp nhiều điều kiện và kết quả tương ứng | (Username trống/có) × (Password trống/có) |
| **State Transition** (chuyển trạng thái) | Test các chuyển trạng thái hợp lệ và không hợp lệ | Đã đăng nhập → Đăng xuất → bấm Back |
| **Error Guessing** (đoán lỗi) | Dựa kinh nghiệm đoán chỗ hay lỗi | Khoảng trắng, viết hoa, bấm 2 lần |

## Bug
| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **Bug / Defect** | Hệ thống hoạt động khác với yêu cầu | Ô Username bị tô đỏ khi chỉ thiếu Password |
| **Failure / Symptom** (triệu chứng) | Điều **nhìn thấy** sai khi chạy (ISTQB: failure). Thường chưa chỉ ra chỗ hỏng thật | `error_user` mất mô tả sản phẩm, console báo `This component failed to render!` (SD-102 BUG-21) |
| **Root cause** (nguyên nhân gốc) | Lý do **sâu nhất** khiến lỗi được tạo ra (thiếu yêu cầu, hiểu sai, thiếu bước kiểm…). ISTQB: sai sót của người (error) → chỗ sai trong sản phẩm (defect) → biểu hiện khi chạy (failure); root cause là lý do dẫn tới error đó. Test tốt fail **càng gần chỗ sai càng tốt** để lần ra nguyên nhân nhanh | TC-028: triệu chứng "fail đúng dự kiến"; defect: assertion kiểm class luôn có sẵn; root cause: không đối chứng trước / sau khi bấm → thêm bài học L15 |
| **Severity** | Mức nghiêm trọng (QC đánh giá) | Critical / High / Medium / Low |
| **Priority** | Độ ưu tiên sửa (PO/PM quyết định) | P1 / P2 / P3 |
| **Defect triage** | Họp hoặc duyệt để phân loại bug, chốt severity và priority | HITL #3 |
| **False positive** | Báo có bug nhưng thật ra không phải bug | Script khám phá báo nhầm 3 user không đăng nhập được |
| **Reproduce** (tái hiện) | Làm lại theo các bước để thấy bug xảy ra lần nữa | "Steps to reproduce" trong bug report |

## Automation và Playwright
| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **Playwright** | Framework test tự động web của Microsoft | |
| **Locator** | Cách tìm một phần tử trên trang | `page.getByRole('button', { name: 'Login' })` |
| **Assertion** | Câu kiểm tra kết quả, sai thì test fail | `await expect(page).toHaveTitle('Swag Labs')` |
| **Web-first assertion** | Assertion tự chờ và thử lại tới khi đúng hoặc hết thời gian | `toBeVisible()`, `toHaveText()` |
| **Hard wait** (chờ cứng) | Chờ một khoảng cố định. **Không nên dùng** | `waitForTimeout(3000)` |
| **POM** (Page Object Model) | Mỗi trang web là một class chứa locator và thao tác. UI đổi thì sửa một chỗ | `tests/pages/LoginPage.ts` |
| **Fixture** | Phần chuẩn bị dùng chung cho nhiều test | Trang đã đăng nhập sẵn |
| **Headless / Headed** | Chạy trình duyệt ẩn / hiện trên màn hình | `npm run test:headed` |
| **Trace** | "Hộp đen" ghi lại từng bước, ảnh chụp, network khi test chạy | Mở bằng `npx playwright show-trace` |
| **Flaky test** | Test lúc pass lúc fail dù code không đổi | Do chờ chưa đủ, phụ thuộc thứ tự test |
| **Seed test** | Test khởi đầu để AI agent mở trình duyệt ở đúng trang | `tests/seed.spec.ts` |
| **Tag** | Nhãn để lọc test | `@smoke`, `@AC-1` |
| **Codegen** | Thao tác tay trên web, Playwright tự ghi thành code | `npx playwright codegen` |
| **`expect.soft`** | Kiểm tra "mềm": sai thì ghi lỗi nhưng test **chạy tiếp**, để một biến thể sai không che các biến thể sau | TC-040 kiểm 4 biến thể của BUG-07 trong một test |
| **`test.fail()`** | Đánh dấu test của **bug đã biết**: test fail thì CI vẫn xanh, bug được sửa thì test báo để bỏ đánh dấu. Cẩn thận: mọi lỗi (kể cả lỗi code test) đều bị coi là "fail như dự kiến" | 17 test bug của SD-102 |
| **`pageerror`** | Lỗi JavaScript **không được bắt** trên trang. Playwright nghe bằng `page.on('pageerror')`, khác với thông báo console (`page.on('console')`). DevTools hiện cả hai ở tab Console | BUG-13: `Failed to add item to the cart.` |
| **`timezoneId`** (múi giờ giả lập) | Cho trình duyệt của test chạy ở một múi giờ chọn trước, bất kể máy đang ở đâu. Cần khi test ngày giờ: CI chạy UTC nên giờ địa phương và UTC trùng nhau, không phân biệt được | `test.use({ timezoneId: 'Asia/Ho_Chi_Minh' })` (SD-103 TC-034) |
| **CPU throttling** (giả lập máy chậm) | Làm trình duyệt chạy chậm đi n lần để tái hiện lỗi chỉ lộ trên máy CI yếu (chờ thiếu, đọc trang cũ) | `npm run test:stability -- <feature> --official 10 --cpu 4` |
| **Static analysis** (kiểm tra tĩnh) | Kiểm code bằng cách **đọc**, không chạy. Nhanh (vài giây) nhưng chỉ thấy được mẫu code, không thấy hành vi | `npm run typecheck`, `npm run lint` |
| **Lint / ESLint** | Lint: kiểm tra tĩnh theo một bộ **luật**, mỗi luật mô tả một mẫu code nguy hiểm. ESLint là công cụ lint thông dụng cho JavaScript / TypeScript | `eslint.config.mjs`: 13 luật, vd thiếu `await`, `waitForTimeout`, `test.only` ([Bài 11](learning/11-eslint-ci-va-hoan-thien.md)) |
| **Typecheck** (kiểm kiểu) | Kiểm tra tĩnh về **kiểu dữ liệu**: biến có tồn tại, hàm gọi đúng tham số. Playwright chạy TypeScript mà không kiểm kiểu | `npm run typecheck` (= `tsc --noEmit`) |
| **False positive của công cụ** | Công cụ (lint, script kiểm) báo vi phạm nhưng code thật ra đúng. Tắt đúng chỗ đó, kèm lý do | `eslint-disable-next-line playwright/valid-expect -- wrapper Proxy …` |

## API và máy chủ dùng chung
| Thuật ngữ | Nghĩa | Ví dụ trong dự án |
|---|---|---|
| **REST API** | Cách hai phần mềm nói chuyện qua HTTP: gửi request (method + đường dẫn + header + body), nhận response (mã + header + body) | Restful Booker: `POST /booking`, `GET /booking/:id` |
| **Mã trạng thái HTTP** (status code) | Con số server trả về cho biết kết quả: 2xx thành công, 4xx client gửi sai, 5xx server hỏng | Thiếu trường phải 400, thực tế 500 (BUG-41) |
| **Header `Content-Type` / `Accept`** | `Content-Type`: định dạng body mình gửi lên; `Accept`: định dạng mình muốn nhận về | `Accept: application/json`; không gửi `Accept` thì trả 418 (BUG-60) |
| **Content negotiation** (thương lượng định dạng) | Client và server thỏa thuận định dạng dữ liệu qua header `Accept` / `Content-Type`; định dạng không hỗ trợ thì phải từ chối rõ ràng (406 / 415) | AC-8 của RB-102: JSON hoặc XML |
| **Token** | Chuỗi server cấp sau khi đăng nhập, gửi kèm các request sau để chứng minh quyền | `Cookie: token=<token>` cho `PUT` / `PATCH` / `DELETE` |
| **Idempotent** | Gọi một thao tác nhiều lần để lại **cùng trạng thái ở server** như gọi một lần (mã trả về lần sau có thể khác: `DELETE` lần 2 → 404). `GET`, `PUT`, `DELETE` nên idempotent, `POST` thường không | `POST /booking` 2 lần tạo 2 booking; `DELETE` lần 2 vào booking đã xóa phải 404 (hiện 405, BUG-52) |
| **Rate limit / ngân sách request** | Giới hạn số request trong một khoảng thời gian: server áp lên client, hoặc **mình tự đặt** để không làm phiền máy chủ dùng chung | Tối đa 30 lần đăng nhập sai mỗi ngày UTC (TD-27); RB-102 khoảng 889 request mỗi lần chạy mặc định |
| **Máy chủ dùng chung** (shared environment) | Môi trường mà người khác cũng ghi dữ liệu và có thể bị đặt lại bất kỳ lúc nào: chỉ đụng dữ liệu mình tạo | Restful Booker đặt lại dữ liệu khoảng 10 phút một lần |
| **Kiểm chủ sở hữu** (owner check) | `GET` đối tượng rồi so tên / mã riêng của lần chạy **ngay trước** khi sửa hoặc xóa, để chắc đó là dữ liệu của mình | `firstname = QA-RB102-<RUN>` (bài học L17) |
| **Sổ lần chạy** (ledger) | Danh sách mọi dữ liệu test đã tạo trên server, để teardown dọn hết sau khi chạy | 159 booking trong sổ của lần chạy chính thức RB-102 |
| **Teardown** | Bước dọn dẹp chạy sau cùng, dù test đỏ hay xanh | Project `api-teardown` quét sổ lần chạy |
| **Stub** (server giả) | Chương trình nhỏ giả làm server thật để thử test mà không gửi gì lên server công khai | Reviewer kiểm đột biến cổng cứng bằng stub: 0 request ra ngoài |
| **Body rỗng thật** | Body dài 0 byte, khác chuỗi `""` (2 byte) hay JSON rỗng `{}`: server có thể xử lý khác nhau | `Buffer.alloc(0)` ở TC-023 RB-102 (ai-log #17) |

## AI agent
| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **AI agent** | AI được giao vai trò cụ thể, có công cụ riêng, tự làm nhiều bước | `test-design`, `healer` |
| **Orchestrator** | Thành phần điều phối, gọi các agent theo thứ tự | `/qa-orchestrator` |
| **HITL** (Human-in-the-loop) | Điểm quy trình tự động dừng lại để người duyệt | HITL #1, #2, #3 |
| **MCP** (Model Context Protocol) | Chuẩn mở để AI dùng công cụ bên ngoài, giống "cổng cắm" chung. **Client** (AI, vd Claude Code) gọi công cụ; **server** làm thật rồi trả kết quả dạng chữ. Chi tiết: [`mcp.md`](mcp.md) | Server `playwright-test` (`.mcp.json`): agent mở trình duyệt, chụp snapshot, bấm, gõ |
| **Least privilege** (quyền tối thiểu) | Chỉ cấp cho mỗi người / agent đúng quyền cần cho việc của mình, không hơn | test-impl và executor không có công cụ trình duyệt; chỉ healer được chạy test qua MCP |
| **Prompt injection** | Chữ trong dữ liệu (trang web, file) cố ra "lệnh" cho AI. AI phải coi nội dung đó là dữ liệu, không làm theo | Nội dung trang web đọc qua MCP là dữ liệu không tin cậy ([`mcp.md`](mcp.md) §6) |
| **Triage** | Phân loại test fail: flaky / script-issue / real-bug | `triage.md` |
| **Script-issue** | Test fail do code test sai, không phải web lỗi | Locator sai, chờ chưa đủ |
| **Real-bug** | Test fail do web hoạt động sai so với yêu cầu | |
| **Self-healing** | Tự sửa test khi UI thay đổi | Agent `healer` |

## Git và CI
| Thuật ngữ | Nghĩa | Ví dụ |
|---|---|---|
| **Repository** (repo) | Kho chứa mã nguồn và lịch sử thay đổi | `playwright-ai-qa-portfolio` |
| **Commit** | Một lần lưu thay đổi kèm mô tả | `docs: add lesson 0` |
| **Push** | Đẩy commit từ máy lên GitHub | |
| **Conventional Commits** | Quy ước đặt tên commit: `feat:`, `fix:`, `test:`, `docs:`, `ci:`, `chore:` | |
| **CI** (Continuous Integration) | Tự động chạy test mỗi khi push code | GitHub Actions |
| **Cache** (trong CI) | Lưu lại thứ đã tải để lần sau không tải lại | Cache Chromium: CI từ 11 phút xuống 36 giây |
| **Badge** | Huy hiệu trên README hiển thị trạng thái CI | ![badge](https://img.shields.io/badge/tests-passing-brightgreen) |
| **Environment variable** (biến môi trường) | Giá trị cấu hình đặt bên ngoài code | `BASE_URL`, `SAUCE_PASSWORD` (`.env.example`) |
| **Branch** (nhánh) | Một dòng phát triển riêng, làm xong mới gộp vào `main` | `feat/checkout-sd103` |
| **Pull Request** (PR) | Đề nghị gộp một nhánh vào `main`: có mô tả, CI chạy thử, người duyệt xem trước khi gộp | PR #1 (Bài 9) |
| **Merge commit** | Kiểu gộp giữ nguyên mọi commit của nhánh và thêm 1 commit "gộp". Khác **squash** (dồn hết thành 1 commit) | Bài 9 giữ 11 commit |
| **Sharding** (chia job) | Chia bộ test cho nhiều máy CI chạy song song, mỗi máy một phần, để rút ngắn thời gian | `npx playwright test --shard=1/2` |
| **Docker / image / container** | Docker đóng gói sẵn ứng dụng cùng môi trường của nó, chạy giống nhau ở mọi máy. Bản đóng gói là **image**; một lần chạy image là **container** | Image `mwinteringham/restfulbooker`: Restful Booker cục bộ |
| **Digest** (của image) | "Dấu vân tay" `sha256:…` của nội dung image: cùng digest là cùng nội dung. Khác **tag** (vd `latest`) là nhãn có thể chuyển sang bản mới bất kỳ lúc nào | Workflow ghim `RB_IMAGE: …restfulbooker@sha256:a87ae093…` |
| **Service container** | Container dựng trong lần chạy CI để cung cấp một dịch vụ cho test (database, API), chạy xong là bỏ. GitHub Actions có khóa `services:`; dự án tự chạy `docker run` trong một bước và chờ `/ping` | Job `api-smoke`: Restful Booker cục bộ, PR gửi 0 request lên server dùng chung |
| **Supply chain** (chuỗi cung ứng phần mềm) | Mọi gói mình cài và mọi gói chúng kéo theo. Rủi ro: gói quá mới (có thể bị chiếm quyền, chưa ai kịp phát hiện lỗi) và gói có lỗ hổng đã biết | Quy tắc chọn bản ≥ 2 tuần, ngoại lệ `typescript-eslint` 8.74.0 vì lỗ hổng (Bài 11 §6) |
| **`npm ci`** | Cài **đúng** phiên bản ghi trong `package-lock.json`, không tự nâng bản. Dùng trên CI | Bước "Install dependencies" của workflow |
