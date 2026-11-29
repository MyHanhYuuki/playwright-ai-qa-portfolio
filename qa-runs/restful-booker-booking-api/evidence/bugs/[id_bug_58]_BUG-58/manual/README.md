# BUG-58: tái hiện độc lập (2026-11-28)

**POST /booking: thiếu / sai Content-Type hoặc body rỗng trả 500 thay vì 415 / 400**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-58`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:48:29Z, lần 2 2026-11-28T12:48:40Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-58r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST /booking không có header `Content-Type`, body JSON | 415, không 5xx (Q9 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 2 | POST /booking `Content-Type: text/plain`, body JSON | 415, không 5xx (Q9 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 3 | POST /booking `Content-Type: application/xml`, body XML | 415, không 5xx (Q9 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 4 | POST /booking `Content-Type: application/json`, body rỗng (0 byte) | 400, không 5xx (Q9 b) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 5 | POST /booking `Content-Type: application/json`, body JSON hỏng `{"firstname":` (đối chứng) | 400 `Bad Request` (O-08) | 400 `text/plain; charset=utf-8` `Bad Request` | ✅ đúng (đối chứng) | giống |
| 6 | Tìm theo firstname `<FN>` sau 5 request | không có booking nào (Q9 b: không tạo) | 0 booking | ✅ đúng (đối chứng) | giống |
| 7 | PUT /booking/X không có header `Content-Type`, body JSON (cùng thao tác ở `PUT`) | 415, không 5xx, booking giữ nguyên (Q9 b) | 400 `text/plain; charset=utf-8` `Bad Request`; GET lastname `58-x` | ❌ lỗi | giống |
| 8 | PATCH /booking/X không có header `Content-Type`, body JSON (cùng thao tác ở `PATCH`) | 415, không 5xx, booking giữ nguyên (Q9 b) | 200 `application/json; charset=utf-8` `{"firstname":"<FN>","lastna…`; GET lastname `58-x` | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **6/6** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 2/2.

Request của bug này (dòng "gửi thô") **viết tay trên socket TLS**: đi ra **đúng** các header trong bảng, không thư viện nào tự thêm `Content-Type` (APIRequestContext tự thêm cho body chuỗi; bộ test dùng `node:https`). Bằng tay: `curl -H "Content-Type:"` để bỏ header curl tự thêm.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Content-Length: 209 · Connection: close | `{"firstname":"<FN>","lastname":"58-khong-ct","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 2 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Content-Type: text/plain · Content-Length: 211 · Connection: close | `{"firstname":"<FN>","lastname":"58-text-plain","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 3 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Content-Type: application/xml · Content-Length: 303 · Connection: close | `<booking><firstname><FN></firstname><lastname>58-app-xml</lastname><totalprice>150</totalprice><depositpaid>false</depositpaid><bookingdates><checkin>2031-01-10</checkin><checkout>2031-01-12</checkout></bookingdates><additionalneeds>Breakfast</additionalneeds></booking>` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 4 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Content-Type: application/json · Content-Length: 0 · Connection: close | (trống) | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 5 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Content-Type: application/json · Content-Length: 13 · Connection: close | `{"firstname":` | **400** | text/plain; charset=utf-8 | `Bad Request` |
| 6 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 7 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 8 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 9 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 10 | `PUT /booking/X` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Authorization: Basic *** · Content-Length: 206 · Connection: close | `{"firstname":"<FN>","lastname":"58-x-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **400** | text/plain; charset=utf-8 | `Bad Request` |
| 11 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 12 | `PATCH /booking/X` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: application/json · Authorization: Basic *** · Content-Length: 25 · Connection: close | `{"lastname":"58-x-patch"}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 13 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 14 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"58-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 15 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 16 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **16**, lần 2 **16** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
