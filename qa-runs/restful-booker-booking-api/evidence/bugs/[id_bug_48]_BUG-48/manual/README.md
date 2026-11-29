# BUG-48: tái hiện độc lập (2026-11-28)

**GET /booking: tham số lọc không hợp lệ không bị từ chối (500, hoặc bộ lọc bị bỏ và trả toàn bộ danh sách)**

Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../../../../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-48`), **không** dùng client / spec của bộ test (`tests/api/`, `tests/specs/`): request thô qua một `APIRequestContext` **mới** cho mỗi lần chạy, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`, dữ liệu riêng. Máy chủ: https://restful-booker.herokuapp.com. Chạy 2 lần: **2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác). Lần 1 bắt đầu 2026-11-28T12:23:10Z, lần 2 2026-11-28T12:23:15Z (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.

Ký hiệu: `<FN>` = firstname của lần chạy (`QA-RB102-REPRO-<mã>-48r<lần>`); `X`, `Y`… = id booking do script tạo; `Basic ***` = `Authorization: Basic` của tài khoản quản trị (biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong `defects.md`.

## Kết quả (lần 2)

| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |
|---|---|---|---|---|---|
| 1 | GET /booking?firstname=<FN>-khong-ton-tai (đối chứng, tên không tồn tại) | 200 `[]` (Q7 a) | 200, mảng 0 phần tử | ✅ đúng (đối chứng) | giống |
| 2 | GET /booking?checkin=abc | 400, không 5xx (Q7 f) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 3 | GET /booking?checkin=2040-13-45 | 400, không 5xx (Q7 f) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 4 | GET /booking?checkout=abc | 400, không 5xx (Q7 f) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 5 | GET /booking?firstname=<FN>-a&firstname=<FN>-b | 400, không 5xx (Q7 f) | 500 `text/plain; charset=utf-8` `Internal Server Error` | ❌ lỗi | giống |
| 6 | GET /booking?checkin=08/03/2040 | 400, không 5xx (Q7 f) | 200 `application/json; charset=utf-8` mảng 0 phần tử | ❌ lỗi | giống |
| 7 | GET /booking?firstname[$ne]=x | 400, không trả toàn bộ danh sách (Q7 f) | 200, mảng 846 phần tử (GET /booking không lọc: 825) | ❌ lỗi | giống |
| 8 | GET /booking?firstname[$eq]=<FN>-khong-ton-tai | 400, không trả toàn bộ danh sách (Q7 f) | 200, mảng 846 phần tử (GET /booking không lọc: 825) | ❌ lỗi | giống |
| 9 | GET /booking?lastname[$gt]=zzzz | 400, không trả toàn bộ danh sách (Q7 f) | 200, mảng 849 phần tử (GET /booking không lọc: 825) | ❌ lỗi | giống |
| 10 | GET /booking?checkin[$gt]=2046-01-01 | 400, không trả toàn bộ danh sách (Q7 f) | 200, mảng 850 phần tử (GET /booking không lọc: 825) | ❌ lỗi | giống |

Kết luận (tính từ bảng trên): **9/9** biến thể lỗi cho kết quả khác mong đợi; đối chứng đúng 1/1.

## Request đã gửi (lần 2, theo thứ tự)

| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |
|---|---|---|---|---|---|---|
| 1 | `GET /booking` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 825 phần tử, không có booking của lần chạy |
| 2 | `GET /booking?firstname=<FN>-khong-ton-tai` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 3 | `GET /booking?checkin=abc` | Accept: application/json | (trống) | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 4 | `GET /booking?checkin=2040-13-45` | Accept: application/json | (trống) | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 5 | `GET /booking?checkout=abc` | Accept: application/json | (trống) | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 6 | `GET /booking?firstname=<FN>-a&firstname=<FN>-b` | Accept: application/json | (trống) | **500** | text/plain; charset=utf-8 | `Internal Server Error` |
| 7 | `GET /booking?checkin=08/03/2040` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |
| 8 | `GET /booking?firstname[$ne]=x` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 846 phần tử, không có booking của lần chạy |
| 9 | `GET /booking?firstname[$eq]=<FN>-khong-ton-tai` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 846 phần tử, không có booking của lần chạy |
| 10 | `GET /booking?lastname[$gt]=zzzz` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 849 phần tử, không có booking của lần chạy |
| 11 | `GET /booking?checkin[$gt]=2046-01-01` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 850 phần tử, không có booking của lần chạy |
| 12 | `GET /booking?firstname=<FN>` | Accept: application/json | (trống) | **200** | application/json; charset=utf-8 | mảng 0 phần tử, không có booking của lần chạy |

Số request: lần 1 **12**, lần 2 **12** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 0, lần 2 0; đã xóa 0 (mỗi lần xóa: `GET` kiểm chủ sở hữu ngay trước `DELETE`); còn sót **0**.
