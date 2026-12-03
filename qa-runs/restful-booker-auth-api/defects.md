# Bug report: RB-101 Xác thực và kiểm tra hệ thống (restful-booker-auth-api)

Bug report các defect RB-101 đã duyệt ở HITL #3: bước tái hiện bằng `curl`, mong đợi / thực tế, bằng chứng.

- **Bug**: 4 Open (BUG-37 → BUG-40) · không có bug mới
- **Severity**: 2 Medium · 2 Low (Priority đề xuất: 1 P2 · 3 P3)
- **Người báo**: MyHanhYuuki (QC) · 2026-11-29
- **Bằng chứng**: [`run-20261128-051405`](run-results/run-20261128-051405.json) · tái hiện độc lập 4/4 bug (request đăng nhập sai 1/1, request khác 2/2)
- **Liên quan**: [`known-issues.md`](known-issues.md) · [`triage.md`](triage.md) · [`rtm.md`](rtm.md)

## Tổng hợp
| Bug | Endpoint | Ticket | Test case | Tiêu đề | Severity | Priority (đề xuất) | Trạng thái |
|---|---|---|---|---|---|---|---|
| [BUG-37](#bug-37) | `POST /auth` | `[id_bug_37]` | TC-004 → TC-011, TC-016 | Đăng nhập thất bại trả `200 OK` thay vì `401` / `400` | Medium | P2 | Open |
| [BUG-38](#bug-38) | `POST /auth` | `[id_bug_38]` | TC-012, TC-013 | Phản hồi lỗi `400` / `413` là `text/plain`, không phải JSON | Low | P3 | Open |
| [BUG-39](#bug-39) | `POST /auth` | `[id_bug_39]` | TC-014 | Tài khoản đúng gửi định dạng body không hỗ trợ bị báo `200 Bad credentials` thay vì `415` | Low | P3 | Open |
| [BUG-40](#bug-40) | `GET /ping` + `POST /auth` (+ `GET /booking` 🆕) | `[id_bug_40]` | TC-030 | API phục vụ trên HTTP thường: không chuyển hướng sang HTTPS, không HSTS | Medium | P3 | Open |

> **Severity** (mức nghiêm trọng): theo `known-issues.md`, người duyệt chốt ở HITL #1 và giữ nguyên ở HITL #3. **Priority** (mức ưu tiên sửa): PO/PM chốt, QC chỉ đề xuất. P1 sửa trước release · P2 nên sửa trong đợt này · P3 sửa khi tiện.
> **Cách chọn priority**: theo [tiêu chí P1 / P2 / P3](../../docs/ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority) chung của dự án (chấm lại 2026-12-03, xem "Lịch sử thay đổi"). Priority không suy từ severity.

## Môi trường và chuẩn bị chung
**Môi trường chung**:
- https://restful-booker.herokuapp.com (API luyện tập **công khai, dùng chung**; dữ liệu và token bị đặt lại khoảng 10 phút một lần ở phút x1 giờ UTC)
- Client tái hiện: Node 26.1.0 (`node:tls` / `node:net`, chạy bằng Playwright 1.65.1 test runner), Windows 11
- 2026-11-29.
- Tài khoản quản trị: biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD` (giá trị công khai của tài liệu API, mục Auth; không ghi ở đây).

**Điều kiện trước chung**:
- Máy chủ đã thức (lần gọi đầu có thể chậm / 503: lỗi môi trường).
- **Ngân sách đăng nhập thất bại** (TD-27): mỗi `POST /auth` không cấp token (kể cả `400` / `413` và lần gửi qua `http://`) tính vào ngân sách **30 lần mỗi ngày UTC** dùng chung với bộ test; tái hiện cả 4 bug tốn **8** lần, không lặp lại vô tội vạ.
- Không thử dò mật khẩu (chỉ dùng giá trị sai của `test-data.md`).
- **Không gửi mật khẩu thật qua `http://`**.

**Chuẩn bị (bash + curl)**:
```bash
RB=https://restful-booker.herokuapp.com
RBH=http://restful-booker.herokuapp.com          # chỉ dùng ở BUG-40, chỉ với tài khoản SAI
J=(-H "Content-Type: application/json" -H "Accept: application/json")
OK="{\"username\":\"$RB_ADMIN_USERNAME\",\"password\":\"$RB_ADMIN_PASSWORD\"}"   # TD-01, chỉ gửi qua HTTPS
# Đối chứng (không tính vào ngân sách): curl -i -X POST $RB/auth "${J[@]}" -d "$OK"   → 200 {"token":"<15 ký tự>"}
```
**Dữ liệu chung** ([`test-data.md`](test-data.md)): TD-01 tài khoản đúng; TD-02 mật khẩu sai `qa-rb101-wrong-pass`; TD-03 tên không tồn tại `qa-rb101-no-such-user`; TD-10 → TD-12 body lỗi / định dạng; TD-24 HTTP thường; TD-27 ngân sách.

**Tần suất**:
- Mọi bug **100 %**: 2 lần chạy tự động (`run-20261128-051405` chính thức và `run-20261127-143546`, đọc `error_details`: mọi lỗi nằm đúng assertion của bug, Received khớp hiện trạng) + tái hiện độc lập **1/1** cho mỗi request đăng nhập sai (ngân sách TD-27 không cho lặp lần 2; người giao việc chốt "chạy một lần").
- **Đã chốt (người dùng, 2026-11-29, theo đề xuất)**: chấp nhận 1/1 cho request đăng nhập sai; bằng chứng lặp lại là các lần chạy tự động + lúc phân tích 2/2 (O-08, O-13, O-14, O-24).
- Request không tính ngân sách (BUG-40: `GET http://…`, HSTS) lặp **2 lần, kết quả giống nhau** ngay trong lần tái hiện.

---

## Chung: cả 2 endpoint

<a id="bug-40"></a>
### BUG-40: [Bảo mật / giao thức] API phục vụ trên HTTP thường: không chuyển hướng sang HTTPS, không có HSTS
| Ở đâu | Vấn đề |
|---|---|
| `http://restful-booker.herokuapp.com` · `GET /ping`, `POST /auth`, 🆕 `GET /booking` · phản hồi HTTPS mọi endpoint | Gọi API bằng `http://` vẫn được xử lý bình thường, tài khoản quản trị và token có thể đi **dạng rõ**; HTTPS không báo trình duyệt / client luôn dùng HTTPS |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `GET http://…/ping` → **301 / 308**, `Location: https://…/ping`, hoặc bị từ chối (Q11, HITL #1 mục 6) | **201** `Created` (`text/plain`), không có `Location` (2/2 lần) |
| 2 | `POST http://…/auth` → **307 / 308** sang https hoặc bị từ chối, **không** qua bước kiểm tài khoản (Q11) | **200** `{"reason":"Bad credentials"}` (JSON), không `Location`: tài khoản được kiểm trên HTTP thường (tài khoản sai TD-24). Lúc phân tích, reviewer gửi tài khoản **đúng** qua HTTP: `200` + token (O-24, 1/1, không lặp lại để không lộ mật khẩu) |
| 3 | Phản hồi HTTPS có `Strict-Transport-Security`, `max-age` > 0 (Q11) | **Không có** header này (`GET /ping` 2/2, phản hồi `POST /auth`) |
| 4 🆕 | `GET http://…/booking?firstname=<tên không có>` → 301 / 308 sang https hoặc bị từ chối (Q11: bắt buộc HTTPS cho API) | **200** `[]` (`application/json`), không `Location` (2/2 lần; tái hiện độc lập, chưa có TC) |
| đối chứng | Cùng tài khoản qua **HTTPS** → 200 + token (AC-1) | 200, `{"token":"***(15 ký tự)"}` (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_40]` |
| **Severity** | **Medium** (HITL #1; 2026-12-04 QA xét lại theo hệ thống thật, giữ Medium, không nâng High như `known-issues.md` từng ghi): chỉ khai thác được khi kẻ tấn công nghe lén được đường truyền **và** client lỡ dùng `http://`; client gọi đúng `https://` (base URL của tài liệu) không bị ảnh hưởng. Tài khoản quản trị gửi lên và token trả về có thể bị đọc / sửa trên đường truyền khi client lỡ dùng `http://`; không có HSTS nên client không được ép về HTTPS |
| **Priority** | **P3** (2026-12-03, trước là P2): HTTPS đã chạy đúng, thiếu chuyển hướng và HSTS là gợi ý HTTP / HTTPS (vệ sinh API); client gọi `https://` không bị ảnh hưởng. Severity Medium giữ nguyên vì rủi ro lộ tài khoản khi client lỡ dùng `http://` |
| **Liên quan** | AC-1, AC-4 · Q11 · TVP-036 · TC-030 · O-17, O-24 · RB-102 (endpoint `/booking` dùng chung cấu hình máy chủ) |
| **Dữ liệu** | TD-24 (chỉ tài khoản sai qua HTTP), TD-01 (chỉ qua HTTPS) |

**Các bước**:
1. `curl -i $RBH/ping` (curl mặc định không theo chuyển hướng)
2. `curl -i -X POST $RBH/auth "${J[@]}" -d '{"username":"qa-rb101-no-such-user","password":"qa-rb101-wrong-pass"}'` (tài khoản **sai**: tính 1 lần vào ngân sách)
3. `curl -s -D - -o /dev/null $RB/ping | grep -i strict-transport-security`
4. `curl -i "$RBH/booking?firstname=QA-RB101-khong-co"`.

**Mong đợi** (Q11):
- Bước 1, 4 → `301` / `308` với `Location: https://restful-booker.herokuapp.com/<cùng đường dẫn>` hoặc kết nối bị từ chối
- Bước 2 → `307` / `308` hoặc bị từ chối, không có `{"reason":…}`
- Bước 3 in ra `strict-transport-security: max-age=<số > 0>`.

**Thực tế**:
- Bước 1: `HTTP/1.1 201`, `text/plain`, `Created`, không `Location`.
- Bước 2: `200`, `application/json`, `{"reason":"Bad credentials"}`, không `Location`.
- Bước 3: không in gì (không có header). 🆕 Bước 4: `200`, `application/json`, `[]`, không `Location`.

**Lần chạy chính thức**:
- TC-030 (3 lỗi) Bước 1 `http://…/ping` → thực tế `201`
- Bước 2 `http://…/auth` → thực tế `200`
- Bước 3 HSTS `max-age > 0` → Received `0` (không có).

**Evidence**: tự động [TC-030](<evidence/bugs/[id_bug_40]_BUG-40/TC-030/README.md>) · [tái hiện độc lập: 4 biến thể (gồm `GET /booking` 🆕) + đối chứng HTTPS](<evidence/bugs/[id_bug_40]_BUG-40/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Router Heroku nhận cả cổng 80 và 443, ứng dụng không kiểm `X-Forwarded-Proto`.
- Thêm middleware: `X-Forwarded-Proto: http` → `308` sang `https://` cùng host + đường dẫn (hoặc từ chối), và gửi `Strict-Transport-Security: max-age=…` trên mọi phản hồi HTTPS.
- Sửa một chỗ cho cả API (`/ping`, `/auth`, `/booking`).

**Test tự động**:
- TC-030, `test.fail()`, tag `@BUG-40`.
- Biến thể `GET /booking` 🆕 chưa có TC (đề xuất ghi vào `known-issues.md`, TC ở Bài 11; chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-030 + TC-001, TC-025 (đăng nhập đúng, `GET /ping` qua HTTPS: hồi quy).

---

## Endpoint: POST /auth

<a id="bug-37"></a>
### BUG-37: [Đăng nhập] Đăng nhập thất bại trả `200 OK` thay vì `401` / `400`
| Ở đâu | Vấn đề |
|---|---|
| `POST /auth` (body JSON) · mọi kiểu tài khoản sai / thiếu / sai kiểu | Đăng nhập **thất bại** mà mã HTTP báo **thành công**: client hoặc công cụ giám sát kiểm `res.ok` / mã 2xx sẽ coi là đăng nhập được |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Sai tài khoản (chuỗi sai): sai mật khẩu, sai tên, tài khoản không tồn tại, sai hoa thường, khoảng trắng đầu / cuối tên hoặc mật khẩu, chuỗi kiểu SQL `' OR '1'='1`, tên 10 000 ký tự → **401** (Q2, HITL #1 mục 1) | **200** `{"reason":"Bad credentials"}` ở cả 11 biến thể của lần chạy chính thức (+ tái hiện độc lập: sai mật khẩu) |
| 2 | Thiếu trường / sai kiểu: thiếu `username` / `password`, `{}`, body rỗng, `""`, `null`, mảng, object `{"$ne":""}`, body là mảng, tài khoản trên query string → **400** (Q2; HITL #2 mục 2: rỗng = thiếu) | **200** `{"reason":"Bad credentials"}` ở cả 12 biến thể |
| đối chứng | Không cấp token (AC-2), body JSON nguyên văn `{"reason":"Bad credentials"}`, không 5xx (Q2) | Đúng ở mọi biến thể; cùng header, tài khoản đúng → 200 + token |

| | |
|---|---|
| **Ticket** | `[id_bug_37]` |
| **Severity** | **Medium**: không cấp token (không vượt được xác thực, AC-2 đạt) nhưng mã thành công làm client hiểu sai kết quả, giám sát đếm lỗi 4xx không thấy các lần đăng nhập sai |
| **Priority** | **P2**: mọi client của `/auth` đều gặp khi sai mật khẩu; nên sửa trong đợt này. Client đọc trường `token` thì không bị ảnh hưởng (có cách khác) |
| **Liên quan** | AC-2 · Q2 · TVP-004 → TVP-011, TVP-016 · TC-004 → TC-011, TC-016 · O-08, O-09, O-10, O-13 (query string) · BUG-39 (cùng thông báo `Bad credentials` nhưng khác chỗ sửa: lớp đọc body) |
| **Dữ liệu** | TD-02 → TD-09, TD-14 |

**Các bước**:
1. Đối chứng: `curl -i -X POST $RB/auth "${J[@]}" -d "$OK"`
2. `curl -i -X POST $RB/auth "${J[@]}" -d "{\"username\":\"$RB_ADMIN_USERNAME\",\"password\":\"qa-rb101-wrong-pass\"}"` (1 lần đăng nhập thất bại).

**Mong đợi** (Q2): bước 1 → `200` + `token`; bước 2 → **`401 Unauthorized`**, `application/json`, body `{"reason":"Bad credentials"}`, không `token`.

**Thực tế**:
- Bước 1: `200`, `{"token":"<15 ký tự>"}`.
- Bước 2: **`HTTP/1.1 200`**, `Content-Type: application/json; charset=utf-8`, `Content-Length: 28`, body `{"reason":"Bad credentials"}`, không `token`.

- Lần chạy chính thức (23 biến thể, 9 TC, mọi lỗi là `(e) HTTP 401 / 400` → Received `200`; bước không token, body nguyên văn, JSON, không 5xx đều đạt):
- TC-004 (1 lỗi) sai mật khẩu
- TC-005 (2) tên thêm `x`, tài khoản không tồn tại
- TC-006 (2) tên viết hoa chữ đầu, mật khẩu viết hoa
- TC-007 (4) khoảng trắng 4 vị trí
- TC-008 (4) thiếu `password`, thiếu `username`, `{}`, body rỗng 0 byte → Expected `400`
- TC-009 (3) `username ""`, `password ""`, `password null` → `400`
- TC-010 (5) mảng ×2, object `{"$ne":""}`, body mảng → `400`, chuỗi SQL → `401`
- TC-011 (1) tên 10 000 ký tự
- TC-016 (1) tài khoản trên query string → `400`.

**Evidence**:
- Tự động [TC-004](<evidence/bugs/[id_bug_37]_BUG-37/TC-004/README.md>) · [TC-005](<evidence/bugs/[id_bug_37]_BUG-37/TC-005/README.md>) · [TC-006](<evidence/bugs/[id_bug_37]_BUG-37/TC-006/README.md>) · [TC-007](<evidence/bugs/[id_bug_37]_BUG-37/TC-007/README.md>) · [TC-008](<evidence/bugs/[id_bug_37]_BUG-37/TC-008/README.md>) · [TC-009](<evidence/bugs/[id_bug_37]_BUG-37/TC-009/README.md>) · [TC-010](<evidence/bugs/[id_bug_37]_BUG-37/TC-010/README.md>) · [TC-011](<evidence/bugs/[id_bug_37]_BUG-37/TC-011/README.md>) · [TC-016](<evidence/bugs/[id_bug_37]_BUG-37/TC-016/README.md>)
- [tái hiện độc lập: sai mật khẩu + đối chứng (1 lần đăng nhập sai)](<evidence/bugs/[id_bug_37]_BUG-37/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Nhánh "sai tài khoản" của handler `/auth` trả `res.send({reason})` không đặt mã nên mặc định `200`.
- Đặt `401` khi tên / mật khẩu không khớp, `400` khi thiếu trường / sai kiểu (kiểm trước khi so tài khoản); giữ nguyên body.

**Test tự động**:
- TC-004 → TC-011, TC-016, `test.fail()`, tag `@BUG-37`.
- Khi sửa: chạy lại 9 TC (nhóm `@bad-login`, tính ngân sách TD-27) + TC-001 → TC-003, TC-015 (đăng nhập đúng: hồi quy).

---

<a id="bug-39"></a>
### BUG-39: [Đăng nhập] Tài khoản đúng gửi định dạng body không hỗ trợ bị báo `200 Bad credentials` thay vì `415`
| Ở đâu | Vấn đề |
|---|---|
| `POST /auth` · tài khoản **đúng**, `Content-Type` khác JSON / URL-encoded hoặc không có | Lỗi **định dạng** bị báo là **sai tài khoản**: người gọi đi tìm lỗi mật khẩu trong khi mật khẩu đúng |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `Content-Type: text/xml` (body XML), `multipart/form-data` → **415**, JSON, không báo `Bad credentials` (Q4, HITL #1 mục 4) | **200** `{"reason":"Bad credentials"}` |
| 2 | **Không có** `Content-Type`, body JSON → **415** (Q4) | **200** `{"reason":"Bad credentials"}` |
| 3 | `Content-Type: application/xml` (body XML), `text/plain` (body JSON) → **415** (Q4) | **200** `{"reason":"Bad credentials"}` (tái hiện độc lập; chưa có TC theo Q12) |
| đối chứng | Cùng tài khoản, JSON hoặc URL-encoded (định dạng được chấp nhận, Q4) → 200 + token | **200**, có token (đúng): tài khoản đúng, chỉ định dạng sai |

| | |
|---|---|
| **Ticket** | `[id_bug_39]` |
| **Severity** | **Low**: không cấp token (an toàn), chỉ gặp khi client gửi định dạng không hỗ trợ; thông báo sai làm mất thời gian dò lỗi |
| **Priority** | **P3**: sửa khi tiện, nên sửa cùng BUG-38 (cùng lớp đọc body / xử lý `Content-Type`). Lưu ý: sửa BUG-37 thành `401` mà chưa sửa bug này thì các biến thể trên sẽ nhận `401 Bad credentials`, vẫn sai (`415`) |
| **Liên quan** | AC-1, AC-2, AC-5 · Q4 · TVP-014 (TVP-015 URL-encoded dương tính) · TC-014 (TC-015 đối chứng) · O-12, O-13 · BUG-37 (cùng body trả về, khác chỗ sửa), BUG-38 (cùng lớp đọc body, khác điểm kiểm) |
| **Dữ liệu** | TD-01, TD-12, TD-13 |

**Các bước** (curl tự thêm `Content-Type: application/x-www-form-urlencoded` khi có `-d`: dùng `-H "Content-Type:"` để **bỏ** header):
1. Đối chứng: `curl -i -X POST $RB/auth "${J[@]}" -d "$OK"` và `curl -i -X POST $RB/auth -H "Accept: application/json" --data-urlencode "username=$RB_ADMIN_USERNAME" --data-urlencode "password=$RB_ADMIN_PASSWORD"`
2. `curl -i -X POST $RB/auth -H "Content-Type:" -H "Accept: application/json" -d "$OK"`
3. `curl -i -X POST $RB/auth -H "Content-Type: application/xml" -H "Accept: application/json" -d "<auth><username>$RB_ADMIN_USERNAME</username><password>$RB_ADMIN_PASSWORD</password></auth>"`
4. `curl -i -X POST $RB/auth -H "Content-Type: text/plain" -H "Accept: application/json" -d "$OK"` · (biến thể của TC: 3 với `text/xml`; `curl -i -X POST $RB/auth --form-string "username=$RB_ADMIN_USERNAME" --form-string "password=$RB_ADMIN_PASSWORD"`). Mỗi lệnh bước 2 → 4 là 1 lần đăng nhập thất bại.

**Mong đợi** (Q4): bước 1 → `200` + `token`; bước 2 → 4 → **`415 Unsupported Media Type`**, body JSON, không chứa `Bad credentials`, không `token`.

**Thực tế**:
- Bước 1: `200` + token cả 2 định dạng.
- Bước 2 → 4: **3/3** `HTTP 200`, `application/json; charset=utf-8`, body `{"reason":"Bad credentials"}`.

**Lần chạy chính thức**:
- TC-014 (6 lỗi) `text/xml`, `multipart/form-data`, không `Content-Type` (header thật sự gửi chỉ có `content-length`, `host`): mỗi biến thể `(c) HTTP 415` → Received `200` và `(e) body không chứa "Bad credentials"` → Received `true`
- Bước 0 đối chứng JSON có token.

Không gian định dạng nhỏ (5 định dạng đã biết, L13): lần chạy tự động (3) + tái hiện độc lập (3, trùng "không `Content-Type`") phủ **cả 5**.

**Evidence**:
- Tự động [TC-014](<evidence/bugs/[id_bug_39]_BUG-39/TC-014/README.md>)
- [tái hiện độc lập: không `Content-Type`, `application/xml`, `text/plain` + 2 đối chứng (request gửi thô)](<evidence/bugs/[id_bug_39]_BUG-39/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Chỉ có bộ đọc body JSON và URL-encoded; định dạng khác để `req.body` rỗng, handler coi như thiếu tên / mật khẩu nên rơi vào nhánh `Bad credentials`.
- Cần kiểm `Content-Type` **trước** (không thuộc JSON / URL-encoded → `415` JSON).

**Test tự động**:
- TC-014, `test.fail()`, tag `@BUG-39`.
- Khi sửa: chạy lại TC-014 + TC-015 (URL-encoded), TC-003 (`application/json; charset=utf-8`, `APPLICATION/JSON`: hồi quy).

---

<a id="bug-38"></a>
### BUG-38: [Đăng nhập] Phản hồi lỗi `400` / `413` của `POST /auth` là `text/plain`, không phải JSON
| Ở đâu | Vấn đề |
|---|---|
| `POST /auth` · body không đọc được (JSON hỏng, XML gửi kèm `Content-Type: application/json`) hoặc quá lớn (~200 KB) | Mã lỗi đúng nhưng body là chữ thường: client đọc lỗi dạng JSON sẽ lỗi khi phân tích phản hồi (vi phạm AC-5) |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | JSON hỏng, `Content-Type: application/json` → **400**, `application/json`, body object JSON (AC-5, Q3) | **400** `text/plain; charset=utf-8`, body `Bad Request` (11 byte) |
| 2 | Body XML với `Content-Type: application/json` → **400** JSON (AC-5, Q3) | **400** `text/plain`, `Bad Request` |
| 3 | Body ~200 KB → **413** JSON (AC-5, Q3) | **413** `text/plain; charset=utf-8`, body `Payload Too Large` (17 byte) |
| đối chứng | Phản hồi thành công / sai tài khoản là JSON (AC-5) | Đúng: `200 {"token":…}` và `200 {"reason":"Bad credentials"}` đều `application/json`; mã `400` / `413` đúng (chỉ sai định dạng body) |

| | |
|---|---|
| **Ticket** | `[id_bug_38]` |
| **Severity** | **Low**: mã lỗi đúng, không cấp token, không 5xx; chỉ khi client gửi body hỏng / quá lớn; client phải xử lý 2 định dạng lỗi |
| **Priority** | **P3**: sửa khi tiện, nên sửa cùng BUG-39 (cùng lớp đọc body) |
| **Liên quan** | AC-5 · Q3 · TVP-012, TVP-013 · TC-012, TC-013 · O-14, O-15 · BUG-39 (cùng lớp đọc body, khác điểm kiểm: định dạng của **phản hồi** lỗi) |
| **Dữ liệu** | TD-10, TD-11 (tái hiện độc lập dùng tài khoản sai TD-02 / TD-03 trong body hỏng: body bị chặn trước bước kiểm tài khoản nên không cần mật khẩu thật) |

**Các bước**:
1. `curl -i -X POST $RB/auth "${J[@]}" --data-binary "{\"username\": \"$RB_ADMIN_USERNAME\", \"password\": "` (JSON cắt cụt)
2. `curl -i -X POST $RB/auth "${J[@]}" -d '<auth><username>qa-rb101-no-such-user</username><password>qa-rb101-wrong-pass</password></auth>'`
3. `{ printf '{"username":"qa-rb101-no-such-user","password":"qa-rb101-wrong-pass","pad":"'; head -c 204800 /dev/zero | tr '\0' a; printf '"}'; } > big.json` rồi `curl -i -X POST $RB/auth "${J[@]}" --data-binary @big.json`. Mỗi bước là 1 lần đăng nhập thất bại (TD-27).

**Mong đợi** (AC-5, Q3):
- Bước 1, 2 → `400`
- Bước 3 → `413`
- Cả 3 có `Content-Type: application/json` và body là object JSON (vd `{"reason":"Bad Request"}`), không 5xx, không `token`.

**Thực tế**:
- Bước 1, 2: `HTTP/1.1 400`, `Content-Type: text/plain; charset=utf-8`, `Content-Length: 11`, `Bad Request`.
- Bước 3 (204 878 byte): `HTTP/1.1 413`, `text/plain; charset=utf-8`, `Content-Length: 17`, `Payload Too Large`.

**Lần chạy chính thức**:
- TC-012 (2 lỗi) `(d) Content-Type application/json` → Received `"text/plain"`, `(d) body đọc được thành object JSON` → Received `false` (mã `413` đạt)
- TC-013 (4 lỗi) JSON hỏng và XML với `Content-Type` JSON: cùng 2 lỗi mỗi biến thể (mã `400` đạt).

**Phạm vi** (L10, tham khảo cho dev):
- Cùng lớp đọc body ở `POST /booking` (JSON hỏng `{"firstname": `) cũng trả `400` `text/plain` `Bad Request`.
- RB-102 không đòi lỗi dạng JSON (RB-102 O-08: `400` là đúng) nên **không** tính là biến thể của bug này; nếu sửa bằng một bộ xử lý lỗi chung thì `/booking` cũng đổi theo, cần báo RB-102.

**Evidence**:
- Tự động [TC-012](<evidence/bugs/[id_bug_38]_BUG-38/TC-012/README.md>) · [TC-013](<evidence/bugs/[id_bug_38]_BUG-38/TC-013/README.md>)
- [tái hiện độc lập: 3 biến thể + đối chứng + `POST /booking` tham khảo](<evidence/bugs/[id_bug_38]_BUG-38/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Lỗi `400` / `413` sinh ra ở bộ đọc body (`body-parser` của Express) trước khi tới handler `/auth`, đi qua bộ xử lý lỗi mặc định nên trả `text/plain`.
- Thêm bộ xử lý lỗi cho `/auth` trả JSON với cùng mã.

**Test tự động**: TC-012, TC-013, `test.fail()`, tag `@BUG-38`. Khi sửa: chạy lại 2 TC + TC-001 (phản hồi JSON khi đăng nhập đúng, hồi quy).

---

## Câu hỏi mở (cho orchestrator / PO)
| # | Câu hỏi | Đề xuất |
|---|---|---|
| 1 | Tần suất tái hiện độc lập của request đăng nhập sai chỉ **1/1** (ngân sách TD-27) | Chấp nhận: 2 lần chạy tự động có `error_details` + phân tích 2/2 đủ chứng minh "luôn xảy ra"; không gửi thêm đăng nhập sai |

Đã quyết (orchestrator, 2026-11-29): (1) biến thể 🆕 `GET http://…/booking` của BUG-40 đã ghi vào `known-issues.md` RB-101 (dòng BUG-40) và RB-102 (mục "Quy tắc biến thể và cấp số"), severity Medium không đổi, TC ở Bài 11 (chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7); (2) `triage.md` mục "Kết quả HITL #3" đã sửa tên script thành `tests/repro/restful-booker-auth-api.repro.ts`.

## Không đưa vào bug report
| Mã / điểm | Lý do |
|---|---|
| `GET /ping` trả `201 Created` | Hợp đồng tài liệu (Q1 tham chiếu, HITL #1 mục 11); tiêu đề "Success 200" là lỗi tài liệu IMP-06 |
| Không giới hạn số lần thử sai | Không có yêu cầu (Q5) → IMP-05 (Medium, rủi ro bảo mật); không kiểm tự động |
| Phản hồi token không có `Cache-Control: no-store` | Cải tiến IMP-02 (Q9) |
| Sai phương thức (`GET /auth`…) trả `404` | Đạt mức tối thiểu 4xx (Q8); `405` + `Allow` là cải tiến IMP-01 |
| `POST /auth` nhận URL-encoded | Đúng (Q4), ghi tài liệu IMP-06; dùng làm đối chứng của BUG-39 |
| Tài khoản trên query string bị từ chối | Đúng (Q4); chỉ mã `200` là sai → biến thể của BUG-37 (TC-016) |
| Token sai bị từ chối `403` | Hợp đồng chung RB-101 / RB-102 (RB-102 Q4); `401` là cải tiến |

## Phương pháp và bằng chứng
- **Lần chạy**:
   - [`run-20261128-051405`](run-results/run-20261128-051405.json) (chính thức, 30 TC, project `api`, 13 test bug fail đúng assertion của bug, nội dung lỗi trong `error_details`, phản hồi thật trong `annotations`; phân loại: [`triage.md`](triage.md)).
   - Lần chạy cũ [`run-20261127-143546`](run-results/run-20261127-143546.json) (code trước review script-gen, không phải lần chính thức) có **cùng** 13 lỗi trong `error_details` (cùng assertion, cùng Received), dùng làm lần lặp thứ 2.
   - **Evidence tự động** (`test:run` của feature API tự ghi): mỗi TC một README có bảng request / phản hồi (đã che token, mật khẩu), "Thời điểm" 2026-11-28T05:14:07Z → 05:15:16Z, cùng lần chạy chính thức.
   - API không có ảnh / video: bằng chứng là **request + phản hồi**.

- **Tái hiện độc lập** (HITL #3 quyết định 4: ở ngày UTC kế tiếp, 8 lần đăng nhập sai; 2026-11-29 03:33:42Z → 03:34:01Z):
   - Script riêng [`tests/repro/restful-booker-auth-api.repro.ts`](../../tests/repro/restful-booker-auth-api.repro.ts) (`npm run repro -- restful-booker-auth-api -g BUG-37`; tên file theo feature như RB-102), **không** dùng client / spec của bộ test:
      - Mọi request **viết tay** trên socket (TLS cho https, TCP cho http), gửi đúng các dòng header ghi trong README, không theo chuyển hướng (bộ test dùng `APIRequestContext` + `node:https`)
      - Dữ liệu sai lấy từ `test-data.md`, biến thể chọn **khác** TC khi có thể.
   - Bảng kết quả + mọi request trong `evidence/bugs/<ticket>_<BUG>/manual/README.md`. **20 request**, **8 lần đăng nhập thất bại** đúng kế hoạch (BUG-37 1, BUG-38 3, BUG-39 3, BUG-40 1)
   - Bộ đếm ngày UTC 20261129 (TD-27, dùng chung với bộ test) **0 → 8/30**, không đặt `RB_BAD_LOGIN_RESET`
   - Script tự đếm và từ chối gửi khi ngày đủ 30 hoặc kế hoạch của bug không còn chỗ.
   - Không tạo booking (L17).
   - Các bước trong từng bug viết bằng `curl` để làm **bằng tay**; script gửi đúng các request đó.
   - **Lưu ý ngày 20261129**: bộ đếm ngày UTC này đã dùng 8/30 cho tái hiện, nên **không chạy `test:run` RB-101 có nhóm `@bad-login` trong ngày này** (nhóm cần đúng 30 lần, sẽ bị chặn ở lần thứ 23 và báo lỗi ngân sách, dễ đọc nhầm là script-issue); chạy tái hiện bug đăng nhập sai và `test:run` ở 2 ngày UTC khác nhau.

- **Biến thể mới thấy khi tái hiện độc lập** (đánh dấu 🆕): BUG-40 ở `GET http://…/booking` (endpoint của RB-102, cùng cấu hình máy chủ, 2/2 lần). Đã ghi vào `known-issues.md` (RB-101 và RB-102) là **biến thể của BUG-40** (cùng chỗ sửa: hạ tầng), severity không đổi (mục "Câu hỏi mở").

## Ghi chú
- **Người báo**: MyHanhYuuki (QC) · **Ngày**: 2026-11-29 · **Trạng thái duyệt**: HITL #3 (2026-11-28, [`triage.md`](triage.md) mục "Kết quả HITL #3") chuyển **4 bug BUG-37 → BUG-40** sang bước bug report với mức đã chốt ở HITL #1 trong [`known-issues.md`](known-issues.md) (không có bug mới).
- Ticket chưa log lên hệ thống quản lý bug nên tạm ghi `[id_bug_n]` (xem `tests/data/bugs.ts`). Không bug nào là biến thể của bug feature khác (BUG-01 → BUG-36 là web SauceDemo; BUG-41 → BUG-60 là endpoint `/booking`, chỗ sửa khác), xem `known-issues.md` mục "Quy tắc biến thể và cấp số".

## Lịch sử thay đổi
- 2026-12-03: chấm lại priority theo [tiêu chí P1 / P2 / P3](../../docs/ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority) (review QC lead, quyết định B1 của chủ dự án). Severity không đổi.
  - BUG-40 P2 → **P3**: HTTPS chạy đúng, thiếu chuyển hướng / HSTS là vệ sinh API (tiêu chí P3 "gợi ý HTTP / HTTPS").
  - BUG-37 giữ **P2** (mã trạng thái sai mà client dựa vào), BUG-38 và BUG-39 giữ **P3** (chỉ gặp khi client gửi sai định dạng, không cấp token).
- 2026-12-04: QA quyết theo uỷ quyền của chủ dự án ([backlog](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 11): BUG-40 **giữ Medium**, priority giữ **P3**; không nâng High.
  - Lý do: cùng tiêu chí với BUG-02 / BUG-14 / BUG-29, chấm như hệ thống thật. Khai thác cần 2 điều kiện cùng lúc (nghe lén được mạng + client lỡ dùng `http://`), HTTPS chạy đúng và là cách khác sẵn có, nên không phải "vào được không cần mật khẩu, công sức gần như bằng 0".
  - Thiếu chuyển hướng / HSTS thường được chấm thấp hơn lỗi vượt đăng nhập; Medium vẫn phản ánh rủi ro lộ tài khoản quản trị khi client cấu hình sai.
