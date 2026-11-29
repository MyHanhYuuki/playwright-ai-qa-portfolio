# BUG-45: tái hiện độc lập (2026-11-28)

**PATCH /booking/:id: gửi một trường con của bookingdates làm hỏng trường con còn lại**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-45`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:16:45Z, lần 2 2026-11-28T12:16:49Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-45r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | PATCH /booking/E `{"bookingdates":{"checkin":"2031-01-11"}}` | 200; checkin `2031-01-11`, checkout giữ `2031-01-12` (AC-5) | 200, body trả về `{"checkin":"2031-01-11","checkout":"0NaN-aN-aN"}`, GET `{"checkin":"2031-01-11","checkout":"0NaN-aN-aN"}` | ❌ lỗi | giống |
| 2 | PATCH /booking/E `{"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"}}` (đủ 2 trường con, đặt lại) | 200; đúng 2 ngày đã gửi (AC-5) | 200, body trả về `{"checkin":"2031-01-10","checkout":"2031-01-12"}`, GET `{"checkin":"2031-01-10","checkout":"2031-01-12"}` | ✅ đúng (đối chứng) | giống |
| 3 | PATCH /booking/E `{"bookingdates":{"checkout":"2031-01-20"}}` (chiều ngược lại) | 200; checkout `2031-01-20`, checkin giữ `2031-01-10` (AC-5) | 200, body trả về `{"checkin":"0NaN-aN-aN","checkout":"2031-01-20"}`, GET `{"checkin":"0NaN-aN-aN","checkout":"2031-01-20"}` | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **2/2** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":E,"booking":{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 2 | `GET /booking/E` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 3 | `GET /booking/E` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 4 | `PATCH /booking/E` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"bookingdates":{"checkin":"2031-01-11"}}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-11","checkout":"0NaN-aN-aN"},"additionalneeds":"Breakfast"}` |
| 5 | `GET /booking/E` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-11","checkout":"0NaN-aN-aN"},"additionalneeds":"Breakfast"}` |
| 6 | `PATCH /booking/E` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"}}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 7 | `GET /booking/E` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 8 | `PATCH /booking/E` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"bookingdates":{"checkout":"2031-01-20"}}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"0NaN-aN-aN","checkout":"2031-01-20"},"additionalneeds":"Breakfast"}` |
| 9 | `GET /booking/E` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"0NaN-aN-aN","checkout":"2031-01-20"},"additionalneeds":"Breakfast"}` |
| 10 | `GET /booking/E` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"45-e","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"0NaN-aN-aN","checkout":"2031-01-20"},"additionalneeds":"Breakfast"}` |
| 11 | `DELETE /booking/E` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 12 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **12**, lần 2 **12** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
