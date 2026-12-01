# Review: test-design, restful-booker-booking-api (RB-102)

Biên bản review bước test-design của RB-102, trước HITL #1.

- **Ngày**: 2026-11-26 · **Reviewer**: qa-reviewer (vai QC Lead, theo ISTQB)
- **Phạm vi**: requirement, `spec-review.md`, `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `improvements.md`
- **Kết luận**: **Cần sửa trước HITL #1** · 0 Critical · 6 Major · 12 Minor
- **Nguồn**: API thật (145 request, đã dọn) · `CLAUDE.md` · `knowledge-base/q-and-a-archive.md` · RB-101

## Tóm tắt
0 🔴 · 6 🟠 · 12 🟡. Phân tích rất kỹ, 7 bug High đều **tái hiện đúng** trên API thật. Vấn đề chính: BUG-B2 nặng hơn mô tả vì định dạng **urlencoded** (có trong tài liệu) không bao giờ lưu được `depositpaid = false` (A1); tham số lọc dạng object bị **bỏ qua**, trả toàn bộ danh sách, chưa có viewpoint (A2); "cắt khoảng trắng khi lưu" được chấm "không phải bug" mà không có oracle, ngược AC-1 (B1); DELETE trả 201 được đề xuất là hợp đồng trong khi RB-101 chấm cùng mẫu tài liệu (`GET /ping` 201) là bug (C1).

## Phạm vi và cách kiểm
- **Phạm vi**: `requirement/requirement.md` (8 AC), `requirement/apidoc.txt`, `spec-review.md` (O-01 → O-36, 2 bảng ma trận, BR-1 → BR-14), `viewpoint.csv` (57 dòng), `q-and-a.md` (Q1 → Q12), `known-issues.md` (BUG-B1 → BUG-B17, lưu ý cho bước sau), `improvements.md` (IMP-01 → IMP-12).
- **Nguồn đối chiếu**: `CLAUDE.md` (điểm 4 "biến thể hay số mới", điểm 7 cột `screen`), `knowledge-base/q-and-a-archive.md`, `scripts/build-rtm.mjs` (cách tách cột `screen`), `qa-runs/restful-booker-auth-api/` (RB-101, phân tích song song: `known-issues.md`, `q-and-a.md`, `improvements.md`, `viewpoint.csv`), mẫu SD-103 `qa-runs/saucedemo-checkout-screen/`.
- **Cách kiểm**: script Node `fetch` đặt **ngoài repo** (thư mục tạm của hệ điều hành), mỗi request độc lập, không cookie phiên. Mọi booking tạo ra có `firstname` = `QA-RB102-REV`, `lastname` mang mã lần chạy; chỉ sửa / xóa booking của mình; trước mỗi lần xóa `GET` lại và kiểm `firstname` + `lastname`. BUG-B11 chỉ dùng **2 booking của mình** (X, Y). Mật khẩu quản trị đọc từ biến môi trường, mặc định giải mã từ giá trị công khai trong tài liệu (không in ra, không ghi vào báo cáo). Mỗi bug High chạy **2 lần** (lần 1 / lần 2 dùng bộ ngày lọc khác nhau). **Tổng 145 request**. Dọn dẹp: xóa 26 bản ghi (gồm 2 bản ghi trùng id của mỗi lần thử BUG-B11), kiểm lại `GET /booking?firstname=QA-RB102-REV` → `[]` sau mỗi lần chạy.
- **Tự đếm lại**: `viewpoint.csv` 57 dòng, **50 `in` / 7 `out`**, đủ 8 cột; trục data 33 · functional 11 · non-functional 7 · flow 6; priority high 23 · medium 20 · low 14. AC-1 → AC-8 đều có viewpoint `in` (AC-1: 20, AC-2: 4, AC-3: 8, AC-4: 11, AC-5: 11, AC-6: 5, AC-7: 3, AC-8: 6). O-01 → O-36 (36). `q-and-a.md` 12 câu (8 Blocking: Q1–Q8; 4 Non-blocking: Q9–Q12), cả 12 `Open`. `known-issues.md` 17 bug BUG-B1 → BUG-B17, bug nào cũng có ≥ 1 viewpoint. `improvements.md` 12 mục. Cột `screen`: 6 endpoint + `Cả 6`; `build-rtm.mjs` (dòng 68–71) tách theo `+ → ; ,` nên tên endpoint (`/`, `:`) không bị cắt sai, `Cả 6` được hiểu là mọi endpoint ✅.

## Kiểm chứng bug High trên API thật
| Bug | Kết quả | Cách kiểm (2 lần) |
|---|---|---|
| BUG-B2 | ✅ verified, **nặng hơn mô tả** (A1) | `POST` `depositpaid: "false"` → body trả về và `GET` đều `true` (2/2). `PUT` `"false"` → `true` (2/2). `PATCH` `"false"` trên booking đang `false` → `true` (1/1 có kết luận; lần 1 booking đang `true` nên không phân biệt được "đổi" hay "bỏ qua"). Thêm: `POST` body **urlencoded** `depositpaid=false` → lưu `true` (2/2) |
| BUG-B3 | ✅ verified | `totalprice: 99.99` → `99` (body và `GET`, 2/2); `"abc"` → `null` (2/2); đều 200 |
| BUG-B4 | ✅ verified | `checkin: "2031-02-30"` → `"2031-03-02"` (2/2); `"abc"` → `"0NaN-aN-aN"` (2/2); đều 200 |
| BUG-B5 | ✅ verified | `PATCH {"bookingdates":{"checkin":…}}` → `checkout` = `0NaN-aN-aN`; `PATCH` chỉ `checkout` → `checkin` = `0NaN-aN-aN` (2/2 mỗi chiều) |
| BUG-B6 | ✅ verified | 3 booking `checkout` E−1, E, E+1. `checkout=E` trả **{E−1, E}**, không có E+1 (≤ thay vì ≥), 2/2 (năm 2047, 2048), cả khi lọc riêng và khi kèm `firstname`. Danh sách không lọc tên: 2.773 / 3.120 phần tử |
| BUG-B7 | ✅ verified | 3 booking `checkin` D−1, D, D+1. `checkin=D` chỉ trả **D+1** (D bị loại), 2/2, cả khi kèm `firstname` |
| BUG-B11 | ✅ verified, **sửa chi tiết** (A3) | X, Y đều của mình. `PUT` X với body có `"bookingid": Y` và `PATCH` X với `{"lastname":…, "bookingid": Y}`: **405** `Method Not Allowed`, `GET` X → 404, id Y có **2 bản ghi** (`DELETE` Y trả 201 hai lần mới hết; lọc theo `lastname` cũ của Y và `lastname` mới đều ra id Y). `GET` Y trả **bản ghi mới** 4/4 (tài liệu ghi "bản cũ nhất"). PUT 2/2, PATCH 2/2 |

Không kiểm lại (không phải High, ngoài phạm vi giao): BUG-B1, B8, B9, B10, B12 → B17, O-14 (cắt khoảng trắng).

## Checklist (mục 5: Phân tích yêu cầu / thiết kế test)
| Mục | Kết quả | Bằng chứng |
|---|---|---|
| Mọi AC đánh giá testable, từ mơ hồ thành câu hỏi | ✅ Đạt | `spec-review.md` bảng AC: 8 AC + dòng "chung", mỗi ⚠️ có Qn. 6 điểm "Chưa rõ" của ticket đều có câu hỏi (Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q12) |
| Quan sát tách khỏi yêu cầu; hành vi đáng ngờ thành câu hỏi / known-issue | ❌ Chưa đạt | Có mục "Hành vi hiện tại lúc phân tích" tách riêng, tốt. Nhưng "cắt khoảng trắng khi lưu" được chốt "không phải bug" không có câu hỏi, ngược AC-1, và TVP-019 lấy hiện trạng làm expected (B1); `additionalneeds: 42` lưu thành số chưa được phân loại (B3) |
| Viewpoint phủ chức năng, dữ liệu, luồng, phi chức năng; có `out` kèm lý do | ⚠️ Gần đạt | 4 trục đủ, 7 dòng `out` có `source`. Thiếu: body urlencoded, kiểu sai của tham số lọc, phương thức không hỗ trợ, chủ sở hữu booking, escape XML (B2) |
| Luồng chuyển trạng thái | ✅ Đạt | Tạo → đọc → sửa → xóa → xóa lần 2 / sửa sau khi xóa (TVP-032), `POST` 2 lần (TVP-051), `PUT` 2 lần (TVP-052), dữ liệu cũ (TVP-053 `out`) |
| Kiểm soát truy cập | ✅ Đạt | 22 kiểu × 3 method, so cả body trước / sau (O-27). Thiếu viewpoint `out` cho "không có khái niệm chủ sở hữu" (B2 e) |
| Ma trận endpoint × lớp đầu vào × quyền, mọi ô đã thử | ⚠️ Gần đạt | 2 bảng rõ, có mã thật từng ô. Thiếu dòng urlencoded (A1), tham số lọc dạng object (A2); vài ô "lạ" chỉ 1/1 (B4) |
| Câu hỏi có bối cảnh, đề xuất, ảnh hưởng; BR không chứa hành vi chưa xác nhận | ⚠️ Gần đạt | 12 câu đủ cột, đề xuất cụ thể, ghi rõ bug nào giữ bất kể câu trả lời. Q6 lệch với RB-101 (C1); Q11 trùng RB-101 Q6 (C2) |
| Bug thấy sớm ghi vào known-issues kèm mọi biến thể | ❌ Chưa đạt | BUG-B2 thiếu biến thể urlencoded (A1); BUG-B11 sai chi tiết `GET` Y (A3); tham số lọc object (A2) |

## A. Phát hiện mới (đã kiểm chứng trên API thật)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | **BUG-B2 với body urlencoded: không cách nào lưu được "chưa cọc"**. Tài liệu có mục "URLencoded example usage" cho `POST`, `PUT`, `PATCH` (`apidoc.txt` dòng 213, 358, 516) và O-17 ghi urlencoded → 200. Ở định dạng này mọi giá trị là chuỗi, nên `depositpaid=false` luôn thành `true`: client dùng định dạng đã công bố **không thể** tạo booking chưa cọc. O-11 / BUG-B2 chỉ thử JSON với chuỗi `"false"` (client tự gửi sai kiểu), nên ảnh hưởng bị mô tả hẹp hơn thực tế | `POST` urlencoded `firstname=…&depositpaid=false&bookingdates[checkin]=2046-03-01&…` → 200, `GET`: `depositpaid: true`, `totalprice: 120`, ngày đúng (2/2) | 🟠 | Thêm O-xx, ghi vào BUG-B2 là **biến thể** (cùng chỗ ép kiểu, giữ số) và đưa urlencoded lên ví dụ chính; giữ High. Thêm dòng urlencoded vào ma trận Bảng 1. Viewpoint mới (B2 a): body urlencoded `POST` / `PUT` / `PATCH` đọc lại đúng từng trường, có `depositpaid=false` |
| A2 | **Tham số lọc dạng object bị bỏ qua, trả toàn bộ danh sách**: `firstname[$ne]=…`, `firstname[$regex]=^QA-RB102-RE`, `firstname[$eq]=<tên không tồn tại>`, `firstname[$gt]=zzzzzzzz` đều **200** và trả **3.161 → 3.360** id (toàn bộ). Đối chứng `firstname=<tên không tồn tại>` → `[]`. `$eq` với tên không tồn tại cũng trả hết, nên toán tử **không** được thực thi (không phải NoSQL injection khai thác được), mà bộ lọc bị **bỏ âm thầm**. Trái với AC-3 ("trả đúng các booking khớp") và BR-7 ("giá trị lọc sai: lỗi phía client"). Lặp tham số (`firstname=a&firstname=b`, dạng mảng) thì 500 (O-30): cùng chỗ kiểm tham số lọc, 2 triệu chứng khác nhau. RB-101 đã thử `{"$ne": …}` ở body `/auth` (TVP-010) nhưng RB-102 chưa áp cho bộ lọc (bài học L10: cùng kiểu tấn công ở endpoint khác) | 4 truy vấn × 1 lần, cùng kết quả "trả hết"; đối chứng 1 lần | 🟠 | Thêm O-xx. Ghi là **biến thể BUG-B8** (cùng chỗ kiểm tham số lọc) và đổi tiêu đề BUG-B8 thành "tham số lọc không hợp lệ không bị từ chối (500 hoặc bỏ qua bộ lọc)", hoặc cấp số mới "cùng kiểu BUG-B8" nếu HITL #1 muốn tách theo triệu chứng; mức đề xuất Low → Medium (danh sách vốn công khai, nhưng client tưởng đã lọc). Viewpoint `non-functional` (bảo mật / nhầm kiểu): object, mảng, toán tử `$ne` / `$gt` / `$regex` trên cả 4 tham số lọc → 4xx hoặc `[]`, không trả toàn bộ, không 5xx |
| A3 | **BUG-B11: `GET` Y trả bản ghi mới, không phải "bản cũ nhất"**. Reviewer 4/4 lần (`PUT` 2, `PATCH` 2) `GET` Y trả dữ liệu vừa gửi tới X; số bản ghi trùng id Y là **2** mỗi lần (phải `DELETE` 2 lần). O-16 / BUG-B11 ghi "`GET` Y trả bản ghi cũ nhất", "2–3 bản ghi". Bản ghi nào được trả có thể không ổn định → TC không được khẳng định theo bản nào | Xem bảng kiểm chứng ở trên | 🟡 | Sửa O-16, BUG-B11: "`GET` Y trả **một trong** các bản ghi trùng (reviewer: bản mới 4/4)". TVP-027 kiểm: mã 200 (hoặc 400 theo đề xuất), X vẫn 200 với dữ liệu mới, Y giữ nguyên từng trường, lọc theo `lastname` cũ / mới mỗi giá trị ra **đúng 1 id**. Không assert "bản cũ nhất" |

## B. Thiếu sót
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | **"Cắt khoảng trắng đầu cuối khi lưu" bị chốt "không phải bug" mà không có oracle**. AC-1 ghi rõ "`booking` trả về giống **từng trường** đã gửi"; `"  Pad  "` → `"Pad"` là server tự sửa dữ liệu của client. Lý do "cùng hướng với knowledge-base 'cắt khoảng trắng'" không đứng: knowledge-base chỉ nói cắt **để kiểm ô bắt buộc** (SD-103) và username đăng nhập (SD-101), không nói **lưu** giá trị đã cắt. `spec-review.md` lại để điểm này trong "Hành vi hiện tại… chờ HITL #1" nhưng không có câu hỏi nào; TVP-019 lấy hiện trạng làm expected ("khoảng trắng đầu cuối được cắt (hành vi hiện tại, ghi nhận)") (§3.2: oracle không lấy từ hành vi sản phẩm; bài học L12) | `known-issues.md` mục "Điều đã kiểm và không phải bug" ý 3; `spec-review.md` đoạn "Hành vi hiện tại"; `viewpoint.csv` TVP-019; `requirement.md` AC-1 | 🟠 | Thêm câu hỏi (hoặc ý (e) của Q1): "Server có được cắt khoảng trắng đầu cuối khi **lưu**?" Đề xuất: **lưu nguyên văn** theo AC-1 (cắt chỉ để kiểm rỗng); nếu PO đồng ý thì thành bug Low. TVP-019 bỏ phần "được cắt", expected theo câu trả lời |
| B2 | **Thiếu viewpoint theo các góc nhìn test API**: (a) **body urlencoded** (định dạng thứ 3 tài liệu công bố cho `POST` / `PUT` / `PATCH`; không có dòng `in` hay `out`) (A1); (b) **kiểu sai của tham số lọc** (object, mảng, toán tử) (A2); (c) **phương thức không hỗ trợ** trên đường dẫn booking (`DELETE /booking`, `PUT /booking`, `POST /booking/<id>`, `HEAD`/`OPTIONS`): RB-101 có viewpoint tương ứng (TVP-018), RB-102 không; (d) **escape XML**: `Accept: application/xml` với `firstname` chứa `<`, `&`, `]]>` có ra XML hợp lệ không (TVP-046 chỉ dùng dữ liệu thường) ❓ reviewer chưa thử; (e) **chủ sở hữu booking** (góc IDOR): mọi token hợp lệ sửa / xóa được **mọi** booking; ticket không có khái niệm chủ sở hữu nên cần ít nhất 1 dòng `out` kèm lý do để người đọc biết đã cân nhắc | `viewpoint.csv`; `apidoc.txt` dòng 213, 358, 516; `qa-runs/restful-booker-auth-api/viewpoint.csv` TVP-010, TVP-018 | 🟠 | Thêm TVP cho (a), (b) `in`; (c) `in` mức low (kiểm 4xx, không 5xx, không đổi dữ liệu); (d) `in` mức low, kiểm XML phân tích được và đọc ra đúng chuỗi; (e) `out` với lý do "không có mô hình chủ sở hữu, AC-7 chỉ đòi token hợp lệ" |
| B3 | **`additionalneeds` sai kiểu chưa được phân loại**: O-09 ghi `additionalneeds: 42` → 200 lưu **số** 42, `null` → lưu `null`, nhưng không có ở known-issues (bug / không phải bug), không có câu hỏi, không có viewpoint (TVP-009 chỉ nói trường bắt buộc). Tài liệu ghi `additionalneeds` là String: thiếu một phân vùng không hợp lệ của trường tùy chọn | `spec-review.md` O-09; `viewpoint.csv` TVP-007, TVP-009 | 🟡 | Thêm vào Q1 hoặc Q2 (đề xuất: sai kiểu → 400, `null` = không có); viewpoint EP cho trường tùy chọn: chuỗi (hợp lệ), không gửi, `null`, số, object |
| B4 | **Một số quan sát lạ chỉ 1/1** dù spec ghi "quan sát lạ đã chạy lại ≥ 2 lần": O-06 `PUT` / `PATCH` / `DELETE` (BUG-B14), O-11 `PUT` / `PATCH` (BUG-B2; reviewer đã bù: `PUT` 2/2, `PATCH` 1 lần có kết luận), O-13 `POST`, O-19 urlencoded (BUG-B9) | `spec-review.md` O-06, O-11, O-13, O-19 | 🟡 | Chạy lại các ô này lần 2 (vài request, booking của mình), hoặc ghi rõ "1/1, chưa lặp" trong cột Ghi chú và ma trận |

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | **Cùng mẫu tài liệu, hai feature kết luận ngược nhau**. `DELETE` và `GET /ping` có **đúng cùng mẫu** trong tài liệu: "Success 200 … Default HTTP 201 response … `HTTP/1.1 201 Created`". RB-102 Q6 đề xuất **chấp nhận 201** làm hợp đồng ("theo ví dụ của tài liệu chính thức"), RB-101 ghi `GET /ping` 201 là **BUG-A3** ("`201` sai ngữ nghĩa, lệch tài liệu Success 200"). Người duyệt HITL #1 sẽ nhận 2 đề xuất trái nhau cho cùng một câu | `apidoc.txt` dòng 710–717 (DELETE) và 728–735 (Ping); `q-and-a.md` Q6; `qa-runs/restful-booker-auth-api/known-issues.md` BUG-A3 | 🟠 | Thống nhất một quy tắc cho cả 2 feature trước HITL #1 và hỏi chung một lần (vd "mã thành công lệch giữa tiêu đề 'Success 200' và ví dụ '201' của tài liệu: theo ví dụ hay theo ngữ nghĩa HTTP?"). Gợi ý: theo ví dụ + dòng "Default HTTP 201 response" (mô tả cụ thể hơn tiêu đề chung), 201 là hợp đồng, IMP cho cả hai; khi đó RB-101 bỏ BUG-A3, hoặc ngược lại cả hai là bug Low |
| C2 | **Q11 trùng câu hỏi của RB-101**: RB-101 Q6 đã hỏi hạn token và "token cũ vẫn dùng được"; RB-101 `known-issues.md` đã ghi "Token cũ vẫn dùng được: ticket không đòi". RB-102 mở thêm Q11 cho cùng điểm | `q-and-a.md` Q11; `qa-runs/restful-booker-auth-api/q-and-a.md` Q6 | 🟡 | Đổi Q11 thành tham chiếu "theo RB-101 Q6" (không tính vào số câu Open của RB-102), giữ TVP-037 `out` |
| C3 | **Đếm sai số giá trị của một booking**: "8 giá trị (5 trường cấp 1 + `additionalneeds` + 2 trường con)" nhưng giá trị lá thật là **7** (`firstname`, `lastname`, `totalprice`, `depositpaid`, `checkin`, `checkout`, `additionalneeds`); chính TVP-001 ghi "8 giá trị" rồi liệt kê 7 tên. Kéo theo "7 giá trị còn lại giữ nguyên" (O-22, TVP-028) phải là **6** | `spec-review.md` BR-1, O-01, O-02, O-22; `viewpoint.csv` TVP-001, TVP-002, TVP-023, TVP-028; `known-issues.md` lưu ý 5 | 🟡 | Sửa thành 7 / 6 ở mọi chỗ (test-impl sẽ chép số này vào expected) |
| C4 | **Quy tắc biến thể áp khác RB-101**: BUG-B1 gộp "không có / sai `Content-Type` → 500" (lớp đọc body, chạy **trước** xử lý booking) với "thiếu trường → 500" (lớp kiểm dữ liệu booking). RB-101 tách đúng loại này: "BUG-A2 không là biến thể BUG-A1: lỗi do lớp đọc body… chỗ sửa khác" | `known-issues.md` header và BUG-B1 ý (4); `qa-runs/restful-booker-auth-api/known-issues.md` dòng 10 | 🟡 | Tách ý (4) thành số mới "cùng kiểu BUG-B1" (Medium), viewpoint TVP-048 gắn số đó; hoặc ghi lý do vì sao ở RB-102 coi là cùng chỗ sửa. Hai feature phải dùng cùng một lập luận |
| C5 | **IMP-09 (`X-Powered-By`) trùng RB-101 IMP-02** | `improvements.md` IMP-09; `qa-runs/restful-booker-auth-api/improvements.md` IMP-02 | 🟡 | Ghi "cùng đề xuất với RB-101 IMP-02" để PO thấy một mục, không phải hai |

## D. Sai kỹ thuật / sai chuẩn
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | **Phân vùng hợp lệ bị gộp chung với bug đã biết → nguy cơ che lỗi**. TVP-013 gộp "`true` / `false` đọc lại đúng" (hợp lệ, phải xanh) với chuỗi `"false"` (BUG-B2, `test.fail()`); TVP-011 gộp số thập phân (BUG-B3) mà không có phân vùng "số nguyên đọc lại đúng" cho `PUT` / `PATCH`; TVP-014 tương tự với ngày hợp lệ ở `PATCH`. Nếu test-impl viết 1 TC cho cả viewpoint thì một hồi quy ở phân vùng hợp lệ (vd `false` boolean cũng thành `true`) sẽ bị `test.fail()` nuốt mất (góc "Che giấu", EP: mỗi phân vùng một đại diện) | `viewpoint.csv` TVP-011, TVP-013, TVP-014 | 🟡 | Ghi rõ trong mô tả: phân vùng hợp lệ (`depositpaid` `false` / `true` boolean, giá nguyên, ngày hợp lệ) qua **cả `POST`, `PUT`, `PATCH`** là TC dương tính riêng; phân vùng lỗi mỗi giá trị một TC / một bước có thông báo riêng (như lưu ý 6 đã làm cho TVP-006) |
| D2 | **BVA chưa đủ cho trường số và ngày**: `totalprice` có 0, 1, âm, 1e20 nhưng thiếu số nguyên lớn mất chính xác (2^53 + 1), số có > 2 chữ số lẻ (`0.005`), `-0`; ngày thiếu biên năm (`0001-01-01`, `9999-12-31`, `10000-01-01`) và 31/04 (BUG-B4 cuộn ngày có thể có thêm biến thể) | `viewpoint.csv` TVP-012, TVP-014, TVP-016 | 🟡 | Bổ sung giá trị vào TVP-012 / TVP-016 (kết quả theo Q2 / Q3); không cần viewpoint mới |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | **Lưu ý cho bước sau chưa đủ an toàn cho dữ liệu người khác** ở test BUG-B11. Dữ liệu bị đặt lại thì id bắt đầu lại từ 1 (O-04): nếu đặt lại xảy ra giữa lúc tạo Y và lúc `PUT` X kèm `"bookingid": Y`, id Y có thể đã là booking **của người khác**, đúng tình huống đã xảy ra với `bookingid: 1` ở phiên khám phá. Lưu ý 2 chỉ dặn "chỉ dùng 2 booking của mình" và kiểm `firstname` khi **xóa** | `known-issues.md` lưu ý 1, 2; `spec-review.md` O-04, O-16 | 🟠 | Thêm vào lưu ý 2: **ngay trước** request có `bookingid` trong body, `GET` X và `GET` Y, chỉ gửi khi cả hai có `firstname` / `lastname` của lần chạy; nếu không thì dừng test và đánh dấu "dữ liệu bị đặt lại" (không gửi) |
| E2 | Chiến lược dữ liệu (Q12, lưu ý 1, 3, 8) hợp lý nhưng có 3 chỗ nên chỉnh: (1) lọc tên là **khớp chính xác** (O-30) nên `firstname` = `QA-RB102-<mã lần chạy>-<TC>` khiến dọn dẹp phải nhớ từng tên; dùng **`firstname` cố định theo lần chạy** + `lastname` = TC thì một truy vấn `GET /booking?firstname=…` tìm được mọi booking sót (kể cả booking "ẩn" của BUG-B9 và bản trùng của BUG-B11), reviewer đã dùng cách này; (2) "cho phép retry 1 lần" nếu đặt ở cấu hình chung sẽ làm mọi test được chạy lại, che test chập chờn thật; nên phát hiện đặt lại có chủ đích (booking vừa tạo trả 404 ở bước chuẩn bị → ghi annotation "môi trường bị đặt lại", retry chỉ cho trường hợp đó); (3) Heroku có thể ngủ / trả 503 khi tải cao: đặt thời gian chờ request đủ cho lần gọi đầu và phân loại 503 là lỗi môi trường, không phải bug | `known-issues.md` lưu ý 1, 3, 8; `q-and-a.md` Q12 | 🟡 | Sửa đề xuất Q12 và lưu ý 1, 3, 8 theo 3 ý trên |
| E3 | Sự cố `bookingid: 1` ở phiên khám phá đã được ghi minh bạch (O-16) và tự hết khi dữ liệu bị đặt lại, nhưng chưa thành quy tắc cho lần sau | `spec-review.md` O-16 | 🟡 | Thêm vào checklist test-design (và bài học qa-reviewer, đề xuất **L17**): "Hệ thống dùng chung: trường định danh (`id`, `bookingid`, `owner`…) trong body hay URL **chỉ** thử với đối tượng của mình, kiểm chủ sở hữu ngay trước request" |
| E4 | `requirement/apidoc.txt` (của cả RB-101 và RB-102, chưa commit) chứa nguyên văn mật khẩu mặc định và chuỗi `Basic` đã mã hóa của tài liệu công khai. 5 file đầu ra đã sạch (reviewer quét: không có mật khẩu, chuỗi `Basic`, đường dẫn máy, tên người dùng), nhưng bước quét trước khi commit sẽ báo 2 file này | `requirement/apidoc.txt` dòng 18, 41, 404, 555, 700 | 🟡 | Trước khi commit: thay bằng `<giá trị công khai trong tài liệu>` (giữ link tài liệu gốc), hoặc ghi rõ ngoại lệ "tài khoản demo công khai" trong commit message |

## Câu hỏi đề xuất thêm / sửa cho HITL #1
| # | Loại | Đề xuất |
|---|---|---|
| Q1 (sửa) | Giữ Blocking | Thêm (e): server có được **cắt khoảng trắng** khi lưu? Đề xuất lưu nguyên văn theo AC-1 (B1). Thêm `additionalneeds` sai kiểu / `null` (B3) |
| Q2 (sửa) | Giữ Blocking | Context thêm: body urlencoded `depositpaid=false` luôn lưu `true` (A1) |
| Q6 (sửa) | Giữ Blocking, **hỏi chung với RB-101** | Một quy tắc cho mẫu "Success 200 / Default HTTP 201 response" của `DELETE` và `GET /ping` (C1) |
| Q7 (sửa) | Giữ Blocking | Thêm (f): tham số lọc dạng object / mảng / toán tử → 400 hay `[]`? Hiện trả **toàn bộ** (object) hoặc 500 (mảng) (A2) |
| Q11 (sửa) | Chuyển thành tham chiếu | "Theo RB-101 Q6", không tính là câu Open của RB-102 (C2) |
| Q12 (sửa) | Giữ Non-blocking | Đề xuất `firstname` cố định theo lần chạy, kiểm chủ sở hữu ngay trước request có `bookingid`, retry có chủ đích (E1, E2) |

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)
1. 🟠 A1: thêm O-xx urlencoded, biến thể BUG-B2 (urlencoded lên ví dụ chính), dòng ma trận, viewpoint body urlencoded.
2. 🟠 A2 + B2 (b): O-xx tham số lọc object; biến thể BUG-B8 (hoặc số mới, HITL #1 chốt); viewpoint nhầm kiểu / toán tử trên 4 tham số lọc; Q7 (f).
3. 🟠 B1: câu hỏi "cắt khoảng trắng khi lưu"; bỏ hiện trạng khỏi expected của TVP-019; chuyển dòng khỏi mục "không phải bug".
4. 🟠 B2 (a, c, d, e): viewpoint body urlencoded, phương thức không hỗ trợ, escape XML, dòng `out` "không có chủ sở hữu".
5. 🟠 C1: thống nhất với RB-101 quy tắc mã 201 trước HITL #1.
6. 🟠 E1: lưu ý 2 thêm bước kiểm chủ sở hữu X, Y ngay trước request có `bookingid`.
7. 🟡 A3: sửa O-16 / BUG-B11 / TVP-027 (bản ghi trả về không xác định, đếm 1 id mỗi tên).
8. 🟡 B3, B4, C2 → C5, D1, D2: phân loại `additionalneeds` sai kiểu; chạy lại ô 1/1; Q11 tham chiếu RB-101; sửa 8 → 7 / 7 → 6 giá trị; tách ý Content-Type của BUG-B1 theo cùng lập luận RB-101; IMP-09 tham chiếu RB-101 IMP-02; tách phân vùng hợp lệ khỏi viewpoint có bug; bổ sung giá trị biên.
9. 🟡 E2, E3, E4: chỉnh chiến lược dữ liệu (tên cố định, retry có chủ đích, 503 / ngủ máy); thêm L17; xử lý mật khẩu công khai trong `apidoc.txt` trước commit.

## Xử lý sau review
| # | Xử lý |
|---|---|
| A1 | ✅ Tự chạy lại urlencoded `depositpaid=false`: `POST` 2/2, `PUT` 2/2, `PATCH` 2/2 đều lưu `true` → thêm **O-37**; BUG-B2 viết lại, urlencoded là ví dụ chính, giữ High (biến thể cùng chỗ ép kiểu); ma trận Bảng 1 thêm dòng "Body urlencoded"; viewpoint mới **TVP-059**; Q2 thêm context |
| A2 | ✅ Tự kiểm 4 tham số (`firstname[$ne]`, `firstname[$eq]`, `lastname[$gt]`, `checkin[$gt]`) → trả toàn bộ, đối chứng `[]` → thêm **O-38**; **biến thể BUG-B8** (cùng chỗ kiểm tham số lọc), đổi tiêu đề "tham số lọc không hợp lệ không bị từ chối (500 hoặc bỏ qua bộ lọc)", Medium; ma trận thêm dòng; viewpoint mới **TVP-060**; Q7 thêm (f); TVP-045 trỏ sang TVP-060 |
| A3 | ✅ Sửa O-16, BUG-B11: `GET` Y trả **một trong** các bản ghi trùng (bản mới 6/6 khi Y của mình, bản gốc khi Y = 1), không xác định; mỗi lần chuyển thêm 1 bản ghi. TVP-027 viết lại: 200 (hoặc 400), X vẫn 200, Y giữ nguyên, lọc `lastname` cũ / mới ra đúng 1 id, không assert bản nào |
| B1 | ✅ Thêm Q1 (e) "server có được cắt khoảng trắng khi lưu", đề xuất lưu nguyên văn theo AC-1 → **BUG-B19** (Low, chờ Q1 e); bỏ dòng khỏi mục "không phải bug"; TVP-019 bỏ hiện trạng khỏi expected; O-14, AC-1, BR-5, đoạn "Hành vi hiện tại", ma trận cập nhật |
| B2 | ✅ (a) TVP-059 urlencoded; (b) TVP-060 tham số lọc object / mảng / toán tử; (c) tự thử `DELETE` / `PUT` / `PATCH /booking`, `POST /booking/<id>` → 404, `HEAD` 200, `OPTIONS` 200 `Allow` (**O-42**) → **TVP-061** (`in`, low) + IMP-13 (405 kèm `Allow`); (d) tự thử XML escape `<`, `&`, `]]>`, nháy → escape đúng (**O-41**) → **TVP-062** (`in`, low); (e) **TVP-063** `out` "không có mô hình chủ sở hữu, AC-7 chỉ đòi token hợp lệ" |
| B3 | ✅ Tự thử `additionalneeds` object / mảng / boolean → 200 lưu nguyên kiểu (**O-40**); đưa vào Q1 (f) (đề xuất sai kiểu → 400, `null` = không có), BUG-B15 mở rộng thành "trường chuỗi nhận giá trị rỗng / `null` / sai kiểu"; viewpoint EP mới **TVP-064** |
| B4 | ✅ Chạy lại lần 2 trên booking của mình: O-06 `PUT` / `PATCH` / `DELETE` 3/3; O-11 `PATCH` `"false"` trên booking đang `false` 2/2 (`PUT` dùng 2/2 của reviewer); O-13 `POST` 3/3; O-19 urlencoded 3/3. Cập nhật số lần ở O-xx, BUG-B2, B9, B14, B16 |
| C1 | ✅ Theo quyết định orchestrator (quy tắc chung RB-101 / RB-102): 201 là **hợp đồng tài liệu** (ví dụ `201` + "Default HTTP 201 response"), tiêu đề "Success 200" là lỗi tài liệu (IMP-10). Q6 chuyển thành dòng **tham chiếu** (không hỏi PO); AC-6, BR-10, TVP-031, IMP-03, mục "không phải bug" cập nhật. RB-101 sửa phía mình theo cùng quy tắc |
| C2 | ✅ Q11 chuyển thành dòng tham chiếu "theo RB-101 Q6", không tính là Open; TVP-037 nguồn "RB-101 TVP-026 (RB-101 Q6)"; v20 ở Bảng 2 và O-27 chỉ trỏ RB-101 TVP-026 |
| C3 | ✅ Sửa thành **7 giá trị** / **6 giá trị còn lại** ở `spec-review.md` (thêm định nghĩa 7 giá trị lá, BR-1, O-01, O-02, O-22), `viewpoint.csv` (TVP-001, 002, 023, 028), `known-issues.md` lưu ý 5 |
| C4 | ✅ Theo quyết định orchestrator (tách theo chỗ sửa, cùng lập luận RB-101): BUG-B1 chỉ còn **lớp kiểm trường** (thiếu trường, `null`, `{}`, `[]`, sai cấu trúc); số mới **BUG-B18** cho **lớp đọc body / `Content-Type`** (không có / `text/plain` / `application/xml`, body không phải JSON). TVP-008, TVP-048, Q9 (b), ma trận, IMP-11 cập nhật |
| C5 | ✅ IMP-09 ghi "cùng đề xuất với RB-101 IMP-02", nguồn RB-101 IMP-02 |
| D1 | ✅ Thêm **TVP-058** (phân vùng hợp lệ `depositpaid` `true` / `false` boolean, giá nguyên, ngày hợp lệ qua `POST`, `PUT`, `PATCH`, TC dương tính riêng); TVP-011, 013, 014 chỉ còn phân vùng lỗi, mỗi giá trị một bước; lưu ý 6 bổ sung |
| D2 | ✅ Tự thử: 2^53 + 1 → 2^53, `0.005` → `0`, `-0` → `0`; `0001-01-01`, `9999-12-31` đúng; `10000-01-01` → `0000-01-01`; `2046-04-31` → `2046-05-01` (**O-39**). Bổ sung vào TVP-012, TVP-014, TVP-016; BUG-B3, BUG-B4 thêm biến thể; Q2 (e), Q3 (d) |
| E1 | ✅ Lưu ý 2 thêm: ngay trước request có `bookingid`, `GET` X và Y, chỉ gửi khi cả hai có `firstname` / `lastname` của lần chạy, nếu không thì không gửi và đánh dấu "dữ liệu bị đặt lại"; Q12 (6) |
| E2 | ✅ Theo chiến lược chung của orchestrator (cùng chữ với RB-101): không `retries`; phát hiện đặt lại khi đủ 3 dấu hiệu (404 booking của test, token mới nhận 405 ở `PATCH /booking/999999999`, cửa sổ x0:50 → x1:30 quanh phút x1 UTC) → làm lại chuẩn bị 1 lần + annotation `env-reset`, lần 2 fail; không token trong `beforeAll`; dọn dẹp chấp nhận 403 / 404; Heroku 503 = lỗi môi trường; `firstname` cố định theo lần chạy + `lastname` = TC. Cập nhật lưu ý 1, Q12, TVP-057, Dependencies |
| E3 | ✅ phần test-design: thêm lưu ý 8 "trường định danh trên hệ thống dùng chung chỉ thử với đối tượng của mình, kiểm chủ sở hữu ngay trước request". Bài học **L17** trong `qa-reviewer.md` do orchestrator tự thêm (không sửa ở bước này) |
| E4 | ✅ Theo quyết định orchestrator: giữ `apidoc.txt` **nguyên văn** tài liệu chính thức; thêm 1 dòng đầu `requirement.md`: `apidoc.txt` là bản sao nguyên văn tài liệu công khai, có thông tin đăng nhập demo công khai; test đọc mật khẩu từ biến môi trường. 5 file đầu ra quét lại: sạch |

Lần bổ sung sau review: ~140 request, `firstname` cố định theo lần chạy, 23 booking tạo ra đã xóa hết (một truy vấn lọc → `[]`). Số liệu sau sửa: O-01 → O-43 (43); `viewpoint.csv` 64 dòng (56 `in` / 8 `out`); `q-and-a.md` 12 dòng = 10 Open (7 blocking, 3 non-blocking) + 2 tham chiếu (Q6, Q11); `known-issues.md` 19 bug BUG-B1 → BUG-B19; `improvements.md` 13 mục.

## Kiểm lại lượt 2
- **Ngày**: 2026-11-26 · **Cách kiểm**: so nội dung 5 file hiện tại với từng phát hiện (file mới, chưa track nên so nội dung, không dùng `git diff`); tự đếm lại bằng script đọc CSV; kiểm trực tiếp trên API 9 request (2 booking `firstname` = `QA-RB102-REV2`, đã xóa, lọc lại → `[]`).
- **Tự đếm lại**: O-01 → O-43 (43) ✅; `viewpoint.csv` 64 dòng, đủ 8 cột, id không trùng, **56 `in` / 8 `out`** ✅; `q-and-a.md` 12 dòng: 7 blocking (Q1, Q2, Q3, Q4, Q5, Q7, Q8) + 3 non-blocking (Q9, Q10, Q12) + 2 tham chiếu (Q6, Q11), dòng tổng hợp khớp ✅; `known-issues.md` 19 bug BUG-B1 → BUG-B19, BUG-B18 → TVP-008 / 048, BUG-B19 → TVP-019 ✅; `improvements.md` 13 mục ✅.
- **Kiểm trên API (2/2)**: `totalprice: 0.005` → `0`; `checkin: "10000-01-01"` → `"0000-01-01"`; `checkout: "2046-04-31"` → `"2046-05-01"`; `Accept: application/xml` với `a<b & c]]>"d'` → `a&lt;b &amp; c]]&gt;"d'` (escape đúng); `depositpaid: false` (boolean) đọc lại `false` (phân vùng hợp lệ của TVP-058 xanh). Khớp O-39, O-41.

| # | Kết luận | Bằng chứng |
|---|---|---|
| A1 | ✅ | O-37 (`POST` / `PUT` / `PATCH` urlencoded), BUG-B2 ví dụ chính urlencoded, giữ High, biến thể cùng chỗ ép kiểu; TVP-059 có `depositpaid=false` |
| A2 | ✅ | O-38 (4 tham số, đối chứng `[]`), BUG-B8 đổi tiêu đề, gộp 3 triệu chứng theo chỗ sửa, Medium; TVP-060 phủ cả 4 tham số; Q7 (f) |
| A3 | ✅ | O-16 "một trong các bản ghi trùng", không xác định; TVP-027 không assert bản nào, lọc `lastname` ra đúng 1 id; lưu ý 2 "không khẳng định `GET` Y trả bản ghi nào" |
| B1 | ✅ | Q1 (e), BUG-B19 (Low, chờ Q1 e), TVP-019 "không lấy hành vi hiện tại làm expected"; dòng đã rời mục "không phải bug" |
| B2 | ✅ | TVP-059 → TVP-063 đủ (a) → (e); O-41, O-42 có số liệu thật; IMP-13. Ghi chú nhỏ ở R2 |
| B3 | ✅ | O-40, Q1 (f), BUG-B15 mở rộng, TVP-064 đủ 7 phân vùng |
| B4 | ✅ | O-06, O-11, O-13, O-19 cập nhật số lần (reviewer không chạy lại; `PATCH` `"false"` từ trạng thái `false` khớp lần chạy có kết luận của reviewer) |
| C1 | ✅ | Quy tắc chung 201 = hợp đồng tài liệu, Q6 thành tham chiếu, TVP-031 expected 201, IMP-10 ghi lỗi tiêu đề. Nhất quán với quyết định orchestrator (RB-101 cùng quy tắc) |
| C2 | ✅ | Q11 tham chiếu RB-101 Q6, không tính Open; v20 chỉ trỏ RB-101 TVP-026 |
| C3 | ✅ | 7 / 6 giá trị ở BR-1, O-01, O-02, O-22, TVP-001 / 002 / 023 / 028, lưu ý 5 |
| C4 | ✅ | BUG-B18 tách lớp đọc body / `Content-Type`, lập luận giống RB-101 (BUG-A2); `""` với `application/json` chuyển sang B18, `{}` / `[]` ở B1: hợp lý (JSON hợp lệ nhưng thiếu trường) |
| C5 | ✅ | IMP-09 tham chiếu RB-101 IMP-02 |
| D1 | ✅ | TVP-058 phân vùng hợp lệ riêng; TVP-011 / 013 / 014 chỉ còn phân vùng lỗi, mỗi giá trị một bước; lưu ý 6 |
| D2 | ✅ | O-39, BUG-B3 / B4 thêm biến thể (reviewer tái hiện 2/2), 2^53 + 1 để Q2 (đúng: giới hạn số JSON, không tự chấm bug) |
| E1 | ✅ | Lưu ý 2: `GET` X và Y ngay trước request, không gửi nếu không phải của lần chạy; TVP-027 ghi kiểm chủ sở hữu |
| E2 | ✅ | Lưu ý 1 theo chiến lược chung (không `retries`, 3 dấu hiệu, làm lại 1 lần + `env-reset`, 503 = môi trường, `firstname` theo lần chạy). Ghi chú ở R1 |
| E3 | ✅ | Lưu ý 8; L17 do orchestrator thêm |
| E4 | ✅ | `requirement.md` có lưu ý bảo mật về `apidoc.txt`; quét lại 5 file đầu ra + `requirement.md`: không có mật khẩu, chuỗi `Basic`, đường dẫn máy, tên người dùng |

**Ghi chú mới (🟡, không chặn HITL #1)**
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| R1 | Dấu hiệu (b) của chiến lược đặt lại ("token mới gọi `PATCH /booking/999999999` nhận **405**") **phụ thuộc BUG-B12**: 405 là hành vi hiện tại cho id không tồn tại (O-25), Q5 đề xuất 404. Nếu PO chốt Q5 = 404 và lỗi được sửa, dấu hiệu (b) không bao giờ đúng → không bao giờ nhận ra đặt lại, test fail thay vì làm lại chuẩn bị. Dấu hiệu (b) thực chất chỉ chứng minh "token còn hợp lệ" | `known-issues.md` lưu ý 1 (b); O-25; Q5 | 🟡 | Đổi (b) thành "token mới **không** bị 403 (405 hoặc 404)". Quy tắc chung nên orchestrator sửa cùng lúc ở RB-101 |
| R2 | TVP-061 mô tả `DELETE` / `PUT` / `PATCH` trên `/booking` và `POST` trên `/booking/:id`, nhưng cột `screen` ghi `POST /booking + DELETE /booking/:id`, còn O-42 ghi `GET /booking (đường dẫn) + GET /booking/:id (đường dẫn)`: hai file gán khác nhau cho cùng một kiểm tra | `viewpoint.csv` TVP-061; `spec-review.md` O-42 | 🟡 | Chọn một cách gán (đề xuất `GET /booking + GET /booking/:id`, tức theo đường dẫn) và dùng giống nhau ở cả hai file |

**Kết luận lượt 2: ✅ Đạt, sang được HITL #1.** Cả 18 phát hiện đã xử lý đủ mọi chỗ liên quan, số liệu tự đếm khớp, các quan sát mới mình chọn kiểm lại đều đúng trên API. R1, R2 là ghi chú nhỏ, có thể sửa cùng lúc chốt câu trả lời HITL #1.

## Xử lý sau lượt 2
| # | Xử lý |
|---|---|
| R1 | ✅ (orchestrator) Dấu hiệu (b) đổi thành "token mới gọi `PATCH /booking/999999999` **không bị 403**" (không dựa vào `405` của BUG-B12) ở `known-issues.md`, `q-and-a.md` Q12 của RB-102 **và** `known-issues.md`, `q-and-a.md` Q6 của RB-101 |
| R2 | ✅ (orchestrator) TVP-061 cột `screen` = `GET /booking + GET /booking/:id`, khớp cột Endpoint của O-42 (đường dẫn bị gọi sai phương thức) |
