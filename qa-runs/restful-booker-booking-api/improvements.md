# Đề xuất cải tiến: RB-102 Quản lý đặt phòng (restful-booker-booking-api)

Đề xuất cải tiến cho RB-102: không phải bug theo AC hiện tại nhưng nên cải thiện; gửi PO xem xét đưa vào backlog.

- **Số đề xuất**: 13 (IMP-01 → IMP-13) · mức ưu tiên đề xuất: 2 Medium · 11 Low
- **Trạng thái**: HITL #1 (2026-11-26) chốt là cải tiến, không phải bug
- **Liên quan**: [`q-and-a.md`](q-and-a.md) · [`spec-review.md`](spec-review.md) · [`known-issues.md`](known-issues.md)

## Danh sách đề xuất
| ID | Endpoint | Đề xuất | Bằng chứng | Mức ưu tiên đề xuất | Nguồn |
|---|---|---|---|---|---|
| IMP-01 | Cả 6 | Trả **lỗi có cấu trúc JSON** (vd `{"error":"VALIDATION_ERROR","field":"totalprice","message":"…"}`) thay vì một cụm từ text/plain, để client biết trường nào sai | Mọi lỗi là `Not Found`, `Forbidden`, `Bad Request`, `Method Not Allowed`, `Internal Server Error` dạng text/plain (O-35) | Medium | Review |
| IMP-02 | `PUT /booking/:id` + `PATCH /booking/:id` + `DELETE /booking/:id` | Thiếu / sai thông tin xác thực trả **401** kèm `WWW-Authenticate: Basic`; dành **403** cho "đã xác thực nhưng không có quyền" (RFC 7235) | Mọi kiểu sai đều 403, không có `WWW-Authenticate` (O-27, O-43) | Low | Q4 (HITL #1: 403 đúng; quyết định chung với RB-101) |
| IMP-03 | `DELETE /booking/:id` | Xóa thành công trả **204 No Content** (hoặc 200), không dùng `201 Created` | 201, body `Created` (O-26). 201 là hợp đồng tài liệu theo quy tắc chung RB-101 / RB-102 (không phải bug); đây chỉ là đề xuất đổi về lâu dài | Low | Quy tắc chung 201 (Q6 tham chiếu) |
| IMP-04 | `GET /booking` | **Phân trang / giới hạn** (`page`, `limit`, tổng số) cho danh sách | Không lọc trả 1.179 → 2.283 id một lần, tăng theo thời gian (O-03) | Medium | Review |
| IMP-05 | `GET /booking` | Tùy chọn tìm tên **không phân biệt hoa thường** và **khớp một phần** (vd `firstname_like`), cắt khoảng trắng đầu cuối của giá trị lọc | Hiện chỉ khớp chính xác, phân biệt hoa thường (O-30) | Low | Q7 (HITL #1: hiện trạng đúng) |
| IMP-06 | `PUT /booking/:id` + `PATCH /booking/:id` | **Khóa lạc quan**: kiểm `If-Match` với `ETag`, lệch thì trả 412, tránh 2 client ghi đè mất dữ liệu của nhau | Đã có `ETag` nhưng `If-Match` sai vẫn 200 (O-29) | Low | knowledge-base (thao tác ghi theo dữ liệu hiện tại) |
| IMP-07 | `POST /booking` | Hỗ trợ header **`Idempotency-Key`**: gửi lại cùng khóa trả booking cũ thay vì tạo mới (an toàn khi client thử lại do mất kết nối hoặc gặp BUG-49) | 2 lần `POST` cùng body tạo 2 booking (O-28) | Low | Q10 (HITL #1: 2 booking đúng) |
| IMP-08 | `PUT /booking/:id` + `PATCH /booking/:id` + `DELETE /booking/:id` | Nhận scheme `basic` **không phân biệt hoa thường** (RFC 7235); **từ chối** request có 2 thông tin xác thực mâu thuẫn (Cookie đúng + `Basic` sai) | `basic …` (đúng mật khẩu) → 403; Cookie đúng + `Basic` sai → 200 (O-27 v16, v22) | Low | Review |
| IMP-09 | Cả 6 | Bỏ header **`X-Powered-By: Express`** (lộ công nghệ máy chủ, giúp kẻ tấn công dò lỗ hổng). **Cùng đề xuất với RB-101 IMP-02** (một mục cho PO, không tính hai lần) | O-01 | Low | RB-101 IMP-02 |
| IMP-10 | Cả 6 | **Sửa tài liệu**: ví dụ PartialUpdateBooking dùng `curl -X PUT` (phải là `PATCH`); DeleteBooking (và Ping) có tiêu đề "Success 200" nhưng mô tả "Default HTTP 201 response" và ví dụ 201: sửa tiêu đề thành 201 (201 là hợp đồng theo quy tắc chung RB-101 / RB-102); CreateToken nói token dùng cho "PUT and DELETE" (thiếu `PATCH`); ghi rõ trường bắt buộc, kiểu, mã lỗi; mục `Authorization` in sẵn chuỗi `Basic` đã mã hóa của tài khoản mặc định ngay trong tài liệu (lộ thông tin đăng nhập, dù là tài khoản demo); ghi rõ dữ liệu bị đặt lại định kỳ | `apidoc.txt`; O-04, O-26 | Low | Review |
| IMP-11 | `POST /booking` + `PUT /booking/:id` + `PATCH /booking/:id` | Nhận cả `Content-Type: application/xml` cho body XML (loại MIME chuẩn của XML), hoặc trả 415 với danh sách loại hỗ trợ | `application/xml` → 500, chỉ `text/xml` được (O-17; 500 là BUG-58) | Low | Q9 (d) (HITL #1) |
| IMP-12 | `GET /booking` | Hỗ trợ `Accept: application/xml` cho danh sách, nhất quán với các endpoint khác | Vẫn trả JSON (O-18) | Low | Q9 (c) (HITL #1) |
| IMP-13 | Đường dẫn `/booking` và `/booking/:id` | Phương thức không hỗ trợ trên đường dẫn có thật (`DELETE /booking`, `PUT /booking`, `PATCH /booking`, `POST /booking/<id>`) trả **405** kèm header `Allow`, còn id không tồn tại trả **404** (hiện đang ngược: phương thức không hỗ trợ → 404, id không tồn tại → 405, BUG-52) | O-42, O-25 | Low | Review B2 (c); Q5 (HITL #1: id không tồn tại → 404) |

## Ghi chú
- HITL #1 (2026-11-26, "theo đề xuất hết") đã chốt các câu ở cột "Nguồn": mọi mục trên là **cải tiến, không phải bug** (403 đúng theo Q4, lọc tên hiện tại đúng theo Q7, `POST` 2 lần đúng theo Q10, `GET /booking` chỉ JSON đúng theo Q9 c).

## Lịch sử thay đổi
- Sửa sau `reviews/review-test-design.md`: IMP-03, IMP-10 theo quy tắc chung 201 của RB-101 / RB-102; IMP-09 ghi là cùng đề xuất với RB-101 IMP-02; IMP-11 tham chiếu BUG-58; thêm IMP-13.
