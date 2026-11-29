# BUG-51: tái hiện độc lập (2026-11-29)

**PUT / PATCH /booking/:id: "bookingid" trong body chuyển booking sang id khác (405, X mất, id Y thành 2 bản ghi)**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-51`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-29T04:07:08Z, lần 2 2026-11-29T04:07:24Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-51r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | POST /booking body có `"bookingid": Y1` (đối chứng: cùng khóa ở `POST`) | 200, id mới khác Y1, Y1 không đổi (O-15) | 200, id mới khác Y1; GET Y1 lastname `51-put-y` | ✅ đúng (đối chứng) | giống |
| 2 | PUT /booking/X1 body có `"bookingid": Y1` (Y1 cũng của lần chạy), lastname mới `51-put-x-moi` | 200, bỏ qua `bookingid` như `POST` (O-15; AC-4 / AC-5) | 405 `text/plain; charset=utf-8` `Method Not Allowed` | ❌ lỗi | giống |
| 3 | GET /booking/X1 sau PUT | 200, X1 giữ id, lastname `51-put-x-moi` (AC-4 / AC-5) | 404 | ❌ lỗi | giống |
| 4 | Y1 sau PUT: GET /booking/Y1, tìm theo lastname mới `51-put-x-moi` và lastname cũ của Y1 `51-put-y` | Y1 không đổi (lastname `51-put-y`, giá 222); tìm `51-put-x-moi` → X1; tìm `51-put-y` → Y1 | GET Y1 200, lastname `51-put-x-moi`, giá 150; tìm `51-put-x-moi` → Y1; tìm `51-put-y` → Y1 | ❌ lỗi | giống |
| 5 | Dọn Y1: GET kiểm chủ sở hữu → DELETE, lặp tới khi GET Y1 trả 404 | 1 lần DELETE (Y là 1 booking) | 2 lần DELETE 201 mới hết (GET 404) | ❌ lỗi | giống |
| 6 | PATCH /booking/X2 body có `"bookingid": Y2` (Y2 cũng của lần chạy), lastname mới `51-patch-x-moi` | 200, bỏ qua `bookingid` như `POST` (O-15; AC-4 / AC-5) | 405 `text/plain; charset=utf-8` `Method Not Allowed` | ❌ lỗi | giống |
| 7 | GET /booking/X2 sau PATCH | 200, X2 giữ id, lastname `51-patch-x-moi` (AC-4 / AC-5) | 404 | ❌ lỗi | giống |
| 8 | Y2 sau PATCH: GET /booking/Y2, tìm theo lastname mới `51-patch-x-moi` và lastname cũ của Y2 `51-patch-y` | Y2 không đổi (lastname `51-patch-y`, giá 222); tìm `51-patch-x-moi` → X2; tìm `51-patch-y` → Y2 | GET Y2 200, lastname `51-patch-x-moi`, giá 150; tìm `51-patch-x-moi` → Y2; tìm `51-patch-y` → Y2 | ❌ lỗi | giống |
| 9 | Dọn Y2: GET kiểm chủ sở hữu → DELETE, lặp tới khi GET Y2 trả 404 | 1 lần DELETE (Y là 1 booking) | 2 lần DELETE 201 mới hết (GET 404) | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **8/8** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

Id trong body chỉ là id của **booking do chính lần chạy tạo** (X, Y); ngay trước mỗi request có `bookingid`: chờ qua cửa sổ đặt lại, rồi `GET` X và Y kiểm đúng `firstname` + `lastname` của lần chạy, sai thì không gửi (Q12, L17). Không bao giờ gửi id của người khác.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"51-put-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X1,"booking":{"firstname":"<FN>","lastname":"51-put-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"… (tổng 200 ký tự)` |
| 2 | `GET /booking/X1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 3 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` | **200** | application/json; charset=utf-8 | `{"bookingid":Y1,"booking":{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"… (tổng 196 ký tự)` |
| 4 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` |
| 5 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` |
| 6 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"bookingid":Y1,"firstname":"<FN>","lastname":"51-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":P,"booking":{"firstname":"<FN>","lastname":"51-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"ad… (tổng 198 ký tự)` |
| 7 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` |
| 8 | `GET /booking/X1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 9 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` |
| 10 | `GET /booking/X1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfas… (tổng 173 ký tự)` |
| 11 | `PUT /booking/X1` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"bookingid":Y1,"firstname":"<FN>","lastname":"51-put-x-moi","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **405** | text/plain; charset=utf-8 | `Method Not Allowed` |
| 12 | `GET /booking/X1` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 13 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-x-moi","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Brea… (tổng 177 ký tự)` |
| 14 | `GET /booking?firstname=<FN>&lastname=51-put-x-moi` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 1 phần tử, có Y1 |
| 15 | `GET /booking?firstname=<FN>&lastname=51-put-y` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 1 phần tử, có Y1 |
| 16 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-x-moi","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Brea… (tổng 177 ký tự)` |
| 17 | `DELETE /booking/Y1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 18 | `GET /booking/Y1` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-put-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` |
| 19 | `DELETE /booking/Y1` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 20 | `GET /booking/Y1` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 21 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"51-patch-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":X2,"booking":{"firstname":"<FN>","lastname":"51-patch-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"}… (tổng 202 ký tự)` |
| 22 | `GET /booking/X2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 23 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"51-patch-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"}` | **200** | application/json; charset=utf-8 | `{"bookingid":Y2,"booking":{"firstname":"<FN>","lastname":"51-patch-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"}… (tổng 198 ký tự)` |
| 24 | `GET /booking/Y2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"… (tổng 171 ký tự)` |
| 25 | `GET /booking/X2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 26 | `GET /booking/Y2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"… (tổng 171 ký tự)` |
| 27 | `GET /booking/X2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-x","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakf… (tổng 175 ký tự)` |
| 28 | `PATCH /booking/X2` | Content-Type: application/json · Accept: application/json · Authorization: Basic *** | `{"bookingid":Y2,"lastname":"51-patch-x-moi"}` | **405** | text/plain; charset=utf-8 | `Method Not Allowed` |
| 29 | `GET /booking/X2` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 30 | `GET /booking/Y2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-x-moi","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Br… (tổng 179 ký tự)` |
| 31 | `GET /booking?firstname=<FN>&lastname=51-patch-x-moi` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 1 phần tử, có Y2 |
| 32 | `GET /booking?firstname=<FN>&lastname=51-patch-y` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 1 phần tử, có Y2 |
| 33 | `GET /booking/Y2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-x-moi","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Br… (tổng 179 ký tự)` |
| 34 | `DELETE /booking/Y2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 35 | `GET /booking/Y2` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-patch-y","totalprice":222,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Lunch"… (tổng 171 ký tự)` |
| 36 | `DELETE /booking/Y2` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 37 | `GET /booking/Y2` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 38 | `GET /booking/X1` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 39 | `GET /booking/Y1` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 40 | `GET /booking/P` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"51-post","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"},"additionalneeds":"Breakfast… (tổng 172 ký tự)` |
| 41 | `DELETE /booking/P` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 42 | `GET /booking/X2` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 43 | `GET /booking/Y2` | Accept: application/json | (trống) | **404** | text/plain; charset=utf-8 | `Not Found` |
| 44 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **44**, lần 2 **44** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 5, lần 2 5; đã xóa 10 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
