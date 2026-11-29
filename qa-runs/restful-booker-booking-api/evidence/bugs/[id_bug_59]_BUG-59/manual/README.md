# BUG-59: tái hiện độc lập (2026-11-29)

**POST /booking: server cắt khoảng trắng đầu cuối của firstname / lastname khi lưu**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-59`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-29T04:07:38Z, lần 2 2026-11-29T04:07:44Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-59r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST `"lastname": "  59-Pad  "` (2 khoảng trắng mỗi đầu, 10 ký tự) | 200; lưu nguyên văn `"  59-Pad  "` ở body trả về và GET (AC-1, Q1 e) | 200; body trả về `"59-Pad"`, GET `"59-Pad"` (6 ký tự) | ❌ lỗi | giống |
| 2 | Cùng request: `"additionalneeds": "  Pad  "` (đối chứng) | lưu nguyên văn `"  Pad  "` (AC-1) | GET `"  Pad  "` | ✅ đúng (đối chứng) | giống |
| 3 | POST `"firstname": "  <FN>  "` (2 khoảng trắng mỗi đầu) | 200; lưu nguyên văn `"  <FN>  "` (AC-1, Q1 e) | 200; GET `"<FN>"` | ❌ lỗi | giống |
| 4 | PUT /booking/X `"lastname": "  59-put  "` (cùng thao tác ở `PUT`) | 200; lưu nguyên văn `"  59-put  "` (AC-4 / AC-5, Q1 e) | 200; GET `"59-put"` | ❌ lỗi | giống |
| 5 | PATCH /booking/X `"lastname": "  59-patch  "` (đối chứng: `PATCH` không cắt) | 200; lưu nguyên văn `"  59-patch  "` (AC-4 / AC-5, Q1 e) | 200; GET `"  59-patch  "` | ✅ đúng (đối chứng) | giống |

Kết luận (tính từ bảng trên): **3/3** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 2/2.

Giá trị có khoảng trắng đầu cuối ghi trong dấu nháy kép `"…"` để thấy rõ khoảng trắng.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"  59-Pad  ","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"  Pad  "}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"59-Pad","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"add… (tổng 195 ký tự)` |
| 2 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"59-Pad","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"  Pad  "}` |
| 3 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"  <FN>  ","lastname":"<FN>-59-fn","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":F,"booking":{"firstname":"<FN>","lastname":"<FN>-59-fn","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},… (tổng 201 ký tự)` |
| 4 | `GET /booking/F` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"<FN>-59-fn","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 5 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"59-Pad","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"  Pad  "}` |
| 6 | `PUT /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"  59-put  ","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"59-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 7 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"59-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 8 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"59-put","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"… (tổng 171 ký tự)` |
| 9 | `PATCH /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"lastname":"  59-patch  "}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"  59-patch  ","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Brea… (tổng 177 ký tự)` |
| 10 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"  59-patch  ","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Brea… (tổng 177 ký tự)` |
| 11 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"  59-patch  ","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Brea… (tổng 177 ký tự)` |
| 12 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 13 | `GET /booking/F` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"<FN>-59-fn","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 14 | `DELETE /booking/F` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 15 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 16 | `GET /booking?lastname=<FN>-59-fn` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **16**, lần 2 **16** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 2, lần 2 2; đã xóa 4 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
