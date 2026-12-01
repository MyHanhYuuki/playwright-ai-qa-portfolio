# Chuẩn phần mở đầu tài liệu

Quy ước trình bày file Markdown trong dự án: phần mở đầu (mục 1 – 6: một câu mô tả, rồi vài dòng thông tin chính) và thân bài (mục 7: xuống dòng, danh sách, lùi lề, tô đậm).

- **Áp dụng cho**: `qa-runs/<feature>/`, `docs/`, `docs/learning/`, `reviews/`
- **File sinh tự động**: `rtm.md` (`scripts/build-rtm.mjs`) và `evidence/README.md` (`scripts/run-evidence.mjs`) in theo chuẩn này
- **Mẫu đã áp dụng**: [`qa-runs/restful-booker-booking-api/`](../qa-runs/restful-booker-booking-api/known-issues.md)
- **Cập nhật**: 2026-12-01

## 1. Khung chung

```markdown
# <Tiêu đề giữ nguyên>

<Một câu: file này là gì, dùng để làm gì.>

- **<Nhãn 1>**: <giá trị ngắn>
- **<Nhãn 2>**: <giá trị ngắn>
- … (3 – 6 dòng)

## <Mục đầu tiên của nội dung>
```

Quy tắc:

1. **Một câu mô tả** (không dùng `>`), tối đa ~30 từ, nói file là gì và dùng vào việc gì.
2. **Khối số liệu chính**: 3 – 6 dòng `- **Nhãn**: giá trị`, mỗi dòng một ý, giá trị ngắn (số, mã, trạng thái, link). Ưu tiên nhãn trong bộ từ vựng ở mục 2.
3. **Tổng phần mở đầu ≤ ~80 từ** (đếm `wc -w`, không tính tiêu đề). Không có lịch sử, lý do, chi tiết phương pháp, ghi chú theo lần chạy.
4. **Không** dùng `>` blockquote, emoji, chữ in đậm cả câu trong phần mở đầu. `>` chỉ dùng trong thân tài liệu cho ghi chú dưới bảng.
5. **Không đổi tên heading có sẵn** (link `file.md#anchor` từ file khác, RTM trỏ tới `### BUG-xx: …`). Heading mới không được trùng tên heading có sẵn trong file.
6. **Không mất thông tin**: mọi thứ bỏ khỏi phần mở đầu được chuyển (viết gọn lại, giữ nguyên số liệu, mã, link) vào một mục `##` ở mục 3, hoặc vào mục có sẵn đúng chủ đề. Khi chuyển, sửa luôn câu dẫn chiếu kiểu "xem phần đầu `x.md`" ở file khác (trừ file review: biên bản giữ nguyên).
7. **Parser phải đọc như cũ**: không thêm dòng bắt đầu bằng `- **AC-n**:` ngoài mục AC, không thêm dòng bảng bắt đầu bằng `| BUG-xx` / `| [BUG-xx]`, không thêm heading `### BUG-xx:` ngoài bug report. Chạy `npm run check:docs -- <feature>` và `npm run rtm -- <feature>` (số liệu `rtm.md` không đổi).
8. Giọng văn: tài liệu nghiệp vụ, trung tính. Không nhắc tới đối tượng đọc hay mục đích trình bày dự án.

## 2. Bộ nhãn dùng chung

| Nhãn | Dùng cho |
|---|---|
| **Phạm vi** | feature / endpoint / màn hình / file được đề cập |
| **Trạng thái** | Open / đã chốt / đã duyệt ở HITL nào, ngày |
| **Kết quả** hoặc **Số liệu** | con số chính (số TC, Passed / Failed, số bug theo severity, số câu Open) |
| **Nguồn** | căn cứ: requirement, lần chạy, tài liệu API, ngày khám phá |
| **Liên quan** | 2 – 4 file đi trước / đi sau trong pipeline (link) |
| **Cập nhật** | ngày cập nhật cuối (tài liệu sống: `docs/`) |

## 3. Mục nhận phần chuyển xuống

| Mục | Nhận nội dung gì | Vị trí |
|---|---|---|
| `## Quy ước` | ký hiệu, ý nghĩa trạng thái / cột / mã cần để đọc bảng chính | ngay trước bảng chính (được phép đứng ngay sau phần mở đầu) |
| `## Phương pháp` | cách làm, cách kiểm, lần chạy, tái hiện, công cụ, số request | sau nội dung chính |
| `## Ghi chú` | quyết định, quy tắc áp dụng, lưu ý bảo mật, ghi chú lẻ | cuối file (trước `## Lịch sử thay đổi`) |
| `## Lịch sử thay đổi` | "sửa sau review…", chạy lại, bổ sung theo ngày | cuối cùng |

Tên mục cụ thể hơn được phép khi chủ đề rõ (vd `## Quy tắc biến thể và cấp số`, `## Thông tin lần chạy`, `## Môi trường và chuẩn bị chung`).

## 4. Mẫu theo loại file trong `qa-runs/<feature>/`

| File | Câu mô tả | Khối số liệu chính | Chuyển xuống |
|---|---|---|---|
| `requirement/requirement.md` | Ticket (mô phỏng) của nhóm chức năng / endpoint: user story, n AC, điểm chưa rõ | Loại · Sprint · Priority; Base URL hoặc màn hình; endpoint / màn hình (gọn); Phụ thuộc; Nguồn đặc tả | Danh sách endpoint đầy đủ → `## Endpoint` (hoặc `## Màn hình`); lưu ý bảo mật, nguồn đặc tả, "ticket mô phỏng" → `## Ghi chú` |
| `spec-review.md` | Phân tích yêu cầu của feature: tóm tắt, business rule, quan sát thực tế, ma trận, phạm vi test | Phạm vi (n endpoint / màn hình, n AC); Business rule BR-1 → BR-n; Quan sát O-01 → O-n (ngày khám phá); Viewpoint (in / out); Liên quan | Giữ `## Tóm tắt` như cũ |
| `q-and-a.md` | Phiếu hỏi đáp duy nhất của feature: ai hỏi, ai trả lời, ở HITL nào; chia theo màn hình / endpoint | Tổng hợp (dòng · câu · blocking · Answered / Open · tham chiếu); Chốt (HITL, ngày); Liên quan | Ý nghĩa trạng thái, cột "Loại", mã O / IMP / BUG / TVP, cột "Đề xuất" → `## Quy ước`; quy tắc chung không hỏi lại, bug không phụ thuộc câu trả lời → `## Quy tắc chung (không hỏi PO)`; "sửa sau review" → `## Lịch sử thay đổi` |
| `known-issues.md` | Bug và vấn đề thấy trong lúc phân tích, trước khi chạy test; mỗi bug phải có test bắt được | Bug (số lượng, dải BUG id, số trống tiếp theo); Severity (High / Medium / Low); Trạng thái (HITL xác nhận); Bước sau (`defects.md`); Nguồn | Quy tắc biến thể / số mới, số tạm → `## Quy tắc biến thể và cấp số`; ý nghĩa cột → câu dẫn dưới `## Bug đã biết…`; tóm tắt HITL → mục `## Quyết định HITL #n` có sẵn |
| `improvements.md` | Đề xuất cải tiến: không phải bug theo AC, gửi PO xem xét đưa vào backlog | Số đề xuất (IMP-01 → n, theo mức ưu tiên); Trạng thái (HITL chốt là cải tiến); Liên quan | Bảng chính → `## Danh sách đề xuất`; giải thích quyết định HITL → `## Ghi chú`; "sửa sau review" → `## Lịch sử thay đổi` |
| `test-data.md` | Danh mục dữ liệu test: mỗi TD-xx mô tả dữ liệu, giá trị và TC dùng nó | Mã dữ liệu (TD-01 → n, MSG-01 → n); Thông tin đăng nhập (chỉ tên biến môi trường); Expected theo HITL nào; Kiểm trên hệ thống thật (số lượt, ngày); Liên quan | Ký hiệu + quy tắc mật khẩu → `## Quy ước`; bảng chính → `## Danh mục dữ liệu`; nhật ký kiểm trên hệ thống thật → `## Kiểm lại trên API thật` (web: `## Kiểm lại trên trang thật`) |
| `triage.md` | Báo cáo phân loại kết quả lần chạy chính thức `<run>` | Phạm vi (feature, loại lần chạy); Kết quả (TC, Passed / Failed, flaky, script-issue, bug mới); Môi trường (env, request, dọn dẹp); Quyết định (HITL #3); Nguồn (file run) | Lệnh, thời gian, tên lần chạy, thống kê teardown → `## Thông tin lần chạy` (sau `## Summary`) |
| `defects.md` | Bug report của các defect đã duyệt ở HITL #3; mỗi bug có bước tái hiện, mong đợi / thực tế, bằng chứng | Số bug + dải id; Severity; Priority; Trạng thái; Người báo / ngày; Bằng chứng (lần chạy + tái hiện độc lập); Liên quan | Môi trường, điều kiện trước, khối `bash` chuẩn bị, dữ liệu chung, tần suất → `## Môi trường và chuẩn bị chung` (ngay sau `## Tổng hợp`); lần chạy, evidence, tái hiện độc lập, biến thể mới → `## Phương pháp và bằng chứng`; ticket tạm, quan hệ biến thể với feature khác → `## Ghi chú` |
| `rtm.md` (sinh bởi `scripts/build-rtm.mjs`) | Do script in | Lần chạy; Nguồn | Không sửa tay |
| `evidence/README.md` (sinh bởi `scripts/run-evidence.mjs`) | Do script in | Tạo bởi; Số liệu; Nội dung; Che dữ liệu; Tái hiện độc lập | Không sửa tay |
| `reviews/review-*.md` | Biên bản review bước `<bước>` của feature `<mã>` | Ngày · Reviewer; Phạm vi (gọn, tên file); Kết luận + số phát hiện theo mức (Critical / Major / Minor / nghi ngờ, viết bằng chữ); Nguồn (gọn) | Danh sách phạm vi / nguồn đầy đủ, "Cách kiểm", "Tự đếm lại" → `## Phạm vi và cách kiểm`; câu "Tóm tắt" → `## Tóm tắt`; khối "Đã kiểm chứng, đạt" → `## Đã kiểm chứng, đạt (không cần sửa)`. **Không** sửa nội dung phát hiện, bảng xử lý, lượt 2 |

Mức của qa-reviewer viết bằng chữ trong phần mở đầu: 🔴 = Critical, 🟠 = Major, 🟡 = Minor, ❓ = điểm nghi ngờ (`.claude/agents/qa-reviewer.md`).

## 5. Mẫu cho `docs/*.md`

| File | Câu mô tả | Khối số liệu chính | Chuyển xuống |
|---|---|---|---|
| `tong-quan-du-an.md` | Hồ sơ dự án: mục đích, công cụ, tiến độ theo bài, số liệu nổi bật | Cập nhật; Phạm vi (hệ thống đã test); Số liệu (TC, bug, feature); Liên quan (kế hoạch kiểm thử, quy trình) | "Đọc file này đầu tiên", phân biệt với kế hoạch → `## Ghi chú` hoặc mục 1 |
| `ke-hoach-kiem-thu.md` | Kế hoạch kiểm thử: test cái gì, bằng cách nào, tiêu chí bắt đầu / dừng, ai quyết | Phiên bản · Ngày; Người duyệt · Trạng thái; Phạm vi (hệ thống); Khung (ISO/IEC/IEEE 29119-3, rút gọn); Liên quan (thuật ngữ) | "Thời điểm viết", phân biệt với hồ sơ dự án → `## Ghi chú` |
| `ai-agent-workflow.md`, `mcp.md` | Giải thích quy trình / cấu hình, nêu nguồn chuẩn | Cập nhật; Nguồn chuẩn (luật gốc, khi lệch thì nguồn đúng); Bản HTML / file đối chiếu; Phạm vi | Câu giải thích dài → mục 1 |
| `test-summary-report.md` (tiếng Anh) | One sentence: what was tested, which results | Prepared by · Date; Scope (lessons, systems); Results (TC, Passed / Failed, bugs by severity); Source | Method notes → `## Notes` |
| `audit-*.md` | Biên bản rà soát `<chủ đề>` | Ngày; Phạm vi (file); Cách làm (chỉ đọc / có chạy); Kết luận + số | Chi tiết cách làm → `## Phương pháp` |
| `ai-log.md` | Nhật ký dùng AI: AI làm gì, sai ở đâu, kiểm soát thế nào | Công cụ; Số mục; Cách ghi (mỗi mục: việc, sai sót, kiểm chứng) | Mục đích dài → `## Ghi chú` |
| `thuat-ngu.md` | Bảng tra thuật ngữ của dự án, theo nhóm | Số nhóm; Cách đọc (nghĩa ngắn + ví dụ trong dự án) | – |

## 6. Mẫu cho `docs/learning/NN-*.md`

```markdown
# Bài N: <tên>

<Một câu: bài này làm gì, trên chức năng / ticket nào.>

- **Bước pipeline**: [n] <agent> (+ HITL nếu có)
- **Chức năng thực hành**: <ticket> `<feature>`
- **Kết quả**: <2 – 4 link file kết quả>
- **Review**: <link review>
```

Sau đó vào khung bài học của `CLAUDE.md` (🎯 · 🏭 · 👨‍🏫 · ⚠️ · ✅ · ❓). Danh sách việc dài (vd Bài 11 "làm 6 việc") chuyển thành mục `## Nội dung bài` ngay sau phần mở đầu. Bài 0, Bài 1 (không gắn chức năng): chỉ câu mô tả + 1 – 2 dòng (Áp dụng cho, Cách dùng).

## 7. Trình bày thân bài

Thân bài phải đọc lướt được: mỗi ý một dòng, có xuống dòng, lùi lề, tô đậm đúng chỗ. Chỉ sửa cách trình bày thì **không đổi chữ** nào.

Quy tắc:

1. **Một ý, một dòng.** Dòng văn xuôi không quá ~300 ký tự (2 – 3 câu). Dài hơn thì tách thành danh sách.
2. **Từ 3 ý cùng loại trở lên thì dùng danh sách**, mỗi ý một dòng:
   - bước làm theo thứ tự: `1.` `2.` `3.`;
   - ý ngang hàng (kết quả từng bước, từng TC, từng biến thể): `-`.
   - Không viết `1. … · 2. … · 3. …` hay `Bước 3: … Bước 4: …` liền trong một dòng. Dấu ` · ` chỉ để nối link hoặc mã ngắn (`[TC-004] · [TC-005]`).
3. **Khối có nhãn cách nhau 1 dòng trống.** Hai dòng `**Nhãn**: …` liền nhau (hoặc ngay sau dòng cuối của danh sách) bị Markdown gộp thành **một đoạn**. Nhãn đứng riêng một dòng khi nội dung bên dưới là danh sách.
4. **Ý con lùi lề** 2 – 3 dấu cách dưới ý cha. Không lồng quá 2 cấp.
5. **Tô đậm có chọn lọc**: số liệu, mã lỗi, kết luận chính ("không gửi", **13/13**), 1 – 2 cụm mỗi ý. Không tô cả câu, không cắt cụm tô đậm qua 2 dòng.
6. **Bảng**: ô không quá ~300 ký tự. Chi tiết dài đưa xuống dưới bảng thành danh sách, không dùng `<br>`.
7. **Lệnh dài** (`curl`…): để trong khối ` ```bash `, hoặc là một ý riêng trong danh sách.

Mẫu (bug report, trích BUG-41 [`defects.md`](../qa-runs/restful-booker-booking-api/defects.md#bug-41)):

| Sai: một dòng, ba ý | Đúng: nhãn + danh sách |
|---|---|
| `**Thực tế**: bước 1 → 4: 13/13 request trả HTTP 500, … Bước 5: [] (…). Đối chứng PUT … trả 400 Bad Request.` | `**Thực tế**:` rồi 3 dòng `- Bước 1 → 4: …`, `- Bước 5: …`, `- Đối chứng PUT …` |

Kiểm:

- **Máy**: `npm run check:docs` kiểm tra 11 "Trình bày thân bài" (chỉ cảnh báo, không chặn CI) báo dòng văn xuôi > 400 ký tự, danh sách viết liền (≥ 3 bước / ý đánh số trong một dòng > 200 ký tự), khối `**Nhãn**` dính dòng trước. Phạm vi: `qa-runs/<feature>/` (trừ `reviews/`, `evidence/`, `rtm.md`), `docs/`, `README.md`, `CLAUDE.md`.
- **Không đổi chữ**: so bản cũ với bản mới sau khi bỏ khoảng trắng, dấu đầu dòng, `**`, ` · `, dấu câu cuối ý: phải giống hệt. RTM sinh lại (`npm run rtm -- <feature>`) không đổi.
- **Chưa áp dụng**: `reviews/` (biên bản theo ngày, giữ nguyên), `evidence/bugs/*/manual/README.md` (do `tests/repro/` sinh, đổi ở lần `npm run repro` sau), `.claude/`.
