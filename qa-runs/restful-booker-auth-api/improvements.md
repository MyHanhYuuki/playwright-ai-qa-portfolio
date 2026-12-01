# Đề xuất cải tiến: RB-101 Xác thực và kiểm tra hệ thống (restful-booker-auth-api)

Đề xuất cải tiến cho RB-101: không phải bug theo AC hiện tại nhưng nên cải thiện; gửi PO xem xét đưa vào backlog.

- **Số đề xuất**: 9 (IMP-01 → IMP-08, IMP-10) · mức ưu tiên đề xuất: 2 Medium · 7 Low
- **Trạng thái**: HITL #1 (2026-11-26) chốt là cải tiến, không phải bug
- **Liên quan**: [`q-and-a.md`](q-and-a.md) · [`spec-review.md`](spec-review.md) · [`known-issues.md`](known-issues.md)

## Danh sách đề xuất
Cột **Endpoint** thay cho cột "Màn hình" của feature giao diện. O-xx = quan sát trong [`spec-review.md`](spec-review.md), Qn = [`q-and-a.md`](q-and-a.md).

| ID | Endpoint | Đề xuất | Bằng chứng | Mức ưu tiên đề xuất | Nguồn |
|---|---|---|---|---|---|
| IMP-01 | Cả 2 | Phương thức không hỗ trợ trả **405 Method Not Allowed** kèm header `Allow`, thay vì `404 Not Found` (đường dẫn có tồn tại). Bản thân `OPTIONS` đã trả đúng `Allow: POST` / `Allow: GET, HEAD` | `GET`/`PUT`/`PATCH`/`DELETE`/`HEAD /auth` và `POST`/`PUT`/`PATCH`/`DELETE /ping` đều `404` `Not Found` (O-03, O-16) | Low | Q8 |
| IMP-02 | Cả 2 | Header bảo mật **còn lại** (mức thấp): bỏ `X-Powered-By: Express` (lộ công nghệ); thêm `Cache-Control: no-store` cho phản hồi chứa token (POST qua HTTPS mặc định không được cache dùng chung, nên rủi ro thấp); thêm `X-Content-Type-Options: nosniff` cho mọi phản hồi (hiện chỉ `OPTIONS` có). HTTPS / HSTS tách sang BUG-40 (HITL #1, Q11) | O-17 | Low | Q9 (TVP-037 kiểm `Cache-Control`; còn lại TVP-020 `out`) |
| IMP-03 | POST /auth | Token **dài và ngẫu nhiên hơn**: hiện 15 ký tự hex (~60 bit; dò qua mạng không khả thi nên mức thấp). Đề xuất ≥ 128 bit (32 ký tự hex) hoặc token chuẩn có hạn dùng (vd JWT có `exp`). Test không assert độ dài (review B5) | O-04 | Low | Review |
| IMP-04 | POST /auth | **Thời hạn token rõ ràng**: trả kèm `expires_in` (hoặc thời điểm hết hạn) và có cách **thu hồi** token (đăng xuất). Hiện token chỉ mất khi API tự reset dữ liệu (phút x1 UTC), client không biết trước nên bị từ chối bất ngờ | O-05, O-21 | Medium | Q6 |
| IMP-05 | POST /auth | **Giới hạn số lần thử sai** (vd 5 lần / phút / IP → `429 Too Many Requests` kèm `Retry-After`), ghi vào tài liệu. HITL #1: **không có yêu cầu** nên không phải bug; rủi ro bảo mật, không kiểm tự động (TVP-019 `out`) | 13 lần sai tài khoản + 7 lần thiếu trường trong ~10 giây, không bị chặn, ngay sau đó đăng nhập đúng vẫn được (O-11) | Medium (rủi ro bảo mật) | Q5 (HITL #1) |
| IMP-06 | Cả 2 | **Tài liệu API** cần sửa / bổ sung: (1) mục `GET /ping` có tiêu đề `Success 200` mâu thuẫn với dòng `Default HTTP 201 response` và ví dụ `HTTP/1.1 201 Created` của chính mục đó: hợp đồng là `201`, sửa tiêu đề (cùng lỗi trình bày với `DELETE /booking/:id`, RB-102); (2) mã và body khi sai tài khoản / thiếu trường / body hỏng; (3) định dạng body `/auth` nhận được (hiện nhận cả URL-encoded nhưng không ghi; không nhận XML dù `/booking` nhận); (4) giới hạn kích thước body; (5) thời hạn token và lịch reset ~10 phút | O-01, O-08, O-12 → O-15, O-21; review A2 | Low | Q1, Q2, Q3, Q4, Q6 (thay BUG-A3 cũ) |
| IMP-07 | GET /ping | Health check về lâu dài trả **`200 OK`** kèm body JSON có cấu trúc (vd `{"status":"ok"}`), dễ dùng cho công cụ giám sát. `201 Created` là hợp đồng hiện tại nhưng sai ngữ nghĩa (không tạo tài nguyên). Đổi mã là thay đổi hợp đồng, cần báo trước cho client | O-01 | Low | Q1 |
| IMP-08 | POST /auth | Từ chối body JSON có **khóa trùng** (`{"username":"x","username":"<tên đúng>",…}` hiện cấp token vì lấy giá trị sau cùng) để tránh lệch cách hiểu giữa các lớp (proxy, WAF, ứng dụng) | O-07 | Low | Review |
| IMP-10 | POST /auth | **Tài liệu hóa định dạng body lỗi** của `POST /auth`: một cấu trúc JSON cố định cho mọi lỗi (`400`, `401`, `413`, `415`; vd `{"reason":"<mô tả>"}` như `Bad credentials` hiện hành), ghi rõ nội dung từng mã, và cam kết **không lộ stack trace / đường dẫn file** trong body. HITL #1 Q3 / Q4 chỉ chốt "phản hồi lỗi là JSON", nguyên văn chưa chốt: test chỉ kiểm `Content-Type` JSON, body đọc được thành object, không có `token`, không có stack trace (TC-012 → TC-014), nội dung ghi annotation | Hiện `400` `Bad Request`, `413` `Payload Too Large` là `text/plain` (O-14, O-15; BUG-38); không có tài liệu body lỗi (IMP-06 mục 2) | Low | review-test-impl (đề xuất HITL #2 mục 4) |

> **IMP-09 (bắt buộc HTTPS) đã chuyển thành BUG-40** theo HITL #1 (Q11: API bắt buộc HTTPS). Số cải tiến còn IMP-01 → IMP-08 và IMP-10 (thêm sau `reviews/review-test-impl.md`; số IMP-09 không dùng lại để tránh nhầm với BUG-40).

## Ghi chú
- HITL #1 (2026-11-26) đã chốt các mục trên **không phải bug** (cột "Nguồn"); riêng IMP-05 là cải tiến **Medium (rủi ro bảo mật)** vì không có yêu cầu giới hạn thử sai (Q5, đính chính của qa-reviewer).

## Lịch sử thay đổi
- Sau `reviews/review-test-design.md`: IMP-02 tách phần HTTPS ra IMP-09 (E1), IMP-06 nhận phần "mã của `/ping`" từ BUG-A3 cũ (A2).
