# BUG-40: tái hiện độc lập (2026-11-29)

**API phục vụ trên HTTP thường: không chuyển hướng sang HTTPS, không HSTS**

Script riêng [`tests/repro/restful-booker-auth-api.repro.ts`](../../../../../../tests/repro/restful-booker-auth-api.repro.ts) (`npm run repro -- restful-booker-auth-api -g BUG-40`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): mọi request **viết tay** trên socket (TLS cho https, TCP cho http), gửi đúng các dòng header ghi dưới đây, không theo chuyển hướng (bộ test dùng `APIRequestContext` + `node:https`). Máy chủ: https://restful-booker.herokuapp.com. Bắt đầu 2026-11-29T03:33:56Z (UTC).

**Số lần lặp: 1** cho request đăng nhập sai (ngân sách TD-27: bug này gửi đúng 1 lần `POST /auth` không cấp token; HITL #3 quyết định 4: BUG-37 → BUG-40 tổng 8 lần, ở ngày UTC kế tiếp). Lặp lại của bug là **2 lần chạy tự động** (`run-20261127-143546`, `run-20261128-051405`), xem mục "Tần suất" trong `defects.md`. Cột "Lặp" ghi số lần gửi của từng dòng.

Ký hiệu: `***` = mật khẩu quản trị (biến môi trường `RB_ADMIN_PASSWORD`, đã che); `"token":"***(n ký tự)"` = token thật đã che, chỉ ghi độ dài; `qa-rb101-wrong-pass`, `qa-rb101-no-such-user` là dữ liệu sai của `test-data.md` (TD-02, TD-03). Các bước làm bằng tay (curl) nằm trong `defects.md`.

## Kết quả

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lặp |
|---|---|---|---|---|---|
| 1 | Đối chứng: tài khoản đúng qua **HTTPS** (đọc thêm HSTS của phản hồi `/auth`) | 200, `application/json`, có `token` (AC-1) | 200 `application/json; charset=utf-8` `{"token":"***(15 ký tự)"}` | ✅ đúng (đối chứng) | 1 lần |
| 2 | `GET http://…/ping` | **301 / 308**, `Location: https://…/ping`, hoặc bị từ chối (Q11, HITL #1 mục 6) | 201 `text/plain; charset=utf-8` `Created`, Location (không có) | ❌ lỗi | 2 lần, giống nhau |
| 3 | 🆕 `GET http://…/booking?firstname=<tên không có>` (endpoint đọc của RB-102, cùng cấu hình máy chủ) | **301 / 308** sang https, hoặc bị từ chối (Q11) | 200 `application/json; charset=utf-8` `[]`, Location (không có) | ❌ lỗi | 2 lần, giống nhau |
| 4 | `POST http://…/auth`, tài khoản **sai** (TD-24) | **307 / 308** sang https hoặc bị từ chối, **không** qua bước kiểm tài khoản (Q11) | 200 `application/json; charset=utf-8` `{"reason":"Bad credentials"}`, Location (không có) | ❌ lỗi | 1 lần |
| 5 | Header `Strict-Transport-Security` trên HTTPS (`GET /ping` ×2 + phản hồi `POST /auth` đối chứng) | có, `max-age` > 0 (Q11) | (không có) | ❌ lỗi | 3 lần, giống nhau |

Kết luận (tính từ bảng trên): **4/4** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (theo thứ tự)

| # | Thời điểm (UTC) | Request | Header gửi (gửi thô, đủ mọi dòng) | Body gửi | Mã | Header nhận (content-type · content-length · location · HSTS) | Body nhận (trích) |
|---|---|---|---|---|---|---|---|
| 1 | 03:33:56 | `POST /auth` | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 45 · Connection: close | `{"username":"admin","password":"***"}` | **200** | content-type: application/json; charset=utf-8 · content-length: 27 | `{"token":"***(15 ký tự)"}` |
| 2 | 03:33:57 | `GET http://restful-booker.herokuapp.com/ping` | Host: restful-booker.herokuapp.com · Connection: close | (trống) | **201** | content-type: text/plain; charset=utf-8 · content-length: 7 | `Created` |
| 3 | 03:33:57 | `GET http://restful-booker.herokuapp.com/ping` | Host: restful-booker.herokuapp.com · Connection: close | (trống) | **201** | content-type: text/plain; charset=utf-8 · content-length: 7 | `Created` |
| 4 | 03:33:58 | `GET http://restful-booker.herokuapp.com/booking?firstname=QA-RB101-REPRO-mx1abrea-khong-co` | Host: restful-booker.herokuapp.com · Accept: application/json · Connection: close | (trống) | **200** | content-type: application/json; charset=utf-8 · content-length: 2 | `[]` |
| 5 | 03:33:58 | `GET http://restful-booker.herokuapp.com/booking?firstname=QA-RB101-REPRO-mx1abrea-khong-co` | Host: restful-booker.herokuapp.com · Accept: application/json · Connection: close | (trống) | **200** | content-type: application/json; charset=utf-8 · content-length: 2 | `[]` |
| 6 | 03:33:59 | `POST http://restful-booker.herokuapp.com/auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 69 · Connection: close | `{"username":"qa-rb101-no-such-user","password":"qa-rb101-wrong-pass"}` | **200** | content-type: application/json; charset=utf-8 · content-length: 28 | `{"reason":"Bad credentials"}` |
| 7 | 03:34:00 | `GET /ping` | Host: restful-booker.herokuapp.com · Connection: close | (trống) | **201** | content-type: text/plain; charset=utf-8 · content-length: 7 | `Created` |
| 8 | 03:34:01 | `GET /ping` | Host: restful-booker.herokuapp.com · Connection: close | (trống) | **201** | content-type: text/plain; charset=utf-8 · content-length: 7 | `Created` |

Số request: **8**; đăng nhập thất bại (`POST /auth` không cấp token) gửi trong bug này: **1** (kế hoạch 1); bộ đếm ngày UTC 20261129 (TD-27, dùng chung với bộ test): 7 → **8**/30. Không tạo booking, không cần dọn dẹp.
