# Tổng quan dự án: Playwright AI QA Portfolio

> Tài liệu giới thiệu dự án, kiêm **Test Plan rút gọn**. Đọc file này đầu tiên.
> Cập nhật lần cuối: 2026-11-29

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

## 4. Công cụ và ngôn ngữ
| Hạng mục | Công cụ | Ghi chú |
|---|---|---|
| Framework test | **Playwright Test 1.65** | UI và API test |
| Ngôn ngữ | **TypeScript** | Chạy trên Node.js |
| Trình duyệt | Chromium | Firefox/WebKit bổ sung sau |
| AI agent | **Claude Code** + 6 agent tự định nghĩa (gồm bug-reporter) + 1 agent review | `.claude/agents/` |
| Cầu nối AI ↔ trình duyệt | **Playwright MCP** | Agent thao tác trên web thật |
| Quản lý mã nguồn | Git + GitHub | |
| CI | **GitHub Actions** | Tự chạy test mỗi lần push |
| IDE | VS Code + extension Playwright Test | |
| Tài liệu | Markdown, CSV, HTML | Test case dạng CSV mở được bằng Excel |

## 5. Phạm vi
- **Trong phạm vi**: kiểm thử chức năng (functional), dữ liệu đúng/sai/biên, luồng end-to-end, kiểm soát truy cập, API.
- **Ngoài phạm vi**: kiểm thử hiệu năng, bảo mật chuyên sâu, kiểm thử trên mobile thật. Các mục này chỉ ghi nhận quan sát, không đánh pass/fail.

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
| 10 | Test API: Restful Booker (cả pipeline, 2 feature: RB-101 `restful-booker-auth-api`, RB-102 `restful-booker-booking-api`) | `qa-runs/restful-booker-*-api/`: 99 TC (30 + 69), 24 bug (BUG-37 → BUG-60), RTM, evidence + tái hiện độc lập; `tests/api` (client đếm request, che token, sổ lần chạy, kiểm reset 3 dấu hiệu, ngân sách đăng nhập sai, teardown), `npm run check:docs`; [bài 10](learning/10-test-api.md) | ✅ Xong (19 lượt review đã xử lý; nhánh `feat/bai10-restful-booker-api`, chưa gộp vào `main`) |
| 11 | Hoàn thiện CI, README, tổng kết | Báo cáo tổng kết | ⏳ |

## 8. Sản phẩm bàn giao
- **Tài liệu QA** cho mỗi chức năng (`qa-runs/<feature>/`): requirement, spec review, viewpoint, test case, triage, bug report, RTM.
- **Code test automation** (`tests/`): Page Object, spec, test data.
- **CI** tự động chạy và lưu báo cáo HTML sau mỗi lần push.
- **Ghi chú học tập** (`docs/learning/`): giải thích từng bước bằng tiếng Việt. Kèm [bảng thuật ngữ](thuat-ngu.md).
- **Nhật ký dùng AI** ([`docs/ai-log.md`](ai-log.md)): AI làm gì, sai ở đâu, người kiểm soát thế nào.

## 9. Kết quả đạt được sau dự án
| Nhóm | Kỹ năng |
|---|---|
| Tư duy QA | Review requirement, thiết kế test case bằng các kỹ thuật chuẩn, viết bug report, truy vết RTM |
| Automation | Playwright + TypeScript, Page Object Model, locator ổn định, xử lý test chập chờn, test API |
| AI trong kiểm thử | Thiết kế pipeline AI agent, dùng Playwright MCP, kiểm soát và duyệt kết quả AI |
| DevOps cơ bản | Git, GitHub, CI với GitHub Actions, tối ưu thời gian chạy |

## 10. Tiêu chí hoàn thành
- 100% AC có ít nhất 1 test case. Mỗi test case truy vết được về AC.
- Mọi test case `automatable` đã có code, và hoặc **pass**, hoặc **fail kèm bug report đã duyệt**.
- Không còn test chập chờn chưa rõ nguyên nhân.
- CI xanh, thời gian chạy dưới 2 phút.

## 11. Rủi ro và cách xử lý
| Rủi ro | Cách xử lý |
|---|---|
| Web demo thay đổi giao diện hoặc tạm ngưng | Locator ổn định, healer sửa script, chạy lại sau |
| AI sinh kết quả sai nhưng trông hợp lý | 3 điểm người duyệt (HITL). Người thực hiện tự kiểm tra lại mọi kết quả AI |
| Test chập chờn do mạng | Chờ theo điều kiện, retry chỉ trên CI, phân loại flaky riêng |
| Chi phí token AI | Làm theo từng chức năng nhỏ, không chạy lại cả pipeline khi không cần |

## 12. Số liệu nổi bật (cập nhật dần)
| Chỉ số | Giá trị |
|---|---|
| Thời gian CI | 11 phút 8 giây → 36 giây ở lần đo đầu. Lần sau 5,5 phút do bước apt của Ubuntu không ổn định. **Đo lại và xử lý ở Bài 10** (dùng Docker image Playwright) |
| Đăng nhập: phân tích yêu cầu | 7 AC, 25 quan sát, 25 viewpoint (20 trong phạm vi), 14 câu hỏi, 6 đề xuất cải tiến |
| Đăng nhập: bug phát hiện sớm (trước khi chạy test) | 4, trong đó 1 lỗi bảo mật: vượt đăng nhập bằng cookie tự tạo |
| Đăng nhập: test case | 33 TC, phủ 20/20 viewpoint, 7/7 AC |
| Đăng nhập: code test | 33 test (POM: 2 Page Object, 3 fixture gồm evidence), 5 test smoke (+1 seed = 6 khi chạy `test:smoke`) |
| Đăng nhập: kết quả chạy | 31 Passed + 2 Failed (bug đã biết, fail đúng chỗ), 0 chập chờn (chạy lặp 66/66). Lần chạy mới nhất `run-20261124-184137`: 17,9 giây |
| Đăng nhập: RTM | 7/7 AC có test case, 5/7 AC đạt, 2 bug đang mở (1 High bảo mật, 1 Low giao diện) |
| Sản phẩm + giỏ: phân tích yêu cầu | 7 AC, 36 quan sát, ma trận 6 tài khoản × 3 trang, 45 viewpoint (36 trong phạm vi), 14 câu hỏi, 8 đề xuất cải tiến, tổng 17 bug (BUG-05 → BUG-21) + 1 biến thể BUG-02: khám phá ban đầu thấy phần lớn, các vòng review tìm thêm BUG-20, BUG-21 và nhiều biến thể (BUG-07 chiều ghi, xóa; BUG-11 ở trang giỏ; BUG-21 mất mô tả…) |
| Sản phẩm + giỏ: test case | 46 TC (45 duyệt ở HITL #2 + TC-046 cho BUG-21), phủ 36/36 viewpoint trong phạm vi, 7/7 AC |
| Sản phẩm + giỏ: code test | 46 test, 4 Page Object (AppPage dùng chung + 3 màn hình), tag theo màn hình `@list` / `@detail` / `@cart`; script tái hiện độc lập riêng (`npm run repro`) |
| Sản phẩm + giỏ: kết quả chạy | 29 Passed + 17 Failed (bug đã biết, fail đúng chỗ), 0 chập chờn (chạy lặp 92/92). Lần chạy `run-20261125-150817`: 84 giây |
| Sản phẩm + giỏ: bug report | 17 bug: 1 Critical (sai giá), 7 High (gồm 2 bảo mật), 5 Medium, 4 Low; BUG-17 chỉ ghi nhận (hiệu năng). Tái hiện độc lập 2/2 lần cho mọi bug |
| Sản phẩm + giỏ: RTM | 7/7 AC có test case, 0/7 AC đạt (AC nào cũng có bug), 17 bug đang mở |
| Thanh toán: phân tích yêu cầu | 7 AC, 47 quan sát, ma trận 5 tài khoản × 3 trang, 58 viewpoint (47 trong phạm vi), 14 câu hỏi, 11 đề xuất cải tiến, 15 bug mới (BUG-22 → BUG-36) + 6 biến thể bug cũ (BUG-02, 05, 07, 11, 16, 19) + biến thể BUG-03 chỉ ghi nhận (hiệu năng, chưa có AC) |
| Thanh toán: test case | 53 TC, phủ 47/47 viewpoint trong phạm vi, 7/7 AC; 1 TC bán tự động (biên nhận PDF: bước đọc bằng mắt làm tay) |
| Thanh toán: code test | 53 test, 3 Page Object mới, quét 120 giỏ (63 tổ hợp: 6 giỏ 1 sản phẩm + 57 giỏ nhiều sản phẩm × 2 thứ tự) cho số tiền; đọc chữ trong PDF; chạy theo múi giờ khác UTC; hàm đo bố cục dùng chung với SD-102 (`tests/utils/layout.ts`) |
| Thanh toán: kết quả chạy | 31 Passed + 22 Failed (bug đã biết, fail đúng chỗ), 0 chập chờn (chạy lặp 106/106). Lần chạy `run-20261126-143604`: 126 giây (9 worker); cộng dồn 12,2 phút (CI 1 worker) → giới hạn job CI nâng lên 30 phút |
| Thanh toán: bug report | 21 bug: 8 High (gồm BUG-29 tính gấp đôi tiền, Critical nếu là hệ thống thật; 2 bảo mật / dữ liệu: cookie tự tạo, giỏ của người trước), 7 Medium, 6 Low. Tái hiện độc lập 2/2 lần cho mọi bug |
| Thanh toán: RTM | 7/7 AC có test case, 0/7 AC đạt, 21 bug đang mở |
| Thời gian CI sau Bài 9 | PR #1 (2026-11-26): 133 test đúng dự kiến, 0 chập chờn; chạy test 15,3 phút, cả job 16 phút 9 giây (1 worker, giới hạn 30 phút; ước lượng trước là ~21 phút). Rút ngắn: Bài 11 |
| API (Restful Booker): test case | 99 TC: RB-101 30 TC (5 AC, 31 viewpoint trong phạm vi), RB-102 69 TC (8 AC, 56 viewpoint trong phạm vi); 2 TC `@full` tốn nhiều request (TC-013, TC-067) |
| API: code test | 30 + 69 test, mỗi feature một lần chạy kèm 1 teardown (project `api`: không mở trình duyệt, `retries: 0`, 1 worker); 4 file hạ tầng `tests/api` + `tests/fixtures/api.ts`; mẫu 5 bước cho bug đã biết (bài học L18); script tái hiện độc lập `tests/repro/restful-booker-*.repro.ts` |
| API: kết quả chạy chính thức | RB-101 `run-20261128-051405`: 17 Passed + 13 Failed (bug đã biết, fail đúng chỗ), 71,4 giây, 141 request + 1 teardown, 30 lần đăng nhập sai (hết ngân sách TD-27). RB-102 `run-20261128-052139`: 34 Passed + 35 Failed (bug đã biết), 390,6 giây, 962 request + 15 teardown (ước lượng trước: ~864). Tổng 1119 request; 0 chập chờn, 0 `env-reset`, dọn sót 0 (sổ 8 + 159 booking) |
| API: bug report | 24 bug: High 6, Medium 9, Low 9 (RB-101: 2 Medium + 2 Low, gồm BUG-37 đăng nhập sai trả 200 và BUG-40 phục vụ HTTP thường không HSTS; RB-102: 6 High gồm BUG-42 `depositpaid = false` lưu thành `true`, BUG-51 `bookingid` trong body làm mất booking gốc) |
| API: tái hiện độc lập | RB-102: 20/20 bug tái hiện 2/2 lần, theo README hiện có 894 request (đợt A 466 + đợt B 428; tải thực tế lớn hơn vì chạy lại, ai-log #21), tạo và xóa 116 booking, sót 0. RB-101: 1/1 cho request đăng nhập sai (ngân sách), 20 request, 8 lần đăng nhập sai |
| API: RTM | RB-101: 5/5 AC có TC, 1/5 AC đạt, 4 bug mở. RB-102: 8/8 AC có TC, 1/8 AC đạt, 20 bug mở |
| API: review và kiểm tự động | 12 file review, 21 lượt (RB-101: 11, RB-102: 10); bài học mới L17 → L20 (dữ liệu dùng chung, `test.fail()` che phần đang đúng, chạy thử ghi đè evidence, CRLF + mong đợi hẹp hơn Q&A); `npm run check:docs` (8 kiểm tra) chạy trước mỗi lượt review |
