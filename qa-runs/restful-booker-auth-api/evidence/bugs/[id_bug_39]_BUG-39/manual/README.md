# BUG-39: tái hiện độc lập (2026-11-29)

**POST /auth: tài khoản đúng gửi định dạng body không hỗ trợ bị báo 200 Bad credentials thay vì 415**

Script riêng [`tests/repro/restful-booker-auth-api.repro.ts`](../../../../../../tests/repro/restful-booker-auth-api.repro.ts) (`npm run repro -- restful-booker-auth-api -g BUG-39`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): mọi request **viết tay** trên socket (TLS cho https, TCP cho http), gửi đúng các dòng header ghi dưới đây, không theo chuyển hướng (bộ test dùng `APIRequestContext` + `node:https`). Máy chủ: https://restful-booker.herokuapp.com. Bắt đầu 2026-11-29T03:33:50Z (UTC).

**Số lần lặp: 1** cho request đăng nhập sai (ngân sách TD-27: bug này gửi đúng 3 lần `POST /auth` không cấp token; HITL #3 quyết định 4: BUG-37 → BUG-40 tổng 8 lần, ở ngày UTC kế tiếp). Lặp lại của bug là **2 lần chạy tự động** (`run-20261127-143546`, `run-20261128-051405`), xem mục "Tần suất" trong `defects.md`. Cột "Lặp" ghi số lần gửi của từng dòng.

Ký hiệu: `***` = mật khẩu quản trị (biến môi trường `RB_ADMIN_PASSWORD`, đã che); `"token":"***(n ký tự)"` = token thật đã che, chỉ ghi độ dài; `qa-rb101-wrong-pass`, `qa-rb101-no-such-user` là dữ liệu sai của `test-data.md` (TD-02, TD-03). Các bước làm bằng tay (curl) nằm trong `defects.md`.

## Kết quả

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lặp |
|---|---|---|---|---|---|
| 1 | Đối chứng 1: tài khoản đúng, JSON (AC-1) | 200, `application/json`, có `token` (AC-1) | 200 `application/json; charset=utf-8` `{"token":"***(15 ký tự)"}` | ✅ đúng (đối chứng) | 1 lần |
| 2 | Đối chứng 2: tài khoản đúng, URL-encoded (định dạng được chấp nhận, Q4) | 200, có `token` (Q4, TD-13) | 200 `application/json; charset=utf-8` `{"token":"***(15 ký tự)"}` | ✅ đúng (đối chứng) | 1 lần |
| 3 | **Không có** header `Content-Type`, body JSON tài khoản đúng | **415**, JSON, không báo `Bad credentials`, không token (Q4, HITL #1 mục 4) | 200 `application/json; charset=utf-8` `{"reason":"Bad credentials"}` | ❌ lỗi | 1 lần |
| 4 | `Content-Type: application/xml`, body XML tài khoản đúng (chưa có TC, O-13) | **415**, JSON, không báo `Bad credentials`, không token (Q4, HITL #1 mục 4) | 200 `application/json; charset=utf-8` `{"reason":"Bad credentials"}` | ❌ lỗi | 1 lần |
| 5 | `Content-Type: text/plain`, body JSON tài khoản đúng (chưa có TC, O-13) | **415**, JSON, không báo `Bad credentials`, không token (Q4, HITL #1 mục 4) | 200 `application/json; charset=utf-8` `{"reason":"Bad credentials"}` | ❌ lỗi | 1 lần |

Kết luận (tính từ bảng trên): **3/3** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 2/2.

## Request đã gửi (theo thứ tự)

| # | Thời điểm (UTC) | Request | Header gửi (gửi thô, đủ mọi dòng) | Body gửi | Mã | Header nhận (content-type · content-length · location · HSTS) | Body nhận (trích) |
|---|---|---|---|---|---|---|---|
| 1 | 03:33:50 | `POST /auth` | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 45 · Connection: close | `{"username":"admin","password":"***"}` | **200** | content-type: application/json; charset=utf-8 · content-length: 27 | `{"token":"***(15 ký tự)"}` |
| 2 | 03:33:52 | `POST /auth` | Host: restful-booker.herokuapp.com · Content-Type: application/x-www-form-urlencoded · Accept: application/json · Content-Length: 35 · Connection: close | `username=admin&password=***` | **200** | content-type: application/json; charset=utf-8 · content-length: 27 | `{"token":"***(15 ký tự)"}` |
| 3 | 03:33:53 | `POST /auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Accept: application/json · Content-Length: 45 · Connection: close | `{"username":"admin","password":"***"}` | **200** | content-type: application/json; charset=utf-8 · content-length: 28 | `{"reason":"Bad credentials"}` |
| 4 | 03:33:54 | `POST /auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Content-Type: application/xml · Accept: application/json · Content-Length: 71 · Connection: close | `<auth><username>admin</username><password>***</password></auth>` | **200** | content-type: application/json; charset=utf-8 · content-length: 28 | `{"reason":"Bad credentials"}` |
| 5 | 03:33:55 | `POST /auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Content-Type: text/plain · Accept: application/json · Content-Length: 45 · Connection: close | `{"username":"admin","password":"***"}` | **200** | content-type: application/json; charset=utf-8 · content-length: 28 | `{"reason":"Bad credentials"}` |

Số request: **5**; đăng nhập thất bại (`POST /auth` không cấp token) gửi trong bug này: **3** (kế hoạch 3); bộ đếm ngày UTC 20261129 (TD-27, dùng chung với bộ test): 4 → **7**/30. Không tạo booking, không cần dọn dẹp.
