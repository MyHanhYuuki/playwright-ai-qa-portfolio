# BUG-50: tái hiện độc lập (2026-11-28)

**POST / GET / PUT /booking với Accept: application/xml: phản hồi XML có Content-Type text/html**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-50`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:17:31Z, lần 2 2026-11-28T12:17:34Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-50r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST /booking `Accept: application/xml` | Content-Type `application/xml` hoặc `text/xml` (AC-8) | 200 `text/html; charset=utf-8`, body bắt đầu `<?xml version='1.0'?> <created…` | ❌ lỗi | giống |
| 2 | GET /booking/X `Accept: application/json` (đối chứng) | Content-Type `application/json` (AC-8) | 200 `application/json; charset=utf-8` | ✅ đúng (đối chứng) | giống |
| 3 | GET /booking/X `Accept: application/xml` | Content-Type XML (AC-8) | 200 `text/html; charset=utf-8` | ❌ lỗi | giống |
| 4 | PUT /booking/X `Accept: application/xml` | Content-Type XML (AC-8) | 200 `text/html; charset=utf-8` | ❌ lỗi | giống |
| 5 | PATCH /booking/X `Accept: application/xml` (cùng thao tác, endpoint chưa có trong known-issues) | Content-Type XML (AC-8) | 200 `text/html; charset=utf-8` | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **4/4** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/xml | `{"firstname":"<FN>","lastname":"50-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | text/html; charset=utf-8 | `<?xml version='1.0'?> <created-booking> <bookingid>X</bookingid> <booking> <firstname><FN></firstname> <lastname>50-x</lastname> <totalprice>150</totalprice> <depositpaid… (tổng 358 ký tự)` |
| 2 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"50-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 3 | `GET /booking/X` | Accept: application/xml | (trống) | **200** | text/html; charset=utf-8 | `<?xml version='1.0'?> <booking> <firstname><FN></firstname> <lastname>50-x</lastname> <totalprice>150</totalprice> <depositpaid>false</depositpaid> <bookingdates> <checki… (tổng 296 ký tự)` |
| 4 | `PUT /booking/X` | Content-Type: application/json · Accept: application/xml · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"50-x-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | text/html; charset=utf-8 | `<?xml version='1.0'?> <booking> <firstname><FN></firstname> <lastname>50-x-put</lastname> <totalprice>150</totalprice> <depositpaid>false</depositpaid> <bookingdates> <ch… (tổng 300 ký tự)` |
| 5 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"50-x-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 6 | `PATCH /booking/X` | Content-Type: application/json · Accept: application/xml · Authorization: Basic *** | `{"additionalneeds":"Dinner"}` | **200** | text/html; charset=utf-8 | `<?xml version='1.0'?> <booking> <firstname><FN></firstname> <lastname>50-x-put</lastname> <totalprice>150</totalprice> <depositpaid>false</depositpaid> <bookingdates> <ch… (tổng 297 ký tự)` |
| 7 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"50-x-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Dinner"}` |
| 8 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 9 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **9**, lần 2 **9** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
