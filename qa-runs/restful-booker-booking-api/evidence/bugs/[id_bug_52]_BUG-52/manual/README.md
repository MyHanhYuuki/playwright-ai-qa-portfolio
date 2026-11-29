# BUG-52: tái hiện độc lập (2026-11-28)

**PUT / PATCH / DELETE /booking/:id với id đã xóa trả 405 Method Not Allowed thay vì 404**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-52`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:47:00Z, lần 2 2026-11-28T12:47:05Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-52r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | DELETE /booking/X lần 1, rồi GET /booking/X (đối chứng) | DELETE 201, GET 404 `Not Found` (Q6, AC-2) | DELETE 201, GET 404 | ✅ đúng (đối chứng) | giống |
| 2 | DELETE /booking/X (X đã xóa, GET X vừa trả 404) lần 2 | 404 `Not Found` (Q5) | 405 `text/plain; charset=utf-8` `Method Not Allowed` | ❌ lỗi | giống |
| 3 | PUT /booking/X (X đã xóa, GET X vừa trả 404) (body đủ trường, lastname `52-x-put`) | 404 `Not Found` (Q5) | 405 `text/plain; charset=utf-8` `Method Not Allowed` | ❌ lỗi | giống |
| 4 | PATCH /booking/X (X đã xóa, GET X vừa trả 404) `{"totalprice":1}` | 404 `Not Found` (Q5) | 405 `text/plain; charset=utf-8` `Method Not Allowed` | ❌ lỗi | giống |
| 5 | GET /booking/X và tìm theo firstname `<FN>` sau 3 request | GET 404; không có booking nào (X không sống lại, `PUT` không tạo mới) | GET 404; tìm thấy 0 booking | ✅ đúng (đối chứng) | giống |

Kết luận (tính từ bảng trên): **3/3** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 2/2.

Chỉ dùng id **của chính lần chạy** vừa xóa, `GET` trả 404 ngay trước mỗi request ghi. Id không bao giờ tồn tại (`999999999`, `0`, `-1`, `abc`) **không** gửi lại ở đây (L17: không ghi vào id không do mình tạo); biến thể đó có ở lần chạy chính thức TC-065.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"52-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"52-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 2 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"52-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 3 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"52-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 4 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 5 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 6 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 7 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **405** | text/plain; charset=utf-8 | `Method Not Allowed` |
| 8 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 9 | `PUT /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"52-x-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **405** | text/plain; charset=utf-8 | `Method Not Allowed` |
| 10 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 11 | `PATCH /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"totalprice":1}` | **405** | text/plain; charset=utf-8 | `Method Not Allowed` |
| 12 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 13 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 14 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 15 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **15**, lần 2 **15** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
