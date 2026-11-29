# BUG-56: tái hiện độc lập (2026-11-28)

**POST / PUT /booking: checkout trước hoặc bằng checkin vẫn được nhận (200)**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-56`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:48:01Z, lần 2 2026-11-28T12:48:09Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-56r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST checkin `2031-01-12`, checkout `2031-01-10` (checkout trước checkin) | 400, không tạo booking (Q3 b) | 200, booking được tạo, lưu `{"checkin":"2031-01-12","checkout":"2031-01-10"}` | ❌ lỗi | giống |
| 2 | POST checkin `2031-01-10`, checkout `2031-01-10` (checkout bằng checkin) | 400, không tạo booking (Q3 b) | 200, booking được tạo, lưu `{"checkin":"2031-01-10","checkout":"2031-01-10"}` | ❌ lỗi | giống |
| 3 | POST checkin `2031-01-10`, checkout `2031-01-12` (đối chứng: 2 đêm) | 200, tạo booking (Q3 b) | 200, booking được tạo | ✅ đúng (đối chứng) | giống |
| 4 | PUT /booking/X checkin `2032-02-05`, checkout `2032-02-01` (trước; đủ trường) | 400, booking giữ nguyên (Q3 b) | 200; GET lastname `56-x-put-truoc`, ngày `{"checkin":"2032-02-05","checkout":"2032-02-01"}` | ❌ lỗi | giống |
| 5 | PUT /booking/X checkin = checkout `2032-02-01` (bằng; đủ trường) | 400, booking giữ nguyên (Q3 b) | 200; GET lastname `56-x-put-bang`, ngày `{"checkin":"2032-02-01","checkout":"2032-02-01"}` | ❌ lỗi | giống |
| 6 | PATCH /booking/X `{"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"}}` (trước) (cùng thao tác ở `PATCH`) | 400, booking giữ nguyên (Q3 b) | 200; GET lastname `56-x-put-bang`, ngày `{"checkin":"2031-01-20","checkout":"2031-01-15"}` | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **5/5** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"56-truoc","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-12","checkout":"2031-01-10"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":P1,"booking":{"firstname":"<FN>","lastname":"56-truoc","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-12","checkout":"2031-01-10"},"… (tổng 200 ký tự)` |
| 2 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"56-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-10"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":P2,"booking":{"firstname":"<FN>","lastname":"56-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-10"},"a… (tổng 199 ký tự)` |
| 3 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"56-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"56-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"addit… (tổng 195 ký tự)` |
| 4 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 5 | `PUT /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"56-x-put-truoc","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2032-02-05","checkout":"2032-02-01"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-truoc","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2032-02-05","checkout":"2032-02-01"},"additionalneeds":"Br… (tổng 179 ký tự)` |
| 6 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-truoc","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2032-02-05","checkout":"2032-02-01"},"additionalneeds":"Br… (tổng 179 ký tự)` |
| 7 | `PUT /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"56-x-put-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2032-02-01","checkout":"2032-02-01"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2032-02-01","checkout":"2032-02-01"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 8 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2032-02-01","checkout":"2032-02-01"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 9 | `PATCH /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"}}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 10 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 11 | `GET /booking/P1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-truoc","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-12","checkout":"2031-01-10"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 12 | `DELETE /booking/P1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 13 | `GET /booking/P2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-10"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 14 | `DELETE /booking/P2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 15 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"56-x-put-bang","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"},"additionalneeds":"Bre… (tổng 178 ký tự)` |
| 16 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 17 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **17**, lần 2 **17** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 3, lần 2 3; đã xóa 6 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
