# Kế hoạch kiểm thử và họp khởi động (Test kickoff)

Kế hoạch kiểm thử: test cái gì, bằng cách nào, tiêu chí bắt đầu / dừng, ai quyết.

- **Phiên bản**: 1.0 · 2026-11-30
- **Người duyệt**: MyHanhYuuki (QA lead) · **Trạng thái**: bản nháp, chờ người duyệt
- **Phạm vi**: SauceDemo, Restful Booker (đã test); The Internet (dự kiến)
- **Khung**: ISO/IEC/IEEE 29119-3 (mẫu Test Plan), rút gọn
- **Liên quan**: [bảng thuật ngữ](thuat-ngu.md) · [tổng quan dự án](tong-quan-du-an.md)

## 1. Bối cảnh và mục tiêu kiểm thử
**Bối cảnh.** Hệ thống được test là web demo và API demo công khai, có bug cố ý. Không có đội phát triển hay Product Owner (PO) thật: requirement do QA lead viết thành ticket (SD-1xx, RB-1xx), câu hỏi làm rõ do QA lead trả lời. Công việc kiểm thử do pipeline AI agent thực hiện, người duyệt ở 3 điểm (HITL: human in the loop, tức người quyết định trước khi đi tiếp).

**Mục tiêu kiểm thử.**
1. Kiểm chứng từng tiêu chí chấp nhận (AC, acceptance criteria) bằng test case truy vết được hai chiều (AC → test case → kết quả → bug, và ngược lại).
2. Tìm bug, báo bug kèm bằng chứng và tái hiện độc lập (script riêng, không dùng code test).
3. Tự động hóa mọi test case tự động được; chạy lặp lại được trên CI.
4. Không gây hại cho hệ thống dùng chung: dữ liệu riêng, dọn dẹp, ngân sách request.
5. Mọi kết quả do AI tạo ra đều được kiểm chứng (review độc lập + người duyệt) trước khi dùng.

## 2. Hệ thống được test và tính năng
| Hệ thống | Tính năng | Mã feature (ticket) | Màn hình / endpoint | Trạng thái |
|---|---|---|---|---|
| [SauceDemo](https://www.saucedemo.com) (web bán hàng) | Đăng nhập | `saucedemo-login-screen` (SD-101) | Trang đăng nhập; vào trang bên trong khi chưa đăng nhập; đăng xuất | Đã test (Bài 2 → 7) |
| SauceDemo | Sản phẩm, chi tiết, giỏ hàng | `saucedemo-products-cart-screen` (SD-102) | Products, chi tiết sản phẩm, giỏ hàng | Đã test (Bài 8) |
| SauceDemo | Thanh toán | `saucedemo-checkout-screen` (SD-103) | Checkout: Your Information, Overview, Complete; biên nhận PDF | Đã test (Bài 9) |
| [Restful Booker](https://restful-booker.herokuapp.com) (REST API) | Xác thực và kiểm tra hệ thống | `restful-booker-auth-api` (RB-101) | `POST /auth`, `GET /ping` | Đã test (Bài 10) |
| Restful Booker | Quản lý đặt phòng | `restful-booker-booking-api` (RB-102) | `GET /booking` (lọc `firstname`, `lastname`, `checkin`, `checkout`), `POST /booking`, `GET` / `PUT` / `PATCH` / `DELETE /booking/:id` | Đã test (Bài 10) |
| [The Internet](https://the-internet.herokuapp.com) (web) | iframe, alert, upload, nội dung động | Đề xuất `the-internet-<trang>-screen`, ticket chưa đặt | Chưa chọn trang cụ thể | Dự kiến, chưa bắt đầu |

### 2.1 SauceDemo
- 6 tài khoản demo công khai: `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user` ([tests/data/users.ts](../tests/data/users.ts)). Mỗi tài khoản đặc biệt có hành vi lỗi riêng, nên kế hoạch dùng **ma trận tài khoản × trang** cho SD-102 và SD-103.
- Giỏ hàng lưu ở `localStorage`, phiên đăng nhập ở cookie `session-username`: hai điểm rủi ro về trạng thái và kiểm soát truy cập.

### 2.2 Restful Booker
- Máy chủ công khai **dùng chung** với người khác, tự đặt lại dữ liệu khoảng 10 phút một lần, có thể ngủ hoặc trả 503. Kế hoạch coi đây là ràng buộc chính: dữ liệu riêng, không dùng `retries`, ngân sách request (mục 6).
- Từ Bài 11 có bản cục bộ chạy bằng Docker cho smoke của PR (mục 6).

### 2.3 The Internet (dự kiến)
- Mục đích: luyện các tình huống khó của UI (khung iframe, hộp thoại của trình duyệt, tải file lên, nội dung thay đổi theo lần tải).
- Trang này không có ticket: trước khi test phải viết `requirement.md` có AC cho từng trang được chọn (tiêu chí bắt đầu, mục 7).
- Mã bug bắt đầu từ **BUG-61** (quy ước đánh số chung cả repo, [CLAUDE.md](../CLAUDE.md)).

## 3. Phân tích rủi ro và chiến lược theo tính năng

- Rủi ro = **khả năng xảy ra (K, 1 – 3) × mức ảnh hưởng (A, 1 – 3)**, chấm riêng cho từng tính năng, có ghi lý do (bảng "Chấm rủi ro" dưới đây).
- Với SauceDemo và Restful Booker, mức rủi ro được **đánh giá hồi cứu khi viết tài liệu này** (Bài 11). Lúc test, dự án chưa ghi mức rủi ro riêng cho từng tính năng; đây là thiếu sót của quy trình, The Internet sẽ chấm rủi ro trước khi thiết kế test (phụ lục).
- Mức rủi ro **không** suy từ tỉ lệ TC `priority = high` hay từ số bug đã tìm được: cả hai là kết quả của việc test, dùng để suy ra rủi ro là suy ngược. Cột "TC high / tổng" chỉ để tham khảo.

**Thang chấm**
- **Khả năng (K)**: độ phức tạp của luồng và số trạng thái; số biến thể dữ liệu / tài khoản / định dạng; điểm yếu đã biết của loại hệ thống (phiên lưu phía trình duyệt, máy chủ dùng chung).
- **Ảnh hưởng (A)**: 3 = tiền, xác thực / kiểm soát truy cập, ghi sai hoặc mất dữ liệu; 2 = hiển thị sai làm người dùng quyết định sai, còn cách tránh; 1 = giao diện, câu chữ.
- **Mức**: K × A = 1 – 2 **Thấp**, 3 – 4 **Trung bình**, 6 – 9 **Cao**.

**Chấm rủi ro**

| Tính năng | K | A | Mức | Lý do |
|---|---|---|---|---|
| Đăng nhập (SD-101) | 2 | 3 | 6 Cao | K: 1 form 2 ô, ít trạng thái, nhưng 6 tài khoản hành xử khác nhau và phiên là cookie `session-username` đặt phía trình duyệt. A: cửa vào mọi chức năng; vượt đăng nhập là lỗi bảo mật |
| Sản phẩm, chi tiết, giỏ (SD-102) | 3 | 3 | 9 Cao | K: 6 tài khoản × 3 trang, giỏ lưu ở `localStorage` qua tải lại / đổi trang / đổi tài khoản, sắp xếp, bố cục. A: kiểm soát truy cập và dữ liệu (cookie tự tạo vào được trang trong, giỏ của người đăng nhập trước lọt sang người sau); sai giá / sai sản phẩm làm người mua chọn sai |
| Thanh toán (SD-103) | 3 | 3 | 9 Cao | K: luồng 3 bước với nhiều trạng thái (2 tab, Back, bấm 2 lần, mở thẳng URL), tính tiền trên 63 tổ hợp giỏ, PDF theo múi giờ. A: tiền và đơn hàng |
| Xác thực API (RB-101) | 2 | 3 | 6 Cao | K: 2 endpoint, ít trạng thái, nhiều định dạng body / header. A: token cấp ra mở quyền mọi thao tác ghi của RB-102 |
| Đặt phòng API (RB-102) | 3 | 3 | 9 Cao | K: 5 method, nhiều kiểu dữ liệu và định dạng (JSON, XML, urlencoded), máy chủ dùng chung bị đặt lại. A: ghi sai / mất dữ liệu mà vẫn trả 200; sửa / xóa khi không có quyền |

**Mức rủi ro quyết định gì**
- **Độ sâu test**:
  - Mức 9: phủ đủ tổ hợp khi không gian nhỏ, đủ chuyển trạng thái hợp lệ / không hợp lệ, đọc lại dữ liệu sau mọi lần ghi (SD-103 quét 63 tổ hợp giỏ; RB-102 `GET` lại sau mỗi lần ghi, ma trận 24 kiểu xác thực × 3 method).
  - Mức 6: phủ mọi phân vùng và biên của AC, ma trận tài khoản / định dạng ở phần có A = 3.
- **Priority của TC suy từ rủi ro**: TC kiểm phần có A = 3 của tính năng mức Cao là `high`; A = 2 là `medium`; còn lại `low`. Áp dụng từ The Internet.
- Với 5 feature đã test, priority do test-impl đặt cho từng TC và được duyệt ở HITL #2, chưa theo quy tắc viết sẵn; chưa rà lại theo quy tắc trên.

**Chiến lược theo tính năng**

| Tính năng | Rủi ro chính | Mức (TC high / tổng, tham khảo) | Loại test | Kỹ thuật thiết kế | Dữ liệu | Môi trường | Tự động / tay |
|---|---|---|---|---|---|---|---|
| Đăng nhập (SD-101) | Vượt đăng nhập (cookie tự tạo); tài khoản bị khóa vẫn vào; thông báo lỗi sai hoặc thiếu; đăng xuất không hết phiên | Cao, 6 (14 / 33) | Chức năng, âm tính, kiểm soát truy cập, phiên | Phân vùng tương đương (EP), bảng quyết định, chuyển trạng thái, đoán lỗi | 6 tài khoản; ô trống, khoảng trắng, sai tên / mật khẩu | Chromium, site công khai | Tự động 33 / 33 |
| Sản phẩm, chi tiết, giỏ (SD-102) | Sai giá, sai sản phẩm ở trang chi tiết; giỏ mất khi tải lại / đổi trang / đổi tài khoản; hành vi khác nhau theo tài khoản; lệch bố cục | Cao, 6 (21 / 46) | Chức năng, âm tính, ma trận tài khoản × trang, giao diện (đo bố cục) | EP, chuyển trạng thái, giá trị biên (BVA), bảng quyết định, đoán lỗi | Ma trận 6 tài khoản × 3 trang; giá chuẩn trong [products.ts](../tests/data/products.ts) | Chromium, site công khai | Tự động 46 / 46 |
| Thanh toán (SD-103) | Sai tiền (Item total, Tax, Total); đặt đơn 2 lần (2 tab, Back, bấm 2 lần); đặt giỏ của người dùng trước; vào thẳng URL bước thanh toán | Cao, 9 (24 / 53) | Chức năng, luồng end-to-end, trạng thái, kiểm soát truy cập | Quét đủ 63 tổ hợp giỏ (bài học L13), chuyển trạng thái (2 tab / Back / bấm 2 lần, bài học L14), bảng quyết định, đoán lỗi | 5 tài khoản đăng nhập được; giỏ 1 và nhiều sản phẩm; múi giờ khác UTC cho biên nhận | Chromium, site công khai | Tự động 52, bán tự động 1 (biên nhận PDF: bước đọc bằng mắt làm tay) |
| Xác thực API (RB-101) | Sai tài khoản vẫn trả 200; token cấp ra không dùng được; định dạng phản hồi sai; truyền qua HTTP thường | Cao, 6 (11 / 30) | Chức năng, âm tính, header, giao thức | EP, BVA, chuyển trạng thái, đoán lỗi | Tài khoản quản trị công khai qua biến môi trường; nhóm `@bad-login` theo ngân sách | Máy chủ công khai (lần chạy chính thức); Docker cục bộ (smoke của PR) | Tự động 30 / 30 |
| Đặt phòng API (RB-102) | Ghi dữ liệu sai mà vẫn trả 200; sửa / xóa khi không có quyền; mã HTTP sai; dữ liệu dùng chung bị người khác sửa hoặc bị đặt lại | Cao, 9 (31 / 69) | Chức năng, dữ liệu, âm tính, kiểm soát truy cập (24 kiểu xác thực × 3 method), header / định dạng | EP, BVA (giá, ngày), bảng quyết định, chuyển trạng thái, đoán lỗi; luôn `GET` lại sau khi ghi; mẫu 5 bước cho bug đã biết (bài học L18) | Booking tự tạo mỗi lần chạy, `firstname` theo lần chạy, dọn dẹp + teardown | Máy chủ công khai; Docker cục bộ | Tự động 69 / 69 (2 TC `@full` tốn nhiều request) |
| The Internet (dự kiến) | Locator không vào được iframe; hộp thoại chặn luồng; file tải lên sai; nội dung động gây test chập chờn | Chưa đánh giá (chốt ở buổi khởi động) | Chức năng, âm tính | EP, đoán lỗi; chạy lặp với CPU giả lập chậm (`--cpu 4`) cho nội dung động | Chưa xác định | Chromium, site công khai | Dự kiến tự động |

Nguồn: `test-cases.csv` (cột `priority`, `type`, `technique`, `automation_feasibility`) và `spec-review.md` mục "Phạm vi test" của từng feature, vd [SD-103](../qa-runs/saucedemo-checkout-screen/spec-review.md), [RB-102](../qa-runs/restful-booker-booking-api/spec-review.md).

## 4. Phạm vi trong và ngoài
- **Trong phạm vi**: kiểm thử chức năng (functional), dữ liệu đúng / sai / biên, luồng end-to-end, kiểm soát truy cập, API.
- **Ngoài phạm vi**: kiểm thử hiệu năng, bảo mật chuyên sâu, kiểm thử trên mobile thật. Các mục này chỉ ghi nhận quan sát, không đánh pass / fail.
- **Trình duyệt**: chỉ Chromium. Firefox, WebKit chưa làm (khung cấu hình có sẵn trong `playwright.config.ts` nhưng đang tắt).
- **Tải trên máy chủ công khai**: không test tải (load test); số request được ước lượng trước và giới hạn (mục 6).
- **Chức năng hệ thống không có**: đăng ký, quên mật khẩu (SauceDemo); thanh toán thật, email xác nhận; giao diện web của Restful Booker.
- **Theo từng feature**: điểm trong / ngoài phạm vi chi tiết nằm ở `spec-review.md` (mục "Phạm vi test") và `viewpoint.csv` (dòng `scope=out`, kèm số câu hỏi Q&A làm căn cứ), vd [SD-101](../qa-runs/saucedemo-login-screen/spec-review.md), [RB-101](../qa-runs/restful-booker-auth-api/spec-review.md).

## 5. Cách tiếp cận
- **Quy trình**: 7 bước (phân tích yêu cầu → thiết kế test case → viết code → chạy và phân loại → sửa test hỏng → bug report → RTM), qa-reviewer soát sau mỗi bước, 3 điểm HITL. Sơ đồ và phân vai: [ai-agent-workflow.md](ai-agent-workflow.md) (không vẽ lại ở đây).
- **Mức test (test level)**: kiểm thử hệ thống qua giao diện cho SauceDemo (site không có API công khai cho người test); kiểm thử ở tầng API cho Restful Booker, nơi quy tắc nghiệp vụ về dữ liệu được kiểm trực tiếp và nhanh hơn qua UI.
- **Loại test**: chức năng, âm tính (dữ liệu / thao tác sai), dữ liệu (biên, định dạng), luồng; phần phi chức năng chỉ ở mức kiểm được bằng assertion (header, giao thức, bố cục), không đo hiệu năng.
- **Kỹ thuật thiết kế**: phân vùng tương đương, giá trị biên, bảng quyết định, chuyển trạng thái, đoán lỗi. Trước khi viết test case, test-design khám phá hệ thống thật (exploratory) và ghi quan sát `O-xx`.
- **Oracle (căn cứ để biết đúng / sai)**: lấy từ requirement hoặc câu trả lời đã duyệt trong `q-and-a.md`, **không** lấy từ hành vi hiện tại của hệ thống.
- **Bug đã biết**: test giữ đỏ có chủ đích bằng `test.fail()` + tag `@BUG-xx`; không dùng `test.skip` / `fixme` để che bug; kiểm cứng phần còn đúng trước assertion của bug (bài học L18, [rà soát](audit-test-fail-l18.md)).
- **Tái hiện độc lập**: từ SD-102, mỗi bug được tái hiện bằng script riêng trong `tests/repro/`, 2 lần (trừ request bị ngân sách chặn); SD-101 (đăng nhập) tái hiện bằng tay.
- **Tự động hóa**: Page Object Model, locator theo vai trò trước, không chờ cứng, mỗi test độc lập; `npm run typecheck` + `npm run lint` trước khi chạy.
- **Chiến lược hồi quy theo CI**: PR chạy typecheck + ESLint + `@smoke` (web và API cục bộ); push vào `main` chạy đủ bộ web; API đầy đủ chạy hằng tuần trên máy chủ công khai ([workflow](../.github/workflows/playwright.yml)).

### 5.1 Quản lý bug: severity và priority
Severity và priority chấm riêng, trả lời 2 câu hỏi khác nhau (áp dụng từ 2026-12-03 sau review QC lead, chủ dự án duyệt quyết định B1).

- **Severity** (mức nghiêm trọng, QA chốt ở HITL #3): bug ảnh hưởng nặng tới đâu. Severity đã duyệt ở HITL #3 giữ nguyên; chỉ chấm lại "như hệ thống thật" khi chủ dự án quyết (hoặc uỷ quyền cho QA quyết).
  - **Critical**: sai tiền với mọi người dùng ở luồng chính, hoặc lỗi bảo mật cho vào chức năng / dữ liệu cần bảo vệ mà không cần mật khẩu, công sức gần như bằng 0, không có cách khác.
  - 2026-12-03: BUG-29 (sai tổng tiền) nâng lên **Critical** để cùng mức với BUG-14 (sai giá).
  - 2026-12-04 (QA quyết theo uỷ quyền của chủ dự án, [backlog](audit-test-fail-l18.md#backlog-sau-đồ-án) mục 11): BUG-02 (cookie tự tạo vượt đăng nhập, đặt được hàng) nâng lên **Critical** ở cả 3 report; BUG-40 (HTTP thường, không HSTS) **giữ Medium** vì HTTPS chạy đúng, khai thác cần nghe lén mạng và client lỡ dùng `http://`.
- **Priority** (mức ưu tiên sửa, QA đề xuất, PO chốt): cần sửa gấp tới đâu. Chọn theo bảng dưới, không suy từ severity.

| Priority | Khi nào | Ví dụ |
|---|---|---|
| **P1**: sửa trước release | Sai tiền / tổng tiền / đơn hàng; lỗi bảo mật hoặc lộ dữ liệu (vượt đăng nhập, thấy dữ liệu người khác, mất dữ liệu); chặn luồng chính (đăng nhập, thêm vào giỏ, thanh toán, tạo / sửa booking) mà không có cách khác | BUG-02, BUG-29, BUG-35, BUG-51, BUG-57 |
| **P2**: nên sửa trong đợt này | Chức năng sai nhưng có cách khác; mã trạng thái / hợp đồng API sai mà client dựa vào; dữ liệu sai không liên quan tới tiền | BUG-37, BUG-46, BUG-52, BUG-55 |
| **P3**: sửa khi tiện | Giao diện, câu chữ, bố cục; vệ sinh API nhỏ (header, gợi ý HTTP / HTTPS) ít ảnh hưởng tới người dùng | BUG-01, BUG-18, BUG-40, BUG-50 |

Yếu tố điều chỉnh: bug chỉ xảy ra khi người dùng làm thao tác bất thường (mở thẳng URL, sửa dữ liệu hay đường dẫn bằng tay) được hạ 1 bậc so với bảng, vd BUG-06 (Medium, P3: giỏ chứa id sửa tay), BUG-54 (Low, P3: id sai định dạng). BUG-24, BUG-26 giữ P2 vì kết quả là một đơn hàng sai được ghi nhận (dữ liệu đơn hàng), dù chỉ gặp qua URL.

Cách dùng:
- Chỉ đổi priority khi bảng trên nói rõ; mỗi lần đổi ghi một lý do ngắn ở bug report và ở mục "Lịch sử thay đổi" của `defects.md`.
- Biến thể bug cũ giữ priority của ticket gốc, trừ khi ghi rõ khác.
- Chấm lại 2026-12-03: **10/64** bug report đổi priority; **13/64** có priority khác cặp mặc định theo severity (Critical / High → P1, Medium → P2, Low → P3). Chi tiết: [ai-log #24](ai-log.md).

## 6. Môi trường và dữ liệu test
| Môi trường | Địa chỉ / cách chạy | Dùng cho | Lưu ý |
|---|---|---|---|
| SauceDemo công khai | `https://www.saucedemo.com` (biến `BASE_URL`) | Mọi test web | Chromium, cấu hình Desktop Chrome; CI chạy 1 worker |
| Restful Booker công khai | `https://restful-booker.herokuapp.com` (biến `RB_BASE_URL`) | Lần chạy chính thức RB-101 / RB-102; job `api-full` hằng tuần | Dùng chung; đặt lại dữ liệu khoảng 10 phút một lần, test nhận biết bằng 3 dấu hiệu trong cửa sổ x0:50 → x1:30 UTC (lịch hằng tuần chọn giờ bắt đầu ngoài cửa sổ này); có thể ngủ / 503 |
| Restful Booker cục bộ (Docker) | `http://localhost:3001`; CI ghim ảnh theo digest, máy cá nhân dùng tag `latest` | Smoke API của PR (check bắt buộc, chặn gộp khi đỏ); `api-full` khi chạy tay chọn `local` | Có thể khác bản công khai (phiên bản, dữ liệu mẫu, bug): **chưa đối chiếu**; bug tìm trên bản công khai cần xác nhận lại trên bản cục bộ trước khi kết luận về bản cục bộ |
| The Internet công khai | `https://the-internet.herokuapp.com` | Dự kiến | Chốt ở buổi khởi động |
| CI | GitHub Actions, `ubuntu-latest`, Node LTS | Mọi job | Chi tiết job: [Tổng quan §4.6](tong-quan-du-an.md) |

**Dữ liệu test**
- SauceDemo: 6 tài khoản demo công khai; mật khẩu đọc từ `SAUCE_PASSWORD` (để trống = giá trị công khai). Giá chuẩn của sản phẩm nằm trong `tests/data/products.ts` để tính tiền kỳ vọng, không đọc số từ trang để so với chính trang.
- Restful Booker: tài khoản quản trị công khai của tài liệu API, đọc từ `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD` (để trống = mặc định; CI dùng GitHub Secrets, chạy bản cục bộ thì không truyền secrets).
- Dữ liệu riêng mỗi lần chạy (`firstname` theo lần chạy), kiểm chủ sở hữu trước mỗi lần ghi, dọn dẹp chấp nhận 403 / 404, project `api-teardown` quét sổ lần chạy ở cuối.
- **Ngân sách**: 30 lần đăng nhập sai mỗi ngày UTC (nhóm `@bad-login`, chạy một lần mỗi buổi); khoảng 1000 request chấp nhận được cho lần chạy **thỉnh thoảng**, không chạy theo mỗi commit ([Bài 10](learning/10-test-api.md)); nhóm `@full` tốn nhiều request mặc định bị bỏ.
- Không dùng mật khẩu thật; không commit `.env`, token, đường dẫn máy.

## 7. Tiêu chí bắt đầu, kết thúc, tạm dừng
**Tiêu chí bắt đầu (entry)**
- `requirement.md` có AC viết dạng `- **AC-n**: …` (RTM đọc theo dạng này).
- Môi trường sống: test seed ([tests/seed.spec.ts](../tests/seed.spec.ts)) pass cho web; `GET /ping` trả mã thành công cho API.
- Câu hỏi chặn (blocking) đã được trả lời ở HITL #1; test case đã duyệt ở HITL #2 trước khi viết code.

**Tiêu chí kết thúc (exit)**: 2 nhóm, báo trạng thái riêng từng nhóm trong [báo cáo tổng kết](test-summary-report.md) (mục 6).

**Nhóm 1: tiêu chí hoàn tất kiểm thử (quy trình)**
- 100 % AC có ít nhất 1 test case. Mỗi test case truy vết được về AC.
- Mọi test case `automatable` đã có code, và hoặc **pass**, hoặc **fail kèm bug report đã duyệt**.
- Không còn test chập chờn chưa rõ nguyên nhân.
- CI xanh.
  - PR chỉ chạy smoke (web + API cục bộ) và phải **dưới 3 phút**; bộ web đầy đủ chạy khi gộp vào `main`, **không quá 30 phút**.
  - Trước Bài 11 là "dưới 2 phút" cho cả bộ, không còn thực tế khi có 133 test web (đổi 2026-11-29).
  - Trạng thái: **đạt** ở PR #4 (Bài 11), cả lần chạy 65 giây ([run](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169))
  - Bộ web đầy đủ trên `main` sau PR #7: 133/133 đúng dự kiến trong 15,4 phút ([run](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46436833169)).
- Phát hiện của qa-reviewer ở review cuối đã xử lý; RTM sinh lại từ kết quả chạy chính thức.
- Trạng thái nhóm 1: **đạt** (SauceDemo, Restful Booker).

**Nhóm 2: tiêu chí sẵn sàng phát hành (chất lượng sản phẩm)**
- Không còn bug **Critical / High** đang Open, trừ bug có quyết định chấp nhận rủi ro ghi rõ (ai chốt, ngày, lý do).
- Mọi bug P1 đã biết có test bắt được (`test.fail()` + tag `@BUG-xx`), kể cả các biến thể đã tái hiện.
- Báo cáo tổng kết ghi rõ khuyến nghị phát hành (phát hành / không phát hành, điều kiện kèm theo).
- Trạng thái nhóm 2: **không đạt**, khuyến nghị **chưa sẵn sàng phát hành**.
  - Còn 3 Critical + 16 High (bug riêng; 23 bug report Critical / High) đang Open, chưa có quyết định chấp nhận rủi ro.
  - Biến thể `PUT` / `PATCH` của 8 bug RB-102 đã tái hiện nhưng chưa có TC ([backlog](audit-test-fail-l18.md#backlog-sau-đồ-án)).

**Tiêu chí tạm dừng (suspension)**
- Máy chủ trả 503, đang ngủ hoặc không trả `/ping`: lỗi môi trường, dừng chạy, không tính là bug.
- Hết ngân sách đăng nhập sai trong ngày: dừng nhóm `@bad-login` tới ngày UTC sau; chỉ mở lại khi người dùng đồng ý (`RB_BAD_LOGIN_RESET=1`).
- Một test gặp máy chủ đặt lại lần thứ hai: test fail kèm annotation `env-reset`; nhiều test cùng bị thì dừng cả lần chạy.
- Giao diện đổi lớn (nhiều locator gãy cùng lúc): dừng, quay lại bước khám phá thay vì sửa từng test.
- Chạm hạn mức token AI: dừng ở điểm có file trung gian, không để agent làm dở.

**Tiêu chí chạy lại (resumption)**: điều kiện gây tạm dừng đã hết (seed / `/ping` sống, sang ngày UTC mới, hạn mức được cấp lại) và người dùng xác nhận chạy tiếp.

## 8. Lịch (theo bài học) và sản phẩm bàn giao
Trạng thái thật của từng bài: [Tổng quan §7](tong-quan-du-an.md) (không lặp ở đây).

| Bài | Hoạt động | Sản phẩm bàn giao |
|---|---|---|
| 1 | Dựng dự án, CI, pipeline agent | Cấu trúc repo, workflow CI, `.claude/agents/`, `.claude/commands/` |
| 2 | Phân tích yêu cầu Đăng nhập (test-design) | `spec-review.md`, `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `improvements.md` |
| 3 | Thiết kế test case (test-impl) | `test-cases.csv`, `test-data.md` |
| 4 | Viết code test (script-gen) | `tests/pages/`, `tests/specs/` |
| 5 | Chạy và phân loại (executor) | `run-results/*.json`, `triage.md` |
| 6 | Sửa test hỏng (healer) | `healing-log.md` (chỉ khi có lỗi do script) |
| 7 | Bug report và RTM (bug-reporter) | `defects.md`, `rtm.md`, `rtm-report.html` |
| 8 | SD-102 cả pipeline | `qa-runs/saucedemo-products-cart-screen/` |
| 9 | SD-103 cả pipeline | `qa-runs/saucedemo-checkout-screen/`, script tái hiện độc lập |
| 10 | RB-101, RB-102 cả pipeline | `qa-runs/restful-booker-*-api/`, `tests/api/`, `npm run check:docs` |
| 11 | Hoàn thiện CI, README, tổng kết | README, [báo cáo tổng kết](test-summary-report.md), tài liệu này, [MCP trong dự án](mcp.md), [Bài 11](learning/11-eslint-ci-va-hoan-thien.md) |
| Sau Bài 11 | The Internet | Biên bản khởi động (phụ lục), `qa-runs/the-internet-<trang>-screen/` |

## 9. Vai trò và trách nhiệm (RACI rút gọn)
| Vai trò | Ai | Trách nhiệm |
|---|---|---|
| QA lead, người ra quyết định | MyHanhYuuki | Chốt phạm vi và AC; trả lời câu hỏi (HITL #1); duyệt test case (HITL #2); chốt bug và severity (HITL #3); đặt ngân sách request; quyết định commit / push |
| Điều phối (vai test manager về quy trình, không ra quyết định) | Orchestrator (`/qa-orchestrator`) | Gọi agent theo thứ tự, gom kết quả, chuẩn bị phiếu HITL, báo tiến độ; **không quyết định thay** người dùng |
| Test analyst | test-design | Phân tích yêu cầu, khám phá hệ thống, viết câu hỏi và viewpoint |
| Test designer | test-impl | Viết test case và dữ liệu test |
| Automation engineer | script-gen | Viết code test theo Page Object Model, kiểm locator trên trình duyệt thật |
| Test executor | executor | Chạy test, phân loại kết quả (bug thật / lỗi script / môi trường) |
| Bảo trì script | healer | Sửa test hỏng do script, tối đa 2 vòng; không đụng bug thật hay expected (chưa chạy lần nào) |
| Người viết bug report | bug-reporter | Tái hiện độc lập, viết bug report |
| Reviewer độc lập (kiểm thử tĩnh) | qa-reviewer | Soát sản phẩm của mỗi bước trước khi người duyệt |
| PO / dev | **Giả định** (không có đội thật) | Severity do QA chốt; priority ghi "đề xuất, PO chốt" |

R = làm · A = chịu trách nhiệm cuối và quyết định · C = được hỏi ý kiến · I = được thông báo.

| Hoạt động | R | A | C | I |
|---|---|---|---|---|
| Viết requirement, AC | MyHanhYuuki | MyHanhYuuki | test-design (câu hỏi) | Orchestrator |
| Phân tích yêu cầu, khám phá | test-design | MyHanhYuuki (HITL #1) | qa-reviewer | Orchestrator |
| Trả lời câu hỏi Q&A | MyHanhYuuki | MyHanhYuuki | test-design, qa-reviewer | Agent các bước sau |
| Thiết kế test case | test-impl | MyHanhYuuki (HITL #2) | qa-reviewer | Orchestrator |
| Viết code test | script-gen | MyHanhYuuki | qa-reviewer | Orchestrator |
| Chạy và phân loại | executor | MyHanhYuuki | qa-reviewer | Orchestrator |
| Sửa test hỏng | healer | MyHanhYuuki | executor | Orchestrator |
| Chốt bug và severity | MyHanhYuuki (HITL #3) | MyHanhYuuki | executor, qa-reviewer | bug-reporter |
| Bug report, tái hiện độc lập | bug-reporter | MyHanhYuuki | qa-reviewer | PO / dev (giả định) |
| Sinh RTM | Orchestrator (`npm run rtm`) | MyHanhYuuki | qa-reviewer | Mọi vai |
| Ngân sách request, commit / push | MyHanhYuuki | MyHanhYuuki | Orchestrator | Mọi vai |

## 10. Giao tiếp và điểm duyệt (HITL)
| Điểm duyệt | Sau bước | Người duyệt nhận | Người quyết | Đầu ra |
|---|---|---|---|---|
| HITL #1 | test-design + review | `q-and-a.md`, `spec-review.md`, `viewpoint.csv`, `reviews/review-test-design.md` | MyHanhYuuki | Cột "Trả lời" trong `q-and-a.md` |
| HITL #2 | test-impl + review | `viewpoint.csv`, `test-cases.csv`, `reviews/review-test-impl.md` | MyHanhYuuki | Test case được duyệt hoặc góp ý |
| HITL #3 | executor (+ healer) + review | `triage.md`, `reviews/review-executor.md` | MyHanhYuuki | Danh sách bug được duyệt kèm severity |

Quy tắc giao tiếp (chi tiết: [qa-orchestrator.md](../.claude/commands/qa-orchestrator.md), [CLAUDE.md](../CLAUDE.md)):
- Agent chỉ trao đổi qua file trong `qa-runs/<feature>/`; chỉ orchestrator gọi agent.
- Phiếu HITL do orchestrator tóm tắt phải qua qa-reviewer đối chiếu với `q-and-a.md` (không sót câu, đề xuất khớp bản gốc).
- Báo tiến độ 4 phần: Đã xong (kèm kết quả kiểm chứng), Đang làm, Sắp làm, Cần người dùng quyết.
- Quyết định của feature ghi vào `q-and-a.md`; quyết định cấp dự án và sai sót của AI ghi vào [ai-log.md](ai-log.md).
- Không tự đóng phát hiện của review: không tái hiện được thì trao đổi với qa-reviewer (mục "Trao đổi" trong file review) rồi báo người dùng.
- Mọi commit / push phải được người dùng xác nhận trước.

## 11. Rủi ro dự án và cách xử lý
| Rủi ro | Cách xử lý |
|---|---|
| Web demo thay đổi giao diện hoặc tạm ngưng | Locator ổn định, healer sửa script, chạy lại sau |
| AI sinh kết quả sai nhưng trông hợp lý | 3 điểm người duyệt (HITL). Người thực hiện tự kiểm tra lại mọi kết quả AI |
| Test chập chờn do mạng | Chờ theo điều kiện, retry chỉ trên CI, phân loại flaky riêng |
| Chi phí token AI | Làm theo từng chức năng nhỏ, không chạy lại cả pipeline khi không cần |
| Hạn mức token AI chạm giữa chừng (đã xảy ra ở Bài 10) | Mỗi bước lưu file trung gian để dừng / làm tiếp được; máy kiểm trước (`check:docs`, lint, typecheck) để bớt lượt review ([ai-log](ai-log.md) #21) |
| Agent chạy song song giẫm chân nhau (ghi đè nháp) | Mặc định chạy tuần tự; song song thì mỗi agent một thư mục nháp và số bug tạm riêng ([ai-log](ai-log.md) #21) |
| Máy chủ API công khai không ổn định (đặt lại dữ liệu, ngủ, 503, người khác sửa dữ liệu) | Dữ liệu riêng mỗi lần chạy, kiểm đặt lại bằng 3 dấu hiệu, `retries: 0`, smoke của PR chạy trên Docker cục bộ |
| Bản Docker cục bộ khác bản công khai | Chưa đối chiếu; bug tìm trên bản công khai cần xác nhận lại trên bản cục bộ trước khi kết luận; `api-full` hằng tuần vẫn chạy trên bản công khai |
| Phụ thuộc gói (chuỗi cung ứng phần mềm) | Lockfile + `npm ci`; chọn bản đã phát hành ít nhất 2 tuần, ngoại lệ ghi lý do ([ai-log](ai-log.md) #23); GitHub Actions dùng tag chính, chưa ghim SHA |
| `test.fail()` che lỗi của chính code test | Typecheck + lint; cảnh báo trong `test:run`; mẫu 5 bước; [rà soát 41 lời gọi](audit-test-fail-l18.md): 22 rủi ro cao lúc soát, còn 18 sau khi sửa top 3 (2026-11-30, `gateThenFail`); 7 mục còn lại của top 10 ở [backlog](audit-test-fail-l18.md#backlog-sau-đồ-án) |
| PR chỉ chạy smoke: lỗi ở test ngoài smoke chỉ lộ sau khi gộp | Lint + typecheck phủ mọi file test trên PR; bộ web đủ chạy trên `main`; có thể chạy tay `workflow_dispatch` trên nhánh trước khi gộp PR lớn |

## 12. Câu hỏi mở và giả định
**Giả định**
- Không có PO / dev thật: severity do QA chốt, priority chỉ là đề xuất.
- Hành vi của web / API demo có thể đổi bất cứ lúc nào: kết quả chỉ đúng tại ngày của lần chạy chính thức.

**Câu hỏi mở**
| # | Câu hỏi | Ai trả lời | Hạn |
|---|---|---|---|
| 1 | Bản Restful Booker cục bộ có cùng hành vi và bug với bản công khai không? | QA lead quyết có đối chiếu không | Trước khi dựa vào bản cục bộ để kết luận bug |
| 2 | The Internet: test những trang nào, AC viết thế nào khi trang không có ticket? | MyHanhYuuki | Buổi khởi động The Internet |
| 3 | Có thêm Firefox / WebKit không (chi phí thời gian CI)? | MyHanhYuuki | Chưa đặt |
| 4 | Thời gian PR thực tế sau Bài 11 có dưới 3 phút không? | Đã trả lời: có, 65 giây ở PR #4 | Đóng |
| 5 | Có đưa báo cáo HTML lên GitHub Pages không (tùy chọn)? | MyHanhYuuki | Đóng: không làm (đồ án kết thúc 2026-11-30) |

## Ghi chú
- Tài liệu này là **kế hoạch kiểm thử**: test cái gì, bằng cách nào, khi nào bắt đầu / dừng, ai quyết. Nó trả lời câu hỏi "đội test làm việc thế nào với từng hệ thống". Hồ sơ dự án (mục đích học, công cụ, tiến độ theo bài, số liệu) nằm ở [Tổng quan dự án](tong-quan-du-an.md).
- **Thời điểm viết**: Bài 11, sau khi SauceDemo và Restful Booker đã test xong. Phần SauceDemo và Restful Booker **tổng hợp lại kế hoạch đã áp dụng** trong Bài 2 → 10 (không có buổi họp khởi động thật nào trước các phần này). Phần The Internet là **kế hoạch trước khi test**; phụ lục là biên bản mẫu cho buổi khởi động đầu tiên của nó.

## Phụ lục: biên bản họp khởi động mẫu (dùng cho The Internet)
**Thông tin buổi họp**:
- Ngày (điền khi họp)
- 30 phút
- Chủ trì và quyết định: MyHanhYuuki (QA lead)
- Ghi biên bản: orchestrator
- Soát kế hoạch: qa-reviewer.

**Chương trình (agenda)**
| Thời gian | Nội dung | Đầu ra |
|---|---|---|
| 0 → 5 phút | Mục tiêu và bối cảnh | Mục tiêu kiểm thử của đợt (mục 1) |
| 5 → 10 phút | Phạm vi: chọn trang, trong / ngoài phạm vi | Danh sách trang + mã feature `the-internet-<trang>-screen` |
| 10 → 17 phút | Rủi ro và chiến lược theo tính năng | Dòng The Internet của bảng mục 3 có mức rủi ro và kỹ thuật |
| 17 → 21 phút | Môi trường và dữ liệu | File tải lên mẫu, biến môi trường (nếu có) |
| 21 → 25 phút | Tiêu chí bắt đầu / kết thúc | Requirement có AC; tiêu chí chập chờn cho nội dung động |
| 25 → 28 phút | Vai trò và điểm duyệt | Xác nhận RACI (mục 9), 3 HITL |
| 28 → 30 phút | Câu hỏi mở, việc cần làm | Bảng quyết định và bảng việc cần làm bên dưới |

**Quyết định**
| Quyết định | Người chốt | Ngày |
|---|---|---|
| Mỗi trang một feature, tên kết thúc bằng `-screen` (theo [CLAUDE.md](../CLAUDE.md)) | MyHanhYuuki | (điền khi họp) |
| Bug mới bắt đầu từ BUG-61 | MyHanhYuuki | (điền khi họp) |
| Chạy pipeline tuần tự từng feature, không song song | MyHanhYuuki | (điền khi họp) |
| (Quyết định khác phát sinh trong buổi họp) | | |

**Việc cần làm**
| Việc | Người làm | Hạn |
|---|---|---|
| Viết `requirement.md` có AC dạng `- **AC-n**` cho từng trang được chọn | MyHanhYuuki | (điền khi họp) |
| Kiểm site sống bằng một test seed cho The Internet | script-gen | Trước bước test-design |
| Ước lượng số test và thời gian chạy; xác nhận không làm chậm smoke của PR | Orchestrator | Trước HITL #2 |
| Chạy `/qa-orchestrator <feature>` cho feature đầu tiên | Orchestrator | Sau khi requirement được duyệt |
