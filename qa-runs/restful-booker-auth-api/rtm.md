# RTM: restful-booker-auth-api

Ma trận truy vết AC → viewpoint → test case → kết quả → bug của `restful-booker-auth-api`, tạo tự động bằng `npm run rtm` (không sửa tay).

- **Lần chạy**: [run-20261128-051405.json](run-results/run-20261128-051405.json)
- **Nguồn**: [requirement](requirement/requirement.md) · [viewpoint.csv](viewpoint.csv) · [test-cases.csv](test-cases.csv) · [defects.md](defects.md)

## Tóm tắt
| Chỉ số | Giá trị |
|---|---|
| AC có test case | **5/5** (100%) |
| AC đạt (mọi TC liên quan đều Passed) | **1/5** (20%) |
| Test case | 30: ✅ Passed 17 · ❌ Failed 13 |
| Flaky · cần làm tay | 0 · 0 |
| Viewpoint | 31 trong phạm vi, đều có TC · 7 ngoài phạm vi |
| Bug đang mở | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400), [BUG-38](defects.md#bug-38-đăng-nhập-phản-hồi-lỗi-400--413-của-post-auth-là-textplain-không-phải-json), [BUG-39](defects.md#bug-39-đăng-nhập-tài-khoản-đúng-gửi-định-dạng-body-không-hỗ-trợ-bị-báo-200-bad-credentials-thay-vì-415), [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) |

> **Kết quả** so với expected của test case. Test của bug đã biết dùng `test.fail()`: Playwright và file run ghi "passed" (fail đúng dự kiến), còn RTM ghi **Failed** vì web chưa làm đúng expected.

## Theo AC
| AC | Yêu cầu | Viewpoint | TC | Passed | Failed | Khác | Bug | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| AC-1 | `POST /auth` với body JSON `{"username": "...", "password": "..."}` đúng tài khoản quản trị (`Content-Type: application/json`) trả HTTP 200 và body `{"token": "<chuỗi>"}`; token là chuỗi không rỗng. | 8 | 7 | 6 | 1 | 0 | [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) | ❌ Chưa đạt (có bug) |
| AC-2 | Sai `username` hoặc `password`, hoặc thiếu trường bắt buộc, thì không cấp token (body không có trường `token` hợp lệ). | 10 | 10 | 0 | 10 | 0 | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400), [BUG-39](defects.md#bug-39-đăng-nhập-tài-khoản-đúng-gửi-định-dạng-body-không-hỗ-trợ-bị-báo-200-bad-credentials-thay-vì-415) | ❌ Chưa đạt (có bug) |
| AC-3 | Token vừa cấp dùng được cho các thao tác cần quyền của RB-102 (`PUT`, `PATCH`, `DELETE /booking/:id`) qua header `Cookie: token=<token>`. | 8 | 8 | 8 | 0 | 0 | – | ✅ Đạt |
| AC-4 | `GET /ping` cho biết API đang hoạt động: trả mã thành công kèm thân `Created`. | 6 | 6 | 5 | 1 | 0 | [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) | ❌ Chưa đạt (có bug) |
| AC-5 | Phản hồi dùng định dạng nhất quán: `POST /auth` trả JSON (`Content-Type: application/json`). | 5 | 5 | 2 | 3 | 0 | [BUG-38](defects.md#bug-38-đăng-nhập-phản-hồi-lỗi-400--413-của-post-auth-là-textplain-không-phải-json), [BUG-39](defects.md#bug-39-đăng-nhập-tài-khoản-đúng-gửi-định-dạng-body-không-hỗ-trợ-bị-báo-200-bad-credentials-thay-vì-415) | ❌ Chưa đạt (có bug) |

## Theo màn hình
> Một TC đi qua nhiều màn hình được đếm ở **mỗi** màn hình nó đi qua (cột `screen` của test-cases.csv; "Cả 3" = cả 3 màn hình), nên tổng các dòng lớn hơn số TC.

| Màn hình | TC đi qua | Passed | Failed | Khác | Bug |
|---|---|---|---|---|---|
| POST /auth | 26 | 13 | 13 | 0 | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400), [BUG-38](defects.md#bug-38-đăng-nhập-phản-hồi-lỗi-400--413-của-post-auth-là-textplain-không-phải-json), [BUG-39](defects.md#bug-39-đăng-nhập-tài-khoản-đúng-gửi-định-dạng-body-không-hỗ-trợ-bị-báo-200-bad-credentials-thay-vì-415), [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) |
| GET /ping | 6 | 5 | 1 | 0 | [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) |

## Chi tiết
| AC | Viewpoint | Test case | Màn hình | Kỹ thuật | Tự động | Kết quả | Bug |
|---|---|---|---|---|---|---|---|
| AC-1 | TVP-001;TVP-037 | [TC-001](evidence/all-cases/TC-001/README.md) Happy path: tài khoản quản trị đúng (JSON) được cấp token | POST /auth | EP | automatable | ✅ Passed | – |
| AC-1 | TVP-002 | [TC-002](evidence/all-cases/TC-002/README.md) Mỗi lần gọi cấp một token mới (5 lần liên tiếp) | POST /auth | EP | automatable | ✅ Passed | – |
| AC-1 | TVP-003 | [TC-003](evidence/all-cases/TC-003/README.md) Biến thể hợp lệ của body / header JSON vẫn cấp token | POST /auth | EP;Error Guessing | automatable | ✅ Passed | – |
| AC-1 | TVP-015 | [TC-015](evidence/all-cases/TC-015/README.md) Body URL-encoded được cấp token và token đó dùng được | POST /auth | EP | automatable | ✅ Passed | – |
| AC-1 | TVP-018 | [TC-018](evidence/all-cases/TC-018/README.md) Sai phương thức trên /auth: 4xx, không token, không 5xx | POST /auth | EP | automatable | ✅ Passed | – |
| AC-1 | TVP-035 | [TC-029](evidence/all-cases/TC-029/README.md) Luồng smoke: ping → tạo booking → auth → PATCH bằng token → xóa | Cả 2 | State Transition | automatable | ✅ Passed | – |
| AC-1 | TVP-036 | [TC-030](evidence/all-cases/TC-030/README.md) HTTP thường bị chuyển hướng sang HTTPS hoặc bị từ chối; HTTPS có HSTS | Cả 2 | Error Guessing | automatable | ❌ Failed | [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) |
| AC-2 | TVP-004 | [TC-004](evidence/all-cases/TC-004/README.md) Sai mật khẩu: 401, không cấp token, thông báo Bad credentials | POST /auth | EP | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-005 | [TC-005](evidence/all-cases/TC-005/README.md) Sai tên / tài khoản không tồn tại: giống hệt sai mật khẩu (không lộ tài khoản) | POST /auth | EP | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-006 | [TC-006](evidence/all-cases/TC-006/README.md) Phân biệt hoa thường ở tên đăng nhập và mật khẩu | POST /auth | Error Guessing | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-007 | [TC-007](evidence/all-cases/TC-007/README.md) Khoảng trắng ở 4 vị trí (đầu / cuối tên, đầu / cuối mật khẩu) không được cắt | POST /auth | Error Guessing | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-008 | [TC-008](evidence/all-cases/TC-008/README.md) Thiếu trường bắt buộc: 400, không cấp token | POST /auth | EP | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-009 | [TC-009](evidence/all-cases/TC-009/README.md) Giá trị rỗng và null coi như thiếu trường: 400, không cấp token | POST /auth | BVA;EP | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-010 | [TC-010](evidence/all-cases/TC-010/README.md) Sai kiểu dữ liệu và thử vượt xác thực không cấp token, không 5xx | POST /auth | Error Guessing | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-011 | [TC-011](evidence/all-cases/TC-011/README.md) Tên đăng nhập 10 000 ký tự: 401, không 5xx | POST /auth | BVA | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-2 | TVP-014 | [TC-014](evidence/all-cases/TC-014/README.md) Định dạng body không hỗ trợ (tài khoản đúng): 415 JSON, không báo Bad credentials | POST /auth | EP | automatable | ❌ Failed | [BUG-39](defects.md#bug-39-đăng-nhập-tài-khoản-đúng-gửi-định-dạng-body-không-hỗ-trợ-bị-báo-200-bad-credentials-thay-vì-415) |
| AC-2 | TVP-016 | [TC-016](evidence/all-cases/TC-016/README.md) Tài khoản trên query string bị từ chối (400), không cấp token | POST /auth | EP | automatable | ❌ Failed | [BUG-37](defects.md#bug-37-đăng-nhập-đăng-nhập-thất-bại-trả-200-ok-thay-vì-401--400) |
| AC-3 | TVP-015 | [TC-015](evidence/all-cases/TC-015/README.md) Body URL-encoded được cấp token và token đó dùng được | POST /auth | EP | automatable | ✅ Passed | – |
| AC-3 | TVP-023 | [TC-019](evidence/all-cases/TC-019/README.md) AC-3: token vừa cấp dùng được cho PUT booking tự tạo | POST /auth | EP | automatable | ✅ Passed | – |
| AC-3 | TVP-024 | [TC-020](evidence/all-cases/TC-020/README.md) AC-3: token vừa cấp dùng được cho PATCH booking tự tạo | POST /auth | EP | automatable | ✅ Passed | – |
| AC-3 | TVP-025 | [TC-021](evidence/all-cases/TC-021/README.md) AC-3: token vừa cấp dùng được cho DELETE booking tự tạo | POST /auth | EP | automatable | ✅ Passed | – |
| AC-3 | TVP-028 | [TC-022](evidence/all-cases/TC-022/README.md) Đối chứng âm AC-3: token abc123 và token bị sửa bị từ chối 403, booking không đổi | POST /auth | Error Guessing;Decision Table | automatable | ✅ Passed | – |
| AC-3 | TVP-026 | [TC-023](evidence/all-cases/TC-023/README.md) Token cũ vẫn dùng được sau khi đã cấp token mới (cùng chu kỳ reset) | POST /auth | State Transition | automatable | ✅ Passed | – |
| AC-3 | TVP-027 | [TC-024](evidence/all-cases/TC-024/README.md) Cookie có nhiều giá trị: token vẫn được nhận | POST /auth | EP | automatable | ✅ Passed | – |
| AC-3 | TVP-035 | [TC-029](evidence/all-cases/TC-029/README.md) Luồng smoke: ping → tạo booking → auth → PATCH bằng token → xóa | Cả 2 | State Transition | automatable | ✅ Passed | – |
| AC-4 | TVP-030 | [TC-025](evidence/all-cases/TC-025/README.md) GET /ping trả 201 Created | GET /ping | EP | automatable | ✅ Passed | – |
| AC-4 | TVP-031 | [TC-026](evidence/all-cases/TC-026/README.md) HEAD /ping cùng mã với GET, body rỗng | GET /ping | EP | automatable | ✅ Passed | – |
| AC-4 | TVP-032 | [TC-027](evidence/all-cases/TC-027/README.md) Biến thể URL / header của /ping cho cùng kết quả | GET /ping | EP | automatable | ✅ Passed | – |
| AC-4 | TVP-033 | [TC-028](evidence/all-cases/TC-028/README.md) Sai phương thức trên /ping: 4xx, không trả Created | GET /ping | EP | automatable | ✅ Passed | – |
| AC-4 | TVP-035 | [TC-029](evidence/all-cases/TC-029/README.md) Luồng smoke: ping → tạo booking → auth → PATCH bằng token → xóa | Cả 2 | State Transition | automatable | ✅ Passed | – |
| AC-4 | TVP-036 | [TC-030](evidence/all-cases/TC-030/README.md) HTTP thường bị chuyển hướng sang HTTPS hoặc bị từ chối; HTTPS có HSTS | Cả 2 | Error Guessing | automatable | ❌ Failed | [BUG-40](defects.md#bug-40-bảo-mật--giao-thức-api-phục-vụ-trên-http-thường-không-chuyển-hướng-sang-https-không-có-hsts) |
| AC-5 | TVP-001;TVP-037 | [TC-001](evidence/all-cases/TC-001/README.md) Happy path: tài khoản quản trị đúng (JSON) được cấp token | POST /auth | EP | automatable | ✅ Passed | – |
| AC-5 | TVP-012 | [TC-012](evidence/all-cases/TC-012/README.md) Body quá lớn (~200 KB): 413, phản hồi lỗi là JSON | POST /auth | BVA | automatable | ❌ Failed | [BUG-38](defects.md#bug-38-đăng-nhập-phản-hồi-lỗi-400--413-của-post-auth-là-textplain-không-phải-json) |
| AC-5 | TVP-013 | [TC-013](evidence/all-cases/TC-013/README.md) Body không phân tích được: 400, phản hồi lỗi là JSON | POST /auth | Error Guessing | automatable | ❌ Failed | [BUG-38](defects.md#bug-38-đăng-nhập-phản-hồi-lỗi-400--413-của-post-auth-là-textplain-không-phải-json) |
| AC-5 | TVP-014 | [TC-014](evidence/all-cases/TC-014/README.md) Định dạng body không hỗ trợ (tài khoản đúng): 415 JSON, không báo Bad credentials | POST /auth | EP | automatable | ❌ Failed | [BUG-39](defects.md#bug-39-đăng-nhập-tài-khoản-đúng-gửi-định-dạng-body-không-hỗ-trợ-bị-báo-200-bad-credentials-thay-vì-415) |
| AC-5 | TVP-017 | [TC-017](evidence/all-cases/TC-017/README.md) Header Accept: application/xml không đổi định dạng phản hồi của /auth | POST /auth | EP | automatable | ✅ Passed | – |

## Viewpoint ngoài phạm vi (đã cân nhắc, không test lần này)
| Viewpoint | AC | Nội dung | Nguồn quyết định |
|---|---|---|---|
| TVP-019 | - | [ngoài phạm vi] Giới hạn số lần thử sai / khóa tạm (chống dò mật khẩu): không có yêu cầu (Q5) nên không phải bug, ghi cải tiến IMP-05 (Medium, rủi ro bảo mật); không kiểm tự động vì là API công khai dùng chung; chỉ ghi nhận hiện trạng (không 429, không khóa) | O-11;Q5;IMP-05 |
| TVP-020 | - | [ngoài phạm vi] Header bảo mật còn lại (X-Powered-By, X-Content-Type-Options, CORS): ticket loại trừ kiểm thử xâm nhập, mức thấp; ghi cải tiến (Q9). HTTP thường / HSTS ở TVP-036, Cache-Control ở TVP-037 | O-17;Q9;IMP-02 |
| TVP-021 | - | [ngoài phạm vi] Thời gian phản hồi: không có AC hiệu năng; test chỉ kiểm thành công, ghi số đo (hiện trạng ~250–350 ms, lần gọi đầu ~1 giây) | O-04;knowledge-base |
| TVP-022 | - | [ngoài phạm vi] Token hết hạn theo thời gian / sau khi API tự reset dữ liệu (phút x1 UTC): Q6 đã chốt không kiểm tự động (không chủ động được thời điểm reset); ghi cải tiến IMP-04 | O-21;Q6;IMP-04 |
| TVP-029 | - | [ngoài phạm vi RB-101] Ma trận quyền đầy đủ: không có token, token rỗng / viết hoa / bớt / thêm ký tự, token đặt sai chỗ (Authorization: Bearer, query ?token=, tên cookie TOKEN), Authorization: Basic: thuộc RB-102 AC-7 (Q7 đã chốt); hiện trạng đã ghi ở O-19, O-20 | O-19;O-20;Q7 |
| TVP-034 | - | [ngoài phạm vi] Ping báo đúng khi API ngừng hoạt động: không giả lập được sự cố trên API công khai | review |
| TVP-038 | - | [ngoài phạm vi] Unicode ở tên đăng nhập / mật khẩu (chữ có dấu, ký tự trông giống chữ Latin): tài khoản chỉ có ký tự ASCII nên mọi biến thể đều là 'sai tài khoản' như TVP-005; tốn thêm lần đăng nhập sai (Q12) mà không thêm lớp mới | review-B4;Q12 |
