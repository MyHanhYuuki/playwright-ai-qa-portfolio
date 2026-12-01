# Review: defects, restful-booker-booking-api

Biên bản review bước bug report của RB-102 (`defects.md` và tái hiện độc lập).

- **Ngày**: 2026-11-29 · **Reviewer**: qa-reviewer (vai QC Lead, ISTQB)
- **Phạm vi**: `defects.md` (BUG-41 → BUG-60), script tái hiện, 20 README `manual/`
- **Kết luận**: **Cần sửa nhẹ** · 0 Critical · 0 Major · 9 Minor · 0 điểm nghi ngờ
- **Nguồn**: run JSON, `known-issues.md`, `q-and-a.md` (Q1 → Q13) · không gửi request

## Tóm tắt
20 bug report khớp lần chạy chính thức và tái hiện độc lập, severity đúng HITL (BUG-60 Medium), biến thể đủ 3 method, script tái hiện an toàn với dữ liệu người khác. Còn một số câu lỗi thời sau lần chạy lại BUG-55 / BUG-59 hôm nay, vài chỗ lệch nguồn / AC.

## Phạm vi và cách kiểm
- **Phạm vi** (một lượt review cho cả 24 bug, theo quyết định của người dùng; file này là phần RB-102):
  - `defects.md` (BUG-41 → BUG-60), `tests/repro/restful-booker-booking-api.repro.ts`, 20 README `evidence/bugs/*/manual/` (BUG-55, BUG-59 tạo lại 2026-11-29).
  - Phần sửa ở `known-issues.md` (biến thể 🆕 của 10 bug) và `triage.md` (tên file repro).
- **Nguồn đối chiếu**: `requirement/requirement.md` (AC-1 → AC-8), `q-and-a.md` (Q1 → Q13, Q13 trả lời ở HITL #3), `known-issues.md` (Quyết định HITL, "Lưu ý cho bước sau" 1, 2), `test-cases.csv`, `test-data.md`, `run-results/run-20261128-052139.json`, `triage.md` "Kết quả HITL #3", `.claude/agents/bug-reporter.md`, `scripts/build-rtm.mjs`.
- **Cách kiểm** (không gửi request nào lên máy chủ; không chạy repro, test, evidence):
  - Tự trích `error_details` của **35** test bug (298 lỗi) bằng script nháp; số lỗi từng TC khớp **35/35** dòng "Lần chạy chính thức" (vd TC-004 14, TC-013 24, TC-038 14, TC-050 12, TC-064 12, TC-026 7); Expected / Received khớp các giá trị nêu trong report (`99`, `0`, `0NaN-aN-aN`, `2031-01-09`, `"TC-019-Pad"`, `405`, `418`, `text/html; charset=utf-8`, 1263 → 1277 phần tử…). D của BUG-46 / BUG-47 (`2047-08-20`, `checkin=2047-05-20`) kiểm trong README evidence tự động TC-035, TC-033.
  - Đọc `repro.ts` (928 dòng, tập trung `Run`, `cleanup`, `mustOwn`, `guard`, `safeWindow`, `exactOwner`, `drain`, kịch bản BUG-41, 51, 52, 54, 55, 58, 59, 60) và bảng kết quả của 20 README: kết luận x/y khớp mô tả trong `defects.md` (13/13, 13/13, 8/8, 9/9, 2/2, 2/2, 1/1, 9/9, 6/6, 4/4, 8/8, 3/3, 2/3 + ranh giới, 7/7, 10/10, 5/5, 4/4, 6/6, 3/4, 4/4); đọc kỹ từng dòng README BUG-42, 44, 45, 49, 50, 51, 53, 55, 56, 57, 58, 59, 60. Tổng đợt B tự cộng lại: 422 request, 52 booking tạo / xóa, 0 sót (khớp dòng 6).
  - Severity: so 20/20 với cột "Mức" của `known-issues.md` (6 High, 7 Medium gồm BUG-60, 7 Low) ✅.
  - Mô phỏng phần đọc của `build-rtm.mjs`; so AC của "Liên quan" với `linked_ac` của TC; kiểm 83 link + 20 link README (mở được, neo có). `npm run typecheck` sạch. Quét riêng tư.

## Checklist (mục 5, "Bug report + RTM (defects)")
| Mục | Kết quả |
|---|---|
| Người chưa biết gì tái hiện được trong 2 phút | ✅ Khối "Chuẩn bị" có `FN` riêng, `AUTH` Basic, hàm `body()` TD-03, cách dọn có kiểm chủ sở hữu; mỗi bug có lệnh `curl` (mẹo `-H "Content-Type:"`, `-H "Accept:"`, `-g`). Một số bước phải tự sửa JSON của `body` (vd BUG-42 bước 3), chấp nhận được. Cửa sổ đặt lại ghi 2 kiểu khác nhau (C5) |
| Expected trích từ AC / Q&A | ✅ 20/20 có nguồn (AC-1 → AC-8, Q1 a–f, Q2 a–d, Q3 a, b, d, Q5, Q7 f, Q8, Q9 a, b, Q13 + RFC 9110, HITL #1 / knowledge-base SD-102). Riêng BUG-48 hẹp hơn oracle Q7 f (D1); vài dòng thiếu nguồn (D2) |
| Actual đúng điều thấy được | ✅ Khớp `error_details` và README (bảng ở "Cách kiểm"). Hai bug có kết luận README khác cách trình bày trong report (BUG-53 đã chú thích; BUG-59 chưa, C2) |
| Severity tách priority, khớp duyệt | ✅ 20/20 khớp `known-issues.md`; BUG-60 Medium đúng HITL #3 (Q13). Priority theo quy tắc ghi ở dòng 51, mỗi bug có lý do riêng |
| Tiêu đề `[Chức năng] hành vi sai` | ✅ 20/20 |
| Môi trường, tần suất, TC / AC, evidence | ✅ Môi trường, tần suất (chính thức + 2/2) đủ; phần đầu chưa cập nhật ngày / giờ tái hiện BUG-55, BUG-59 (C1); 2 bug lệch AC so với TC (C4) |
| Biến thể đã thử, tái hiện tách tự động | ✅ L10 / L11: mỗi thao tác ghi thử cả `POST` / `PUT` / `PATCH` (BUG-42, 43, 44, 49, 50, 55, 56, 57, 58, 59, 60), `GET` / `PUT` / `PATCH` / `DELETE` (BUG-54), `DELETE` làm đối chứng (BUG-49, 60). L14: `POST` gửi 2 lần (BUG-49, 60). Đối chứng đúng ở 18/20 bug. Biến thể 🆕 ghi vào `known-issues.md` 10/10 bug, nhãn "biến thể, giữ số, TC ở Bài 11" |
| Repro độc lập, an toàn (L17) | ✅ Chỉ import `tests/data/*`; `APIRequestContext` mới mỗi lần, Basic thay cho Cookie, **không** gọi `POST /auth` (không đụng ngân sách TD-27). `cleanup()` luôn chạy (`finally`), `GET` + khớp chủ sở hữu ngay trước **mỗi** `DELETE` (dòng 175 → 186), quét theo `firstname` / lastname riêng; BUG-51 kiểm `firstname` + `lastname` của **cả X và Y** ngay trước request có `bookingid` (`exactOwner`), `drain()` kiểm trước mỗi lần xóa; BUG-52 kiểm `404` trước mỗi request; BUG-54 chỉ dạng id có phần số đứng đầu là id của mình. README: 0 booking sót ở cả 20 bug. Kiểm chủ sở hữu trước các lần ghi **sau** lần đầu còn yếu (E1) |
| RTM | ✅ 35 TC bug: câu đầu `notes` cho đúng bug, khớp cột "Test case" (20/20) và tag `@BUG-xx` của spec; 20 tiêu đề + 20 dòng tổng hợp (trạng thái `Open`) đọc được; lần chạy duy nhất `run-20261128-052139`. Lệch AC ở BUG-49, BUG-58 (C4) |
| Riêng tư | ✅ Không có mật khẩu, chuỗi Basic thật, token, đường dẫn máy, email trong `defects.md`, 20 README, `repro.ts`, `known-issues.md`, `triage.md`; id booking của người khác không được ghi (danh sách chỉ ghi số phần tử) |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)
Không có. Không gửi request nào; mọi kết luận dựa trên run JSON, evidence và README đã có.

## B. Thiếu sót
Không có thiếu sót đáng kể. Gợi ý cho Bài 11 (không bắt buộc ở bước này, L13 không gian nhỏ): BUG-53 chưa thử `PUT` **XML** bỏ `additionalneeds`; BUG-59 chưa thử `POST` urlencoded / XML có khoảng trắng đầu cuối.

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | Phần đầu `defects.md` chưa cập nhật lần chạy lại BUG-55, BUG-59: "**Ngày**: 2026-11-28", "đợt B 12:46Z → 12:49Z", môi trường "· 2026-11-28"; README BUG-55 / BUG-59 ghi "2026-11-29", lần 1 bắt đầu `03:25:41Z` / `03:26:05Z`. (Tổng 422 request / 52 booking vẫn đúng: số request không đổi.) Đợt A không có số tổng | `defects.md` dòng 3, 6, 9; README BUG-55, BUG-59 dòng 1, 5 | 🟡 | Ghi thêm "BUG-55, BUG-59 chạy lại 2026-11-29 03:25Z → 03:26Z (lý do: …)"; thêm tổng đợt A (tự cộng: 466 request, 64 booking tạo / xóa, 0 sót) |
| C2 | BUG-59: (1) chú thích link evidence đã lỗi thời: nói README "có ghi chú hiển thị: bảng request … gộp nhiều khoảng trắng thành một", nhưng README tạo lại **không còn** ghi chú đó (nay: "Giá trị có khoảng trắng đầu cuối ghi trong dấu nháy kép") và `short()` giữ nguyên khoảng trắng (`repro.ts` dòng 215 → 217); (2) README tính `PATCH` là **biến thể lỗi "không tái hiện"** (kết luận 3/4) trong khi report coi `PATCH` là **đối chứng** ("2 đối chứng", "đúng: `PATCH` không cắt") | `defects.md` dòng 357, 375; README BUG-59 dòng 17, 19, 21; `repro.ts` dòng 892 (check không có cờ `control`) | 🟡 | Sửa chú thích dòng 375 (bỏ câu về gộp khoảng trắng; thêm "dòng `PATCH` 'không còn lỗi' là đối chứng đúng, không phải bug đã sửa", như BUG-53). Tốt hơn: đánh dấu dòng `PATCH` là `control` trong script để README tự ghi "đối chứng 2/2", lần sau chạy lại sẽ khớp |
| C3 | Biến thể 🆕 của BUG-40 (RB-101) `GET http://…/booking` nằm trên endpoint RB-102 nhưng RB-102 không nhắc; dòng 7 còn khẳng định "Không bug nào là biến thể của bug feature khác (… BUG-01 → BUG-40 là hệ thống khác / endpoint khác)" | grep `BUG-40` trong `qa-runs/restful-booker-booking-api/`: chỉ dòng 7; RB-101 `defects.md` câu hỏi mở #1 "và nhắc ở RB-102" | 🟡 | Sửa dòng 7; thêm 1 dòng vào "Không đưa vào bug report": "`GET http://…/booking` trả dữ liệu qua HTTP thường → biến thể BUG-40 (RB-101, chỗ sửa hạ tầng)"; thêm 1 câu ở phần đầu `known-issues.md` (xem review-defects RB-101 C2) |
| C4 | AC trong "Liên quan" lệch `linked_ac` của TC bắt bug, nên RTM sẽ xếp bug dưới AC khác với report: **BUG-58** report "AC-1, AC-4, AC-5", TC-023 `AC-8;AC-1` → RTM có AC-8; **BUG-49** report "AC-8", TC-062 `AC-8;AC-1` → RTM có AC-1. Ngoài ra `known-issues.md` BUG-60: cột Endpoint vẫn "`GET /booking/:id` + `POST /booking`" (report: + `PUT` + `PATCH`, các bug khác đều ghi "(+ … 🆕)"), và nhãn "Biến thể (❓1, …)" đã lỗi thời sau HITL #3 | `defects.md` dòng 329, 549, 48; `known-issues.md` dòng 37; script nháp mô phỏng RTM | 🟡 | Thêm AC-8 vào BUG-58, AC-1 vào BUG-49; `known-issues.md` BUG-60: Endpoint "(+ `PUT` / `PATCH /booking/:id`)", bỏ "❓1" |
| C5 | Cửa sổ đặt lại dữ liệu ghi 2 kiểu: điều kiện chung "không làm trong cửa sổ x0:50 → x1:30", BUG-51 "không làm trong cửa sổ x0:15 → x1:35" (đây là cửa sổ **không bắt đầu** của script, `safeWindow()` dòng 221). Người làm tay không biết nên theo cái nào, và "không làm trong x0:15 → x1:35" vẫn cho phép bắt đầu lúc x0:14 rồi kéo qua x0:50 | `defects.md` dòng 10, 405 | 🟡 | Thống nhất 1 câu cho người làm tay: "bắt đầu sau x1:35 và làm xong trước x0:50 (UTC); BUG-51 kiểm lại X, Y ngay trước request có `bookingid`" |

## D. Sai kỹ thuật / sai chuẩn
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | BUG-48 dòng 3: mong đợi "→ **400**, không trả toàn bộ (Q7 f)", nhưng Q7 (f) trả lời "**400 (hoặc `[]`)**, không bao giờ trả toàn bộ, không 5xx". Mong đợi hẹp hơn oracle; TC-038 (duyệt ở HITL #2) cũng chỉ nhận 400, nên nếu dev sửa bằng `200 []` (đúng Q7) thì TC-038 vẫn đỏ (bug "đã sửa" mà test báo còn) | `q-and-a.md` Q7 cột Đề xuất; `defects.md` dòng 679, 693; `test-cases.csv` TC-038 expected "Mỗi biến thể: 400" | 🟡 | Report: ghi "→ **400** (Q7 f cho phép `[]`), không trả toàn bộ"; thêm "Ghi chú cho dev" về 2 cách sửa. Ghi việc cho Bài 11: TC-038 nhận cả `400` và `200 []` (hoặc PO chốt chỉ 400 rồi sửa Q7) |
| D2 | Câu chữ / nguồn chưa chặt: (1) BUG-41 "Thiếu 1 trong **7 trường bắt buộc**" trong khi Q1 chốt "bắt buộc **6 giá trị**" (7 = 6 giá trị + object `bookingdates`); (2) BUG-54 dòng 2 → 4 của "Đọc nhanh" và đoạn "**Mong đợi**" không ghi nguồn (chỉ dòng 1 có "HITL #1; knowledge-base SD-102"); dòng đối chứng BUG-59, BUG-60 không có nguồn; (3) BUG-42 dòng 3 liệt kê 4 giá trị JSON, TC-012 có 5 (thiếu chuỗi `"true"`), không chỗ nào của report nêu tên giá trị này | `defects.md` dòng 65, 102, 119, 357, 466 → 468, 481, 505; `error_details` TC-012 | 🟡 | (1) "7 biến thể thiếu (6 giá trị bắt buộc của Q1 a + object `bookingdates`)"; (2) thêm "(HITL #1; knowledge-base SD-102)" cho BUG-54, "(AC-1)" / "(Q13, Q6)" cho đối chứng; (3) thêm `"true"` vào BUG-42 dòng 3 |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | L17 nói kiểm chủ sở hữu **ngay trước** mỗi request ghi. Script kiểm `mustOwn` trước lần ghi **đầu** của mỗi booking; các lần `PUT` / `PATCH` sau (vd BUG-42: 9 lần ghi liên tiếp vào B, BUG-55: 10 lần vào X) chỉ có `guard(res)` **sau khi đã ghi**. Hiện an toàn vì chỉ kiểm giờ lúc bắt đầu (`safeWindow`, ngoài x0:15 → x1:35) và lần chạy dài nhất ~20 s (BUG-42 `12:21:35Z` → `12:21:55Z`); nhưng timeout mỗi request là 30 s (`repro.ts` dòng 267), Heroku chậm thì một lần chạy có thể kéo qua x0:50, sau đặt lại id cũ có thể đã thuộc người khác (danh sách lên > 1 200 phần tử trong một chu kỳ, TC-038) | `repro.ts` dòng 149 → 158, 221 → 232, 397 → 417, 773 → 784 | 🟡 | Trong `Run.send` / `sendRaw`, với `PUT` / `PATCH` / `DELETE`: kiểm giờ (không trong x0:45 → x1:35), sai thì dừng kịch bản (không tốn request); hoặc gọi `mustOwn` trước mọi lần ghi (thêm 1 `GET` mỗi lần). Ghi bài học này vào `known-issues.md` "Lưu ý" 1 cho Bài 11 |

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)
1. 🟡 C2: sửa chú thích evidence BUG-59 (và nên đánh dấu dòng `PATCH` là đối chứng trong script).
2. 🟡 C1: cập nhật ngày / giờ tái hiện BUG-55, BUG-59 ở phần đầu; thêm tổng đợt A.
3. 🟡 C3: ghi biến thể BUG-40 `http://…/booking` sang RB-102, sửa dòng 7.
4. 🟡 C4: AC-8 cho BUG-58, AC-1 cho BUG-49; `known-issues.md` BUG-60 Endpoint + bỏ "❓1".
5. 🟡 D1: BUG-48 ghi "Q7 f cho phép `[]`", việc Bài 11 cho TC-038.
6. 🟡 D2: câu chữ BUG-41, nguồn BUG-54 / đối chứng, giá trị `"true"` của BUG-42.
7. 🟡 C5: một câu thống nhất về cửa sổ đặt lại.
8. 🟡 E1: kiểm giờ / chủ sở hữu trước mọi lần ghi trong `repro.ts` (có thể làm ở Bài 11, trước lần chạy lại tiếp theo).

Không có việc nào chặn bước RTM. Cần người dùng quyết: (1) câu hỏi mở #1 của report (BUG-58 biến thể `PATCH` không có `Content-Type` trả 200 mà không ghi: giữ trong BUG-58 Medium / P2 hay nâng priority; đề xuất giữ Medium, cân nhắc P1 nếu có client gửi `PATCH` thiếu header); (2) D1: TC-038 về sau nhận `200 []` theo Q7 f hay PO chốt chỉ 400.

## Xử lý sau review
| # | Mức | Việc | Trạng thái | Ghi chú của bên sửa |
|---|---|---|---|---|
| C1 | 🟡 | Phần đầu `defects.md` chưa ghi lần chạy lại BUG-55, BUG-59; thiếu tổng đợt A | ✅ | `defects.md` dòng 3 (Ngày), 6 (đoạn "Tái hiện độc lập": tổng đợt A 466 request / 64 booking / 0 sót, và "Chạy lại 2026-11-29" 03:25Z → 03:26Z, kết quả giống hệt, dọn dẹp 0 sót), 9 (Môi trường). Lý do chạy lại ghi theo ghi chú trong `repro.ts` (khoảng trắng giữ nguyên trong README): bên sửa suy ra, orchestrator xác nhận nếu cần |
| C2 | 🟡 | Chú thích evidence BUG-59 lỗi thời; `PATCH` là đối chứng nhưng README tính là "không tái hiện" | ✅ | `defects.md` dòng 375 (bỏ câu gộp khoảng trắng, thêm "đối chứng đúng, không phải bug đã sửa"), dòng 357 (nguồn cho 2 đối chứng). `repro.ts` dòng ~917: dòng `PATCH` có cờ `control`. README `manual/` của BUG-59 sửa tay cho khớp (đối chứng 2/2, 3/3 biến thể lỗi); **chưa chạy lại** repro (không gửi request), lần chạy sau sẽ tự ra đúng như vậy |
| C3 | 🟡 | Biến thể BUG-40 `http://…/booking` chưa nhắc ở RB-102 | ✅ | `defects.md` dòng 7 và 789; `known-issues.md` dòng 10 (xem cả RB-101 C2) |
| C4 | 🟡 | AC lệch TC của BUG-58, BUG-49; `known-issues.md` BUG-60 Endpoint, "❓1" | ✅ | `defects.md` dòng 329 (BUG-58: thêm AC-8), 549 (BUG-49: thêm AC-1); `known-issues.md` dòng 37: Endpoint "(+ `PUT` / `PATCH /booking/:id` 🆕)", bỏ "❓1" |
| C5 | 🟡 | Cửa sổ đặt lại ghi 2 kiểu | ✅ | `defects.md` dòng 10 và 405: một quy tắc cho người làm tay "bắt đầu sau x1:35, xong trước x0:50 (UTC)"; BUG-51 giữ yêu cầu kiểm X, Y ngay trước request có `bookingid` |
| D1 | 🟡 | BUG-48: mong đợi hẹp hơn Q7 f; TC-038 chỉ nhận 400 | ✅ | Người dùng chốt 2026-11-29: theo đề xuất. TC-038 nhận 400 hoặc 200 `[]` (không bao giờ toàn bộ, không 5xx): `test-cases.csv` dòng 39 (title, expected, notes), `tests/specs/restful-booker-booking-api.spec.ts` dòng 1176-1204 (oracle + bước), `defects.md` BUG-48 (bảng mong đợi dòng 3, "Mong đợi", "Test tự động"), trích Q7 (f) nguyên văn. Chạy lại riêng TC-038: expected (fail) đúng lý do BUG-48, 14 lỗi (7 biến thể × 2) đều `200` kèm toàn bộ danh sách; `npm run typecheck` sạch |
| D2 | 🟡 | Câu chữ / nguồn: BUG-41 "7 trường", BUG-54, đối chứng BUG-59 / BUG-60, giá trị `"true"` của BUG-42 | ✅ | `defects.md` dòng 65 (BUG-41: 7 biến thể = 6 giá trị Q1 a + object `bookingdates`), 465 → 468 + 481 (BUG-54: nguồn), 357 (BUG-59) / 505 (BUG-60): nguồn đối chứng, 102 + 119 (BUG-42: thêm `"true"`, Received `true` theo evidence TC-012) |
| E1 | 🟡 | Kiểm chủ sở hữu trước **mọi** lần ghi trong `repro.ts` | ✅ | `tests/repro/restful-booker-booking-api.repro.ts` dòng 64 → 85, 150 → 178: `ownerBeforeWrite` trong `send` / `sendRaw` cho mọi `PUT` / `PATCH` / `DELETE` có id trên đường dẫn (`GET` + `isOwn`; bỏ qua khi request ngay trước là chính lần kiểm đó; id không do lần chạy tạo thì từ chối ghi); `skipOwner` chỉ ở cleanup / `drain` (đã GET + khớp chủ) và BUG-52 (id đã xóa, GET 404 bắt buộc). Bài học ghi vào `known-issues.md` "Lưu ý" 1 (dòng 90). Chỉ sửa code, **không chạy** (mỗi lần ghi sau lần đầu thêm 1 `GET`: số request lần chạy sau sẽ tăng). `npm run typecheck` sạch |
| Câu hỏi mở #1 | — | BUG-58: biến thể `PATCH` không `Content-Type` giữ Medium / P2 hay nâng priority | ✅ | Người dùng chốt 2026-11-29: theo đề xuất. Giữ Medium / P2 (biến thể của BUG-58): `defects.md` dòng 328 (Priority) và 782, `known-issues.md` dòng 21 |

## Orchestrator tự kiểm (2026-11-29)
Chỉ có 🟡, nên orchestrator tự kiểm, không chạy lượt 2 (quy tắc 2026-11-27, tinh gọn 2026-11-28).

| # | Kiểm | Kết quả |
|---|---|---|
| E1 (`ownerBeforeWrite`) + C2 (BUG-59) | Chạy lại tái hiện độc lập BUG-51 và BUG-59 (`npm run repro -- restful-booker-booking-api -g "BUG-59|BUG-51"`, 04:07 UTC): BUG-51 8/8, đối chứng 1/1, 44 request mỗi lần; BUG-59 3/3, đối chứng 2/2 (`PATCH` là đối chứng), 16 request mỗi lần; tạo 7, xóa 7, sót 0. README BUG-59 nay do script tạo lại (thay bản sửa tay) | ✅ |
| Chung | `npm run typecheck` sạch | ✅ |

Chờ người dùng: BUG-58 biến thể `PATCH`, BUG-48 / TC-038 theo Q7 (f).
