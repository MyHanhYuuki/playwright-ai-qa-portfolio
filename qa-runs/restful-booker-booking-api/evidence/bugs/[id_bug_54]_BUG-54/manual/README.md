# BUG-54: tái hiện độc lập (2026-11-28)

**GET / PUT / PATCH / DELETE /booking/:id: id sai định dạng được hiểu theo phần số đứng đầu**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-54`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:47:21Z, lần 2 2026-11-28T12:47:28Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-54r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | GET /booking/X (id đúng, đối chứng) | 200, booking X (AC-2) | 200, lastname `54-x` | ✅ đúng (đối chứng) | giống |
| 2 | GET /booking/X.9 | 404 `Not Found`, không trả booking X (HITL #1; knowledge-base SD-102) | 200, trả booking X (lastname `54-x`) | ❌ lỗi | giống |
| 3 | GET /booking/Xabc | 404 `Not Found`, không trả booking X (HITL #1; knowledge-base SD-102) | 200, trả booking X (lastname `54-x`) | ❌ lỗi | giống |
| 4 | GET /booking/00X | 404 `Not Found`, không trả booking X (HITL #1; knowledge-base SD-102) | 200, trả booking X (lastname `54-x`) | ❌ lỗi | giống |
| 5 | GET /booking/X.5 | 404 `Not Found`, không trả booking X (HITL #1; knowledge-base SD-102) | 200, trả booking X (lastname `54-x`) | ❌ lỗi | giống |
| 6 | PUT /booking/00X `{"firstname":"<FN>","lastname":"54-put-0…` | 404, booking X không đổi (HITL #1; knowledge-base SD-102) | 200; GET /booking/X 200, lastname `54-put-00x`, giá 275 | ❌ lỗi | giống |
| 7 | PATCH /booking/Xabc `{"totalprice":999}` | 404, booking X không đổi (HITL #1; knowledge-base SD-102) | 200; GET /booking/X 200, lastname `54-put-00x`, giá 999 | ❌ lỗi | giống |
| 8 | DELETE /booking/X.9 | 404, booking X không đổi (HITL #1; knowledge-base SD-102) | 201; GET /booking/X 404 | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **7/7** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

Chỉ thử dạng id có phần số đứng đầu **là id của chính lần chạy** (`X.9`, `Xabc`, `00X`, `X.5`); không thử dạng có thể trỏ sang id khác (`0x…`, `Xe2`), L17.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 2 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 3 | `GET /booking/X.9` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 4 | `GET /booking/Xabc` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 5 | `GET /booking/00X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 6 | `GET /booking/X.5` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 7 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 8 | `PUT /booking/00X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":275,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":275,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 9 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":275,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 10 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":275,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 11 | `PATCH /booking/Xabc` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"totalprice":999}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":999,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 12 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":999,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 13 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"54-put-00x","totalprice":999,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 14 | `DELETE /booking/X.9` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 15 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 16 | `GET /booking/X` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 17 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **17**, lần 2 **17** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
