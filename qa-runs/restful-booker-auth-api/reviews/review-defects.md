# Review: defects, restful-booker-auth-api

Biên bản review bước bug report của RB-101 (`defects.md` và tái hiện độc lập).

- **Ngày**: 2026-11-29 · **Reviewer**: qa-reviewer (vai QC Lead, ISTQB)
- **Phạm vi**: `defects.md` (BUG-37 → BUG-40), script tái hiện, 4 README `manual/`
- **Kết luận**: **Cần sửa nhẹ** · 0 Critical · 0 Major · 5 Minor · 0 điểm nghi ngờ
- **Nguồn**: 2 run JSON, `known-issues.md`, `q-and-a.md`, `test-data.md` · không gửi request

## Tóm tắt
4 bug report đúng sự thật, đủ biến thể, severity đúng HITL, script tái hiện độc lập và giữ ngân sách TD-27. Còn vài câu đã lỗi thời, 1 chỗ lệch AC so với RTM và file CRLF.

## Phạm vi và cách kiểm
- **Phạm vi** (một lượt review cho cả 24 bug, theo quyết định của người dùng; file này là phần RB-101):
  - `defects.md` (BUG-37 → BUG-40), `tests/repro/restful-booker-auth-api.repro.ts`, 4 README `evidence/bugs/*/manual/`.
  - Phần sửa ở `known-issues.md` (biến thể 🆕 của BUG-40) và `triage.md` (tên file repro).
- **Nguồn đối chiếu**: `requirement/requirement.md` (AC-1 → AC-5), `q-and-a.md` (Q2, Q3, Q4, Q11, Q12), `known-issues.md` (Quyết định HITL #1, #2), `test-cases.csv`, `test-data.md` (TD-02, TD-03, TD-10 → TD-14, TD-24, TD-27), `run-results/run-20261128-051405.json` (chính thức) và `run-20261127-143546.json`, `triage.md` "Kết quả HITL #3", `.claude/agents/bug-reporter.md`, `tests/api/rb-run.ts` (bộ đếm ngày), `scripts/build-rtm.mjs`.
- **Cách kiểm** (không gửi request nào lên máy chủ: bộ đếm đăng nhập sai ngày 20261129 giữ nguyên 8/30; không chạy repro, test, evidence):
  - Tự trích `error_details` của 13 test bug ở **cả 2** lần chạy bằng script nháp: 2 file cho kết quả **giống hệt** (diff rỗng), số lỗi từng TC khớp dòng "Lần chạy chính thức" (TC-004 1, TC-005 2, TC-006 2, TC-007 4, TC-008 4, TC-009 3, TC-010 5, TC-011 1, TC-016 1, TC-012 2, TC-013 4, TC-014 6, TC-030 3). Tự đếm biến thể BUG-37: 11 "sai tài khoản" + 12 "thiếu / sai kiểu" = 23 ✅.
  - Đọc toàn bộ `repro.ts` (344 dòng) và 4 README: số request 2 + 5 + 5 + 8 = **20**, đăng nhập thất bại 1 + 3 + 3 + 1 = **8**, bộ đếm ngày 0 → 1 → 4 → 7 → 8 ✅.
  - Mô phỏng phần đọc của `build-rtm.mjs` (không chạy `npm run rtm`): ánh xạ bug từ câu đầu `notes`, tiêu đề `### BUG-xx:`, dòng tổng hợp.
  - Kiểm 28 link trong `defects.md` + 4 link trong README (mở được, neo `#bug-xx` có). `npm run typecheck` sạch (tsconfig gồm `tests/repro`). Quét riêng tư.

## Checklist (mục 5, "Bug report + RTM (defects)")
| Mục | Kết quả |
|---|---|
| Người chưa biết gì tái hiện được trong 2 phút | ✅ Có khối "Chuẩn bị (bash + curl)", điều kiện trước (máy chủ thức, ngân sách TD-27, không gửi mật khẩu thật qua HTTP), mỗi bug có lệnh `curl` cụ thể, dữ liệu sai lấy từ TD-02 / TD-03. Mẹo `-H "Content-Type:"` để bỏ header (BUG-39) có ghi |
| Expected trích từ AC / Q&A | ✅ BUG-37 Q2 (HITL #1 mục 1, #2 mục 2), BUG-38 AC-5 + Q3, BUG-39 Q4, BUG-40 Q11 (HITL #1 mục 6) + tiêu chí HITL #2 mục 6 (301/308, 307/308 hoặc từ chối). Không có ý kiến cá nhân |
| Actual đúng điều thấy được | ✅ Khớp `error_details` (Received `200`, `"text/plain"`, `false`, `true`, `0`) và README tái hiện (`200 {"reason":"Bad credentials"}` 28 byte, `400 Bad Request` 11 byte, `413 Payload Too Large` 17 byte, `201 Created` qua `http://`, không HSTS) |
| Severity tách priority, khớp duyệt | ✅ Medium / Low / Low / Medium đúng `known-issues.md` (HITL #1, giữ ở HITL #3). Priority có lý do riêng (P2 = client hiểu sai kết quả / lộ thông tin đăng nhập; P3 = chỉ sai định dạng) |
| Tiêu đề `[Chức năng] hành vi sai` | ✅ 4/4 |
| Môi trường, tần suất, TC / AC, evidence | ✅ Môi trường chung (Node, socket TLS / TCP), tần suất 100 % có lý do (2 lần chạy tự động cùng lỗi + 1/1 do ngân sách + 2/2 cho request không tính ngân sách). Lệch AC của BUG-39 so với TC-014 (C3) |
| Biến thể đã thử, tái hiện tách tự động | ✅ Script riêng, request viết tay trên socket, biến thể chọn **khác** TC (JSON cắt khác chỗ, `application/xml`, `text/plain`, `GET http://…/booking` 🆕). Đối chứng đăng nhập đúng cùng header trước mọi bug (L15). L10: `POST /booking` JSON hỏng ghi là tham khảo, có lý do không tính biến thể |
| Repro độc lập, an toàn, ngân sách TD-27 | ✅ Chỉ import `tests/data/*` (không `tests/api`, không spec; 3 file data không import gì). Mọi `POST /auth` (kể cả `http://`, kể cả đối chứng) qua `assertBudget()` trước và đếm sau khi không có token, cả khi không nhận được phản hồi (dòng 120, 133, 181); kiểm trước mỗi bug `dayBefore + plan > 30` (dòng 218); không nhận `RB_BAD_LOGIN_RESET`; cùng file + cùng dạng JSON với `rb-run.ts` dòng 22, 32 → **không thể vượt 30 / ngày**. Không tạo booking. Mật khẩu che `***`, token chỉ ghi độ dài; tên `admin` là giá trị công khai |
| RTM | ✅ 13 TC bug: câu đầu `notes` cho đúng bug (BUG-37: 9 TC, BUG-38: 2, BUG-39: 1, BUG-40: 1), khớp cột "Test case" của `defects.md` và tag `@BUG-xx` trong spec. Lần chạy mới nhất là `run-20261128-051405` (sort tên file). Dòng tổng hợp không khớp regex trạng thái vì CRLF (D1) |
| Riêng tư | ✅ Không có mật khẩu, chuỗi `Basic`, token hex, đường dẫn máy, email trong `defects.md`, 4 README, `repro.ts`, `known-issues.md`, `triage.md`. "Người báo" `MyHanhYuuki (QC)` giống mọi `defects.md` khác |

## A. Phát hiện mới (đã kiểm chứng trên sản phẩm thật)
Không có. Không gửi request nào (yêu cầu giữ bộ đếm 8/30); mọi kết luận dựa trên run JSON, evidence và README đã có.

## B. Thiếu sót
Không có. Mọi biến thể của `known-issues.md` có trong report; không gian định dạng của BUG-39 (5 định dạng) được phủ hết (3 tự động + 3 tái hiện, L13).

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | Mục "Câu hỏi mở" có 2 câu **đã làm xong**: #3 nói `triage.md` còn ghi `tests/repro/restful-booker.repro.ts`, nhưng `triage.md` dòng 73 đã sửa thành `restful-booker-auth-api.repro.ts` (git diff); #1 đề xuất ghi biến thể BUG-40 vào `known-issues.md`, nhưng dòng 26 của `known-issues.md` đã có | `defects.md` dòng 184, 186; dòng 20 còn ghi "Đề xuất ghi vào `known-issues.md`" | 🟡 | Chuyển #1, #3 thành dòng "Đã quyết (orchestrator, 2026-11-29): …" như RB-102; sửa câu dòng 20. Chỉ giữ #2 (tần suất 1/1) là câu hỏi mở |
| C2 | Biến thể 🆕 `GET http://…/booking` của BUG-40 **chưa phản ánh sang RB-102**, dù câu hỏi mở #1 ghi "và nhắc ở RB-102": `known-issues.md` RB-102 không có chữ `BUG-40`; `defects.md` RB-102 dòng 7 còn ghi "Không bug nào là biến thể của bug feature khác (… BUG-01 → BUG-40 là hệ thống khác / endpoint khác)". Ngoài ra dòng BUG-40 trong `known-issues.md` RB-101: thiếu dấu chấm trước `**Biến thể 🆕**` ("…có HSTS **Biến thể 🆕**"), cột Endpoint vẫn "Cả 2" | grep `BUG-40` ở `qa-runs/restful-booker-booking-api/` chỉ trả dòng 7 `defects.md` | 🟡 | RB-102: thêm 1 dòng ở "Không đưa vào bug report" (`http://…/booking` → biến thể BUG-40, RB-101) và 1 câu ở phần đầu `known-issues.md`; sửa dòng 7. RB-101 `known-issues.md`: thêm ". " và đổi Endpoint thành "Cả 2 (+ `GET /booking` 🆕)" |
| C3 | AC của BUG-39 lệch với TC bắt nó: `defects.md` ghi "AC-1, AC-2", `test-cases.csv` TC-014 `linked_ac` = `AC-2;AC-5` → RTM sẽ xếp BUG-39 dưới AC-2 và **AC-5**, không có AC-1 | `defects.md` dòng 127; script nháp mô phỏng `build-rtm.mjs` | 🟡 | Thêm AC-5 vào "Liên quan" của BUG-39 (415 phải là JSON là yêu cầu AC-5); giữ AC-1 nếu muốn (đối chứng), nhưng hai nơi phải khớp |

## D. Sai kỹ thuật / sai chuẩn
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | `defects.md` và `tests/repro/restful-booker-auth-api.repro.ts` dùng **CRLF** (197 / 344 dòng), mọi file mới khác của 2 feature là LF; `.gitattributes` `* text=auto eol=lf`. `build-rtm.mjs` dòng 44 tách theo `\n` rồi so `\| ([^|]+) \|$`: dòng tổng hợp kết thúc bằng `\r` nên **0/4** dòng khớp (RB-102: 20/20). Hiện không làm sai RTM (thiếu trạng thái được coi là đang mở, dòng 99), nhưng sẽ sai khi một bug chuyển `Closed` mà file vẫn CRLF ở bản làm việc | Node: `t.split('\n')` → 197 dòng có `\r`; regex test dòng 25 → `false` | 🟡 | Đổi 2 file sang LF trước khi commit (`git add --renormalize` không đổi bản làm việc; dùng trình soạn thảo hoặc `sed -i 's/\r$//'`), rồi kiểm lại bằng `file` |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | Tái hiện độc lập dùng 8 lần của ngày 20261129, nên **trong ngày này** nhóm `@bad-login` của `test:run` RB-101 (cần đúng 30, TD-27) sẽ bị chặn ở lần thứ 23 và báo lỗi ngân sách, dễ bị đọc nhầm là script-issue | `triage.md` "Thống kê của teardown": lần chạy chính thức dùng đủ 30; README BUG-40: bộ đếm 7 → 8/30 | 🟡 | Ghi 1 câu vào `defects.md` (đoạn "Tái hiện độc lập") hoặc `triage.md`: "Ngày UTC 20261129 đã dùng 8/30: không chạy `test:run` RB-101 có `@bad-login` trong ngày này". Về sau: chạy repro bug đăng nhập sai và `test:run` ở 2 ngày UTC khác nhau (đúng như HITL #3 mục 4 đã làm) |

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)
1. 🟡 D1: đổi `defects.md`, `restful-booker-auth-api.repro.ts` sang LF.
2. 🟡 C2: phản ánh biến thể BUG-40 `GET http://…/booking` sang RB-102 (`defects.md` dòng 7 + "Không đưa vào bug report", `known-issues.md`); sửa dấu câu, cột Endpoint ở `known-issues.md` RB-101.
3. 🟡 C1: chuyển câu hỏi mở #1, #3 thành "Đã quyết", sửa dòng 20.
4. 🟡 C3: thêm AC-5 vào "Liên quan" của BUG-39.
5. 🟡 E1: ghi chú ngày 20261129 không chạy `@bad-login`.

Không có việc nào chặn bước RTM. Cần người dùng quyết: chỉ câu hỏi mở #2 (chấp nhận tần suất tái hiện độc lập 1/1 cho request đăng nhập sai, đề xuất: chấp nhận).

## Xử lý sau review
| # | Mức | Việc | Trạng thái | Ghi chú của bên sửa |
|---|---|---|---|---|
| D1 | 🟡 | `defects.md`, `restful-booker-auth-api.repro.ts` dùng CRLF | ✅ | Đổi CRLF sang LF (sed); script nháp quét `qa-runs/restful-booker-*` + `tests/{repro,api,data,specs}`: 2 file này và mọi file mới của bước này (README evidence, `reviews/`, repro RB-102) không còn CRLF. Còn CRLF ở 4 file **đã có trong git từ trước**, không thuộc bước này (`tests/api/rb-client.ts`, `improvements.md` / `q-and-a.md` / `requirement.md` của RB-102): không đụng |
| C2 | 🟡 | Biến thể BUG-40 `GET http://…/booking` chưa sang RB-102; dấu câu / cột Endpoint ở `known-issues.md` RB-101 | ✅ | `known-issues.md` RB-101 dòng 26: thêm ". " trước **Biến thể 🆕**, Endpoint "Cả 2 (+ `GET /booking` 🆕)". RB-102: `defects.md` dòng 7 (bỏ câu cũ, nêu biến thể ngược chiều), dòng 789 (hàng mới ở "Không đưa vào bug report"), `known-issues.md` RB-102 dòng 10 (1 câu ở phần đầu) |
| C1 | 🟡 | "Câu hỏi mở" #1, #3 đã làm xong; dòng 20 còn "Đề xuất ghi vào" | ✅ | `defects.md` dòng 20 đổi thành "Đã ghi vào `known-issues.md` (RB-101 và RB-102)"; mục "Câu hỏi mở" (dòng 181 → 186) chỉ còn #1 (tần suất 1/1, trước là #2), thêm dòng "Đã quyết (orchestrator, 2026-11-29)" cho 2 câu đã làm |
| C3 | 🟡 | AC của BUG-39 lệch TC-014 (`AC-2;AC-5`) | ✅ | `defects.md` dòng 127: "AC-1, AC-2, AC-5" (giữ AC-1 như đối chứng; hai nơi khớp với `linked_ac` của TC-014 + AC-1) |
| E1 | 🟡 | Ghi chú ngày UTC 20261129 không chạy `@bad-login` | ✅ | `defects.md` dòng 5 (đoạn "Tái hiện độc lập"): thêm "Lưu ý ngày 20261129" (đã dùng 8/30; `test:run` có `@bad-login` sẽ bị chặn ở lần thứ 23; chạy ở 2 ngày UTC khác nhau) |
| Câu hỏi mở #2 | — | Chấp nhận tần suất tái hiện độc lập **1/1** cho request đăng nhập sai | ✅ | Người dùng chốt 2026-11-29: theo đề xuất. Chấp nhận 1/1 (ngân sách TD-27; bằng chứng lặp lại = các lần chạy tự động): `defects.md` dòng 19 (Tần suất) |

## Orchestrator tự kiểm (2026-11-29)
Chỉ có 🟡: orchestrator đọc lại bảng "Xử lý sau review"; `defects.md` và file repro RB-101 không còn CRLF (kiểm bằng script); `npm run typecheck` sạch. Chờ người dùng: chấp nhận tần suất 1/1 cho request đăng nhập sai.
