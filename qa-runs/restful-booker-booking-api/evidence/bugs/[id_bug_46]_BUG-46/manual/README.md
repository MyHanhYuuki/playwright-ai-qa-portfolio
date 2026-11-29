# BUG-46: tái hiện độc lập (2026-11-28)

**GET /booking?checkout=: bộ lọc checkout bị đảo chiều (trả booking có checkout ≤ ngày lọc thay vì ≥)**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-46`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:23:03Z, lần 2 2026-11-28T12:23:06Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-46r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | GET /booking?checkout=2048-07-14 (F có checkout 2048-07-15) | có F (AC-3: checkout ≥ ngày lọc) | không có F; mảng 778 phần tử | ❌ lỗi | giống |
| 2 | GET /booking?checkout=2048-07-15 (F có checkout 2048-07-15) | có F (AC-3: checkout ≥ ngày lọc) | có F; mảng 782 phần tử | ✅ đúng (đối chứng) | giống |
| 3 | GET /booking?checkout=2048-07-16 (F có checkout 2048-07-15) | không có F (AC-3: checkout ≥ ngày lọc) | có F; mảng 784 phần tử | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **2/2** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `POST /booking` | Content-Type: application/json · Accept: application/json | `{"firstname":"<FN>","lastname":"46-f","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2048-07-10","checkout":"2048-07-15"},"additionalneeds":"Breakfast"}` | **200** | application/json; charset=utf-8 | `{"bookingid":F,"booking":{"firstname":"<FN>","lastname":"46-f","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2048-07-10","checkout":"2048-07-15"},"addit… (tổng 195 ký tự)` |
| 2 | `GET /booking/F` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"46-f","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2048-07-10","checkout":"2048-07-15"},"additionalneeds":"Breakfast"}` |
| 3 | `GET /booking?checkout=2048-07-14` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 778 phần tử, không có booking của lần chạy |
| 4 | `GET /booking?checkout=2048-07-15` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 782 phần tử, có F |
| 5 | `GET /booking?checkout=2048-07-16` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 784 phần tử, có F |
| 6 | `GET /booking/F` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | `{"firstname":"<FN>","lastname":"46-f","totalprice":150,"depositpaid":false,"bookingdates":{"checkin":"2048-07-10","checkout":"2048-07-15"},"additionalneeds":"Breakfast"}` |
| 7 | `DELETE /booking/F` | Authorization: Basic *** | (trống) | **201** | text/plain; charset=utf-8 | `Created` |
| 8 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **8**, lần 2 **8** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 1, lần 2 1; đã xóa 2 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
