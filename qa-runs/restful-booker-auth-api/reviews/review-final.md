# Review: toàn bộ pipeline (review cuối Bài 10), restful-booker-auth-api

Biên bản review cuối Bài 10 cho RB-101: nhất quán đầu cuối AC → TC → lần chạy → defects → RTM.

- **Ngày**: 2026-11-29 · **Reviewer**: qa-reviewer
- **Phạm vi**: phần riêng RB-101 (`rtm.md`, `rtm-report.html`, HITL "tần suất 1/1"); phần chung ở file review cuối RB-102
- **Kết luận**: **Đạt** · phần riêng RB-101: 0 Critical · 0 Major · 0 Minor · 0 điểm nghi ngờ
- **Nguồn**: tài liệu RB-101, run JSON, `check:docs` 0 ERROR · không gửi request

## Tóm tắt
Kết luận: ✅ **Đạt** (phần riêng RB-101: 0 🔴, 0 🟠, 0 🟡, 0 ❓). Phần chung của Bài 10 (docs, README, bài 10, số tổng, RTM mẫu chữ) có 1 🟠 + 9 🟡, ghi ở [`../../restful-booker-booking-api/reviews/review-final.md`](../../restful-booker-booking-api/reviews/review-final.md), trong đó 🟠 A1 (`docs/ai-log.md` #19, chính là bài học CRLF của RB-101) phải sửa trước PR.

## Phạm vi và cách kiểm
- **Phạm vi riêng RB-101**: `rtm.md`, `rtm-report.html` (mới), quyết định HITL "tần suất 1/1", phần sửa ở `known-issues.md` / `triage.md`, nhất quán AC → TC → test → lần chạy → bug → defects → RTM. Cách kiểm: như file chung (không gửi request nào; bộ đếm đăng nhập sai ngày 20261129 không đổi).

## Đã kiểm chứng, đạt
| Mục | Bằng chứng (tự lấy) |
|---|---|
| `check:docs` | 0 ERROR, 0 WARN; 4/4 bug đọc được trạng thái (lỗi CRLF của review-defects D1 không còn) |
| TC ↔ lần chạy | CSV 30 TC (11 high · 10 medium · 9 low, đều `automatable`, `approved`) = 30 test trong `run-20261128-051405`; 17 `passed/expected` + 13 `failed/expected`; câu đầu `notes` có BUG đúng 13 TC có `expected_status: failed` (30/30 khớp) |
| RTM | Dùng run mới nhất (`run-20261128-051405`, không phải run cũ 27/11); 30 TC: 17 Passed · 13 Failed; AC 5/5 có TC, 1/5 đạt (AC-3); 31 viewpoint trong phạm vi đều có TC, 7 ngoài phạm vi có lý do; bug đang mở BUG-37 → BUG-40; `rtm-report.html` cùng số (Passed 17/30, AC đạt 1/5) |
| Bug gắn AC | AC-1, AC-4: BUG-40 (TC-030); AC-2: BUG-37, BUG-39; AC-5: BUG-38, BUG-39. Khớp `defects.md` sau C3 của review-defects (BUG-39: AC-1, AC-2, AC-5) |
| Lần chạy | 141 request + 1 teardown, 30 lần đăng nhập sai (bằng ngân sách TD-27), sổ 8 booking, dọn sót 0, 71,4 giây; `triage.md` 0 env / 0 `env-reset` |
| Tái hiện độc lập | 4 README `manual/`: 2 + 5 + 5 + 8 = **20** request, 1 + 3 + 3 + 1 = **8** lần đăng nhập sai, đúng `defects.md` dòng 5, bài 10 §5, `tong-quan-du-an.md` §12 |
| HITL: tần suất 1/1 | `defects.md` dòng "Tần suất": "Đã chốt (người dùng, 2026-11-29, theo đề xuất)", bằng chứng lặp là 2 lần chạy tự động + lúc phân tích 2/2. Hợp lý: ngân sách TD-27 là ràng buộc thật, request không tính ngân sách (BUG-40) vẫn lặp 2/2 |
| Biến thể BUG-40 `GET http://…/booking` | Có ở `known-issues.md` RB-101 (cột Endpoint "(+ `GET /booking` 🆕)") và RB-102 (phần đầu, `defects.md` dòng 7, mục "Không đưa vào bug report"): không cấp số mới, đúng quy tắc "cùng chỗ sửa" |
| Số trong docs | Bài 10 §7, `tong-quan-du-an.md` §12, README: 30 TC, 4 bug (2 Medium + 2 Low), 17 / 13, 1/5 AC, 141 + 1 request, 30 đăng nhập sai, 10 lượt review (5 file): khớp nguồn |
| Riêng tư | `defects.md`, 4 README `manual/`, `tests/repro/restful-booker-auth-api.repro.ts`, RTM: không có mật khẩu, token, đường dẫn máy |

## A–E. Phát hiện
Không có phát hiện riêng cho RB-101. Các mục chung có liên quan tới RB-101, xem file chung:
- 🟠 **A1**: `docs/ai-log.md` #19 (bài học CRLF của `defects.md` RB-101) bị cắt dòng do `\n`, `\r` bị ghi thành ký tự xuống dòng thật.
- 🟡 **D1**: ví dụ TC-004 ở bài 10 §3 bỏ tag `@bad-login` và đánh số "mẫu 5 bước" khác TD-29.
- 🟡 **D4**: mẫu chữ RTM ("web chưa làm đúng expected", "Cả 3") chưa hợp với feature API; RB-101 dùng "Cả 2".
- 🟡 **C3**: số lượt review RB-101 sẽ thành 11 (6 file) sau file này.

Lưu ý vận hành (không phải phát hiện, đã có trong `defects.md` dòng 5): bộ đếm đăng nhập sai ngày UTC 20261129 đã dùng 8/30, nên **không** chạy `test:run` RB-101 (nhóm `@bad-login` cần đủ 30) trong ngày này; CI của PR chỉ chạy API `@smoke`, không chạm nhóm này.

## Kết luận
RB-101 sẵn sàng lên PR. Điều kiện chung của Bài 10: sửa 🟠 A1 trong file chung.

## Xử lý sau review
Không có việc riêng cho RB-101; theo dõi ở bảng "Xử lý sau review" của file chung.
