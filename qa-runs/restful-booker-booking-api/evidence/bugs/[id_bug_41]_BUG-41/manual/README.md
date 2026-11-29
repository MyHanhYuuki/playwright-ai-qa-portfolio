# BUG-41: tái hiện độc lập (2026-11-28)

**POST /booking: thiếu trường bắt buộc / null / sai cấu trúc bị trả 500 thay vì 400**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-41`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:15:14Z, lần 2 2026-11-28T12:15:24Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-41r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST /booking, thiếu `firstname` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 2 | POST /booking, thiếu `lastname` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 3 | POST /booking, thiếu `totalprice` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 4 | POST /booking, thiếu `depositpaid` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 5 | POST /booking, thiếu `bookingdates` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 6 | POST /booking, thiếu `bookingdates.checkin` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 7 | POST /booking, thiếu `bookingdates.checkout` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 8 | POST /booking, body `{}` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 9 | POST /booking, body `[]` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 10 | POST /booking, `"totalprice": null` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 11 | POST /booking, `"depositpaid": null` | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 12 | POST /booking, `"firstname": 12345` (số) | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 13 | POST /booking, `"bookingdates": "2031-01-10"` (chuỗi) | 400, không 5xx (Q1 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 14 | Sau 13 request: tìm theo firstname `<FN>` và 2 lastname của biến thể mất firstname | không có booking nào (Q1 b: không tạo) | 0 booking | ✅ đúng (đối chứng) | giống |
| 15 | PUT /booking/X thiếu `firstname` (cùng thao tác, endpoint khác) | 400 (Q1 b) | 400 `text/plain; charset=utf-8` `Bad Request` | ✅ đúng (đối chứng) | giống |
| 16 | GET /booking/X sau PUT bị từ chối | không đổi (lastname `41-put`, giá 150) | lastname `41-put`, giá 150 | ✅ đúng (đối chứng) | giống |

Kết luận (tính từ bảng trên): **13/13** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 3/3.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"lastname":"<FN>-nofn","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 2 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 3 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-totalprice","depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 4 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-depositpaid","totalprice":150,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 5 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-bookingdates","totalprice":150,"depositpaid":false,"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 6 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-checkin","totalprice":150,"depositpaid":false,"bookingdates":{"checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 7 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-checkout","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 8 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 9 | `POST /booking` | Content-Type: application/json · Accept: application/json | `[]` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 10 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-price-null","totalprice":null,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 11 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-paid-null","totalprice":150,"depositpaid":null,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 12 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":12345,"lastname":"<FN>-fnum","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 13 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-dates-str","totalprice":150,"depositpaid":false,"bookingdates":"2031-01-10","additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 14 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 15 | `GET /booking?lastname=<FN>-nofn` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 16 | `GET /booking?lastname=<FN>-fnum` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 17 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"41-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"41-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"add… (tổng 197 ký tự)` |
| 18 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"41-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 19 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"41-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 20 | `PUT /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"lastname":"<FN>-put-moi","totalprice":275,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **400** | text/plain; charset=utf-8 | `Bad Request` |
| 21 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"41-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 22 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"41-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 23 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 24 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 25 | `GET /booking?lastname=<FN>-nofn` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 26 | `GET /booking?lastname=<FN>-fnum` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 27 | `GET /booking?lastname=<FN>-put-moi` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **27**, lần 2 **27** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
