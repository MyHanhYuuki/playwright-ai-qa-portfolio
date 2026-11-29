# BUG-60: tái hiện độc lập (2026-11-28)

**GET / POST / PUT / PATCH /booking: không gửi Accept trả 418 / 500 thay vì 200 JSON, mà POST / PUT / PATCH vẫn ghi dữ liệu**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-60`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:49:02Z, lần 2 2026-11-28T12:49:15Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-60r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | GET /booking/H **không** gửi `Accept` | 200 JSON booking H, như `Accept: */*` (Q13; RFC 9110 mục 12.5.1) | 418 `text/plain; charset=utf-8` `I'm a Teapot` | ❌ lỗi | giống |
| 2 | GET /booking/H `Accept: */*` (đối chứng) | 200 JSON booking H (Q13) | 200 `application/json; charset=utf-8` `{"firstname":"<FN>","lastna…` | ✅ đúng (đối chứng) | giống |
| 3 | POST /booking **không** gửi `Accept` (lastname `60-post`), gửi 2 lần như client thử lại | 200 JSON có `bookingid` mỗi lần; báo lỗi thì không tạo (Q13) | lần 1: 418 `text/plain; charset=utf-8` `I'm a Teapot`; lần 2: 418; tìm theo tên: 2 booking | ❌ lỗi | giống |
| 4 | PUT /booking/H **không** gửi `Accept` (lastname mới `60-h-put`) | 200 JSON booking đã sửa; báo lỗi thì không sửa (Q13) | 418 `text/plain; charset=utf-8` `I'm a Teapot`; GET lastname `60-h-put` | ❌ lỗi | giống |
| 5 | PATCH /booking/H **không** gửi `Accept` (lastname mới `60-h-patch`) | 200 JSON booking đã sửa; báo lỗi thì không sửa (Q13) | 500 `text/plain; charset=utf-8` `Internal Server Error`; GET lastname `60-h-patch` | ❌ lỗi | giống |
| 6 | DELETE /booking/H **không** gửi `Accept` (đối chứng) | mã trả về khớp việc đã làm: 201 và đã xóa (Q6, Q13) | 201 `text/plain; charset=utf-8` `Created`; GET sau đó 404 | ✅ đúng (đối chứng) | giống |

Kết luận (tính từ bảng trên): **4/4** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 2/2.

Request **không có `Accept`** của bug này (dòng "gửi thô") **viết tay trên socket TLS**: đi ra **đúng** các header trong bảng (APIRequestContext tự thêm `accept: */*`, bộ test dùng `node:https`). Bằng tay: `curl -H "Accept:"` để bỏ header `Accept: */*` curl tự thêm.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"60-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":H,"booking":{"firstname":"<FN>","lastname":"60-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 2 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 3 | `GET /booking/H` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Connection: close | (trống) | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 4 | `GET /booking/H` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Accept: */* · Connection: close | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 5 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Content-Type: application/json · Content-Length: 205 · Connection: close | `{"firstname":"<FN>","lastname":"60-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 6 | `POST /booking` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Content-Type: application/json · Content-Length: 205 · Connection: close | `{"firstname":"<FN>","lastname":"60-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 7 | `GET /booking?firstname=<FN>&lastname=60-post` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 2 phần tử, có ẩn-1, ẩn-2 |
| 8 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 9 | `PUT /booking/H` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Content-Type: application/json · Authorization: Basic *** · Content-Length: 206 · Connection: close | `{"firstname":"<FN>","lastname":"60-h-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **418** | text/plain; charset=utf-8 | `I'm a Teapot` |
| 10 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 11 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 12 | `PATCH /booking/H` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Content-Type: application/json · Authorization: Basic *** · Content-Length: 25 · Connection: close | `{"lastname":"60-h-patch"}` | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 13 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h-patch","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 14 | `GET /booking/H` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-h-patch","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 15 | `DELETE /booking/H` | **gửi thô (socket TLS), đủ mọi header**: Host: restful-booker.herokuapp.com · Authorization: Basic *** · Content-Length: 0 · Connection: close | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 16 | `GET /booking/H` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 17 | `GET /booking/H` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 18 | `GET /booking/ẩn-1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 19 | `DELETE /booking/ẩn-1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 20 | `GET /booking/ẩn-2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"60-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 21 | `DELETE /booking/ẩn-2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 22 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **22**, lần 2 **22** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 3, lần 2 3; đã xóa 6 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
