# BUG-49: tái hiện độc lập (2026-11-28)

**POST / GET /booking: Accept không hỗ trợ trả lỗi (418 / lỗi nội bộ) nhưng POST vẫn tạo booking**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-49`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:31:35Z, lần 2 2026-11-28T12:31:48Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-49r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST /booking `Accept: text/plain` (lastname `49-post-tp`), gửi 2 lần như client thử lại | 406, không tạo booking (Q9 a) | lần 1: 418 `text/plain; charset=utf-8` `I'm a Teapot`; lần 2: 418; tìm theo tên: 2 booking | ❌ lỗi | giống |
| 2 | POST /booking `Accept: application/x-www-form-urlencoded` (lastname `49-post-ue`), gửi 2 lần như client thử lại | 406, không tạo booking (Q9 a) | lần 1: 200 `text/html; charset=utf-8` `formurlencoded is not a function`; lần 2: 200; tìm theo tên: 2 booking | ❌ lỗi | giống |
| 3 | GET /booking/H `Accept: text/plain` | 406, không lộ lỗi nội bộ (Q9 a) | 418 `text/plain; charset=utf-8` `I'm a Teapot` | ❌ lỗi | giống |
| 4 | GET /booking/H `Accept: application/x-www-form-urlencoded` | 406, không lộ lỗi nội bộ (Q9 a) | 200 `text/html; charset=utf-8` `formurlencoded is not a function` | ❌ lỗi | giống |
| 5 | PUT /booking/H `Accept: text/plain` (lastname mới `49-h-put-tp`) | 406, booking không đổi (Q9 a: không sửa gì) | 418 `text/plain; charset=utf-8` `I'm a Teapot`; GET lastname `49-h-put-tp` | ❌ lỗi | giống |
| 6 | PATCH /booking/H `Accept: text/plain` `{"lastname":"49-h-patch-tp"}` | 406, booking không đổi (Q9 a) | 500 `text/plain; charset=utf-8` `Internal Server Error`; GET lastname `49-h-patch-tp` | ❌ lỗi | giống |
| 7 | DELETE /booking/K `Accept: application/x-www-form-urlencoded` | mã trả về khớp việc đã làm: 2xx và đã xóa, hoặc 406 và chưa xóa (Q9 a) | 201 `text/plain; charset=utf-8` `Created`; GET sau đó 404 | ✅ đúng (đối chứng) | giống |

Kết luận (tính từ bảng trên): **6/6** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"49-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":H,"booking":{"firstname":"<FN>","lastname":"49-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 2 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 3 | `POST /booking` | Content-Type: application/json · Accept: text/plain | `{"firstname":"<FN>","lastname":"49-post-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 4 | `POST /booking` | Content-Type: application/json · Accept: text/plain | `{"firstname":"<FN>","lastname":"49-post-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 5 | `GET /booking?firstname=<FN>&lastname=49-post-tp` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 2 phần tử, có ẩn-tp-1, ẩn-tp-2 |
| 6 | `POST /booking` | Content-Type: application/json · Accept: application/x-www-form-urlencoded | `{"firstname":"<FN>","lastname":"49-post-ue","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | text/html; charset=utf-8 | `formurlencoded is not a function` |
| 7 | `POST /booking` | Content-Type: application/json · Accept: application/x-www-form-urlencoded | `{"firstname":"<FN>","lastname":"49-post-ue","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | text/html; charset=utf-8 | `formurlencoded is not a function` |
| 8 | `GET /booking?firstname=<FN>&lastname=49-post-ue` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 2 phần tử, có ẩn-ue-1, ẩn-ue-2 |
| 9 | `GET /booking/H` | Accept: text/plain | (trống) | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 10 | `GET /booking/H` | Accept: application/x-www-form-urlencoded | (trống) | **200** | text/html; charset=utf-8 | `formurlencoded is not a function` |
| 11 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 12 | `PUT /booking/H` | Content-Type: application/json · Accept: text/plain · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"49-h-put-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 13 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-h-put-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Break… (tổng 176 ký tự)` |
| 14 | `PATCH /booking/H` | Content-Type: application/json · Accept: text/plain · Authorization: Basic *** | `{"lastname":"49-h-patch-tp"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 15 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-h-patch-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 16 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"49-k","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":K,"booking":{"firstname":"<FN>","lastname":"49-k","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 17 | `GET /booking/K` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-k","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 18 | `GET /booking/K` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-k","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 19 | `DELETE /booking/K` | Accept: application/x-www-form-urlencoded · Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 20 | `GET /booking/K` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 21 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-h-patch-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 22 | `DELETE /booking/H` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 23 | `GET /booking/ẩn-tp-1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-post-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 24 | `DELETE /booking/ẩn-tp-1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 25 | `GET /booking/ẩn-tp-2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-post-tp","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 26 | `DELETE /booking/ẩn-tp-2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 27 | `GET /booking/ẩn-ue-1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-post-ue","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 28 | `DELETE /booking/ẩn-ue-1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 29 | `GET /booking/ẩn-ue-2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"49-post-ue","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 30 | `DELETE /booking/ẩn-ue-2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 31 | `GET /booking/K` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 32 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **32**, lần 2 **32** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 6, lần 2 6; đã xóa 12 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
