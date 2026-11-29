# BUG-38: tái hiện độc lập (2026-11-29)

**POST /auth: phản hồi lỗi 400 / 413 là text/plain, không phải JSON**

Script riêng [`tests/repro/restful-booker-auth-api.repro.ts`](../../../../../../tests/repro/restful-booker-auth-api.repro.ts) (`npm run repro -- restful-booker-auth-api -g BUG-38`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): mọi request **viết tay** trên socket (TLS cho https, TCP cho http), gửi đúng các dòng header ghi dưới đây, không theo chuyển hướng (bộ test dùng `APIRequestContext` + `node:https`). Máy chủ: https://restful-booker.herokuapp.com. Bắt đầu 2026-11-29T03:33:44Z (UTC).

**Số lần lặp: 1** cho request đăng nhập sai (ngân sách TD-27: bug này gửi đúng 3 lần `POST /auth` không cấp token; HITL #3 quyết định 4: BUG-37 → BUG-40 tổng 8 lần, ở ngày UTC kế tiếp). Lặp lại của bug là **2 lần chạy tự động** (`run-20261127-143546`, `run-20261128-051405`), xem mục "Tần suất" trong `defects.md`. Cột "Lặp" ghi số lần gửi của từng dòng.

Ký hiệu: `***` = mật khẩu quản trị (biến môi trường `RB_ADMIN_PASSWORD`, đã che); `"token":"***(n ký tự)"` = token thật đã che, chỉ ghi độ dài; `qa-rb101-wrong-pass`, `qa-rb101-no-such-user` là dữ liệu sai của `test-data.md` (TD-02, TD-03). Các bước làm bằng tay (curl) nằm trong `defects.md`.

## Kết quả

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lặp |
|---|---|---|---|---|---|
| 1 | Đối chứng: tài khoản đúng → phản hồi JSON (AC-5) | 200, `application/json`, có `token` (AC-1) | 200 `application/json; charset=utf-8` `{"token":"***(15 ký tự)"}` | ✅ đúng (đối chứng) | 1 lần |
| 2 | JSON hỏng `{"username": "<tên>", "password": ` (cắt sau khóa `password`) | **400**, `application/json`, body là object JSON (AC-5, Q3) | 400 `text/plain; charset=utf-8` `Bad Request` | ❌ lỗi | 1 lần |
| 3 | Body XML với `Content-Type: application/json` (tài khoản sai TD-03 (2) + TD-02) | **400**, `application/json`, body là object JSON (AC-5, Q3) | 400 `text/plain; charset=utf-8` `Bad Request` | ❌ lỗi | 1 lần |
| 4 | Body ~200 KB (204878 byte, TD-10 với tài khoản sai) | **413**, `application/json`, body là object JSON (AC-5, Q3) | 413 `text/plain; charset=utf-8` `Payload Too Large` | ❌ lỗi | 1 lần |
| 5 | Cùng lớp đọc body ở endpoint khác: `POST /booking` JSON hỏng `{"firstname": ` (không tạo booking) | tham khảo: RB-102 không đòi lỗi dạng JSON (O-08 RB-102: 400 là đúng) | 400 `text/plain; charset=utf-8` `Bad Request` | ℹ️ tham khảo | 1 lần |

Kết luận (tính từ bảng trên): **3/3** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (theo thứ tự)

| # | Thời điểm (UTC) | Request | Header gửi (gửi thô, đủ mọi dòng) | Body gửi | Mã | Header nhận (content-type · content-length · location · HSTS) | Body nhận (trích) |
|---|---|---|---|---|---|---|---|
| 1 | 03:33:44 | `POST /auth` | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 45 · Connection: close | `{"username":"admin","password":"***"}` | **200** | content-type: application/json; charset=utf-8 · content-length: 27 | `{"token":"***(15 ký tự)"}` |
| 2 | 03:33:45 | `POST /auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 34 · Connection: close | `{"username": "admin", "password": ` | **400** | content-type: text/plain; charset=utf-8 · content-length: 11 | `Bad Request` |
| 3 | 03:33:46 | `POST /auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 95 · Connection: close | `<auth><username>qa-rb101-no-such-user</username><password>qa-rb101-wrong-pass</password></auth>` | **400** | content-type: text/plain; charset=utf-8 · content-length: 11 | `Bad Request` |
| 4 | 03:33:47 | `POST /auth` (đăng nhập thất bại) | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 204878 · Connection: close | `{"username":"qa-rb101-no-such-user","password":"qa-rb101-wrong-pass","pad":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa… (tổng 204878 byte)` | **413** | content-type: text/plain; charset=utf-8 · content-length: 17 | `Payload Too Large` |
| 5 | 03:33:49 | `POST /booking` | Host: restful-booker.herokuapp.com · Content-Type: application/json · Accept: application/json · Content-Length: 14 · Connection: close | `{"firstname": ` | **400** | content-type: text/plain; charset=utf-8 · content-length: 11 | `Bad Request` |

Số request: **5**; đăng nhập thất bại (`POST /auth` không cấp token) gửi trong bug này: **3** (kế hoạch 3); bộ đếm ngày UTC 20261129 (TD-27, dùng chung với bộ test): 1 → **4**/30. Không tạo booking, không cần dọn dẹp.
