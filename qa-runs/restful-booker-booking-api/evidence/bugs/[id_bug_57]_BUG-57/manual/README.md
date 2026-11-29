# BUG-57: tái hiện độc lập (2026-11-28)

**POST /booking: giá âm được nhận (200) và lưu**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-57`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:48:15Z, lần 2 2026-11-28T12:48:21Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-57r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST `"totalprice": -1` | 400, không tạo booking (Q2 c) | 200, booking được tạo, lưu `-1` | ❌ lỗi | giống |
| 2 | POST `"totalprice": -100` | 400, không tạo booking (Q2 c) | 200, booking được tạo, lưu `-100` | ❌ lỗi | giống |
| 3 | POST `"totalprice": 0` (đối chứng: 0 hợp lệ) | 200, lưu `0` (Q2 c) | 200, GET giá `0` | ✅ đúng (đối chứng) | giống |
| 4 | PUT /booking/X `"totalprice": -100` (đủ trường, lastname `57-x-put`) (cùng thao tác ở `PUT`) | 400, booking giữ nguyên (Q2 c) | 200; GET giá `-100`, lastname `57-x-put` | ❌ lỗi | giống |
| 5 | PATCH /booking/X `{"totalprice":-1}` (cùng thao tác ở `PATCH`) | 400, booking giữ nguyên (Q2 c) | 200; GET giá `-1`, lastname `57-x-put` | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **4/4** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"57-am1","totalprice":-1,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":P1,"booking":{"firstname":"<FN>","lastname":"57-am1","totalprice":-1,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"add… (tổng 197 ký tự)` |
| 2 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"57-am100","totalprice":-100,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":P2,"booking":{"firstname":"<FN>","lastname":"57-am100","totalprice":-100,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},… (tổng 201 ký tự)` |
| 3 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"57-x","totalprice":0,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X,"booking":{"firstname":"<FN>","lastname":"57-x","totalprice":0,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additio… (tổng 193 ký tự)` |
| 4 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x","totalprice":0,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 5 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x","totalprice":0,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 6 | `PUT /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"firstname":"<FN>","lastname":"57-x-put","totalprice":-100,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x-put","totalprice":-100,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfa… (tổng 174 ký tự)` |
| 7 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x-put","totalprice":-100,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfa… (tổng 174 ký tự)` |
| 8 | `PATCH /booking/X` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"totalprice":-1}` | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x-put","totalprice":-1,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 9 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x-put","totalprice":-1,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 10 | `GET /booking/P1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-am1","totalprice":-1,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` |
| 11 | `DELETE /booking/P1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 12 | `GET /booking/P2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-am100","totalprice":-100,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfa… (tổng 174 ký tự)` |
| 13 | `DELETE /booking/P2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 14 | `GET /booking/X` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"57-x-put","totalprice":-1,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 15 | `DELETE /booking/X` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 16 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **16**, lần 2 **16** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 3, lần 2 3; đã xóa 6 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
