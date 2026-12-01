# Review: test-impl, restful-booker-booking-api (RB-102)

Biên bản review bước test-impl của RB-102, trước HITL #2.

- **Ngày**: 2026-11-26 · **Reviewer**: qa-reviewer (vai QC Lead, theo ISTQB)
- **Phạm vi**: `test-cases.csv` (70 TC), `test-data.md`, phần áp dụng HITL #1
- **Kết luận**: **Cần sửa trước HITL #2** · 1 Critical · 2 Major · 6 Minor
- **Nguồn**: requirement (8 AC), Q1 → Q12, `review-test-design.md`, RB-101 · API thật (15 request)

## Tóm tắt
Kết luận: ⚠️ **Cần sửa trước HITL #2** (1 🔴 sửa ở cách viết TC, không phải làm lại)

1 🔴 · 2 🟠 · 6 🟡. Bộ TC kỹ, truy vết đủ hai chiều, expected theo đúng quyết định HITL #1 (400 / 404 / 406 / 415, 201, 403, lưu nguyên văn), oracle "giống hệt mốc" (chuỗi byte) cho mọi thao tác bị từ chối, an toàn dữ liệu dùng chung làm cẩn thận (kiểm chủ sở hữu trước mọi request ghi, BUG-51 chỉ trên 2 booking của test, dọn booking ẩn của BUG-49). Vấn đề chính: **chưa TC nào áp cổng của L18**: nhiều TC bug chứa phần **đang đúng** (không tạo booking, `PUT` `null` → 400) sẽ bị `test.fail()` nuốt (D1, A1); **lưới dọn dẹp cuối (TC-070) bỏ sót** booking có `firstname` biến thể vì bộ lọc khớp chính xác (B1).

## Phạm vi và cách kiểm
- **Phạm vi**: `test-cases.csv` (70 TC, 16 cột, cả 70 `draft`), `test-data.md` (TD-01 → TD-28, MSG-01 → MSG-13, bảng ước lượng request), phần áp dụng HITL #1 trong `q-and-a.md`, `known-issues.md` (bảng "Số tạm → số chính thức", cột TC), `spec-review.md` (O-44), `viewpoint.csv`, `improvements.md`.
- **Nguồn đối chiếu**: `requirement/requirement.md` (8 AC), câu trả lời Q1 → Q12, `reviews/review-test-design.md` (kể cả lượt 2: R1, R2), `CLAUDE.md`, `.claude/agents/qa-reviewer.md` §8 (L12, L15, L17, L18), `qa-runs/restful-booker-auth-api/test-cases.csv` (RB-101), `knowledge-base/q-and-a-archive.md`, `playwright.config.ts`.
- **Cách kiểm**:
  - **Tự đếm lại** bằng script đọc CSV: 70 TC = **34 TC bug** (câu đầu `notes` là "Bug đã biết BUG-xx") + **36 TC dương tính**; 70/70 `automatable`; priority 32 high / 25 medium / 13 low. **56/56** viewpoint `in` có ≥ 1 TC, không TC nào trỏ viewpoint `out` hay viewpoint không tồn tại. AC: AC-1 30 · AC-2 4 · AC-3 11 · AC-4 15 · AC-5 15 · AC-6 7 · AC-7 4 · AC-8 11. **19/19** bug BUG-41 → BUG-59 có TC, RTM đọc đúng câu đầu (vd BUG-42: TC-012, 045, 051, 058). Bảng ước lượng: 7 nhóm cộng 70 TC, ~875 request (cộng lại khớp).
  - **HITL #1**: `q-and-a.md` 10 câu `Answered`, 0 `Open`, 2 dòng tham chiếu; `known-issues.md` có bảng "Số tạm → số chính thức" BUG-B1 → B19 = BUG-41 → BUG-59 (RB-101 dùng BUG-37 → BUG-40), mọi bug "Đã xác nhận (HITL #1, Qn)" kèm expected; không còn `BUG-Bx` ngoài bảng đối chiếu, không còn "chờ Qn" ở 5 file.
  - **Đọc từng TC bug** để xem phần nào **đang đúng** nằm trong TC `test.fail()` (L18), so với quan sát O-xx.
  - **API thật** (script Node `fetch` ngoài repo, booking `firstname` `QA-RB102-REV3` của mình, đã xóa, lọc lại `[]`; **15 request**): `PUT` `totalprice: null` và `PATCH` `totalprice: null`, mỗi cái **2/2**.

## Checklist (mục 5: Test case)
| Mục | Kết quả | Bằng chứng |
|---|---|---|
| Mọi viewpoint `in` có ≥ 1 TC | ✅ Đạt | 56/56 (script đếm). 8 viewpoint `out` không có TC |
| Mọi bug đã biết có TC bắt **mọi biến thể** | ✅ Đạt | 19/19 bug; biến thể đối chiếu từng dòng: BUG-42 JSON / urlencoded / XML × `POST` / `PUT` / `PATCH` (TC-012, 045, 051, 058), BUG-44 8 + 3 giá trị (TC-013, 014) + `PATCH` (TC-052), BUG-48 5 + 7 giá trị (TC-037, 038), BUG-54 4 `GET` + 3 ghi (TC-063), BUG-52 sau khi xóa + id không tồn tại (TC-055, 065) |
| Kỹ thuật ghi đúng, áp dụng đúng | ✅ Đạt | BVA có biên thật (giá 0 / −1 / 0,01 / 0,005; ngày D−1 / D / D+1; năm 0001 / 9999 / 10000); bảng quyết định ở TC-029, TC-036 (TC-036 chọn ngày để kết quả không phụ thuộc BUG-46 / 47: tốt) |
| Expected cụ thể, đo được, theo HITL #1 (L12) | ✅ Đạt (nhỏ: D4) | Mã, header nguyên văn (MSG-10/11), 7 giá trị đúng kiểu ở body **và** `GET`, khóa thừa bị cấm; cột "hiện tại" chỉ để đối chiếu. TC-009 biến thể 2 thiếu "6 giá trị còn lại" (D4) |
| Thao tác bị từ chối / lỗi: không đổi, không tạo | ✅ Đạt | "Giống hệt mốc" (chuỗi body byte-identical, TD-27) ở TC-041, 044 → 046, 050 → 053, 063, 065 → 067, 069; "không tạo" (TD-28) ở 14 TC. Phạm vi S0 / S1 của TD-28 cần ghi rõ (D2) |
| Oracle phân biệt được đúng / sai (L15) | ✅ Đạt | TC-030 có bước đối chứng 0; ma trận quyền 403 **và** body giống hệt mốc, kiểm chủ sở hữu + khôi phục trước mỗi kiểu; TC-054 bước 6 tách "không 2xx" khỏi mã 404 (BUG-52). Riêng TC-069 chấp nhận 403 (D3) |
| `test.fail()` không che phần đang đúng (L18) | ❌ Chưa đạt | 0/70 TC ghi cổng `expect(test.info().errors).toHaveLength(0)`; ít nhất 7 TC bug có phần đang đúng (D1), có 1 phần reviewer đã đo (A1) |
| Dữ liệu dùng chung an toàn (L17) | ⚠️ Gần đạt | BUG-51 chỉ 2 booking của test, `GET` X và Y ngay trước request (TC-064); TC-021 kiểm Y trước `POST` có `bookingid`; id không tồn tại `GET` phải 404 trước khi ghi (TD-21); TC-063 không dùng id 1; TC-062 dọn booking ẩn kể cả khi fail; TC-053 đặt `additionalneeds` để giữ chủ sở hữu khi tên bị ghi hỏng; tiền tố `QA-RB102-<RUN>` không trùng `QA-RB101-`. Thiếu: lưới quét cuối (B1) |
| Chiến lược đặt lại / môi trường | ✅ Đạt | TD-26: 3 dấu hiệu, (b) đã sửa thành "token mới **không bị 403**" (đúng R1 lượt 2), làm lại chuẩn bị 1 lần + `env-reset`, lần 2 thì fail; `retries: 0` riêng cho API (cấu hình chung `retries: process.env.CI ? 2 : 0`, `playwright.config.ts` dòng 21); token không lấy trong `beforeAll`; 503 = lỗi môi trường |
| Dữ liệu đủ, không có mật khẩu thật; priority theo rủi ro | ✅ Đạt | Mật khẩu đọc `RB_ADMIN_*`, chuỗi `Basic` ghép lúc chạy, không ghi token vào log. Tiền / bảo mật / toàn vẹn dữ liệu → high (TC-009, 012, 064, 066 → 068) |

## A. Phát hiện mới (đã kiểm chứng trên API thật)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | **TC-044 biến thể 4 (`PUT` `totalprice: null`) đang ĐÚNG**: trả **400** và booking giữ nguyên. TC-044 là TC `test.fail()` (BUG-43), ghi chú "các biến thể khác chưa quan sát, cùng chỗ ép kiểu": thực tế `PUT` có kiểm trường (như `PUT` thiếu trường → 400, O-08), nên biến thể này sẽ luôn "pass" bên trong một test dự kiến fail; nếu sau này hồi quy thành 200 lưu `null` thì không ai biết (L18). Ngược lại `PATCH` `totalprice: null` → **200, lưu `null`** (bug, đúng như TC-050) | `PUT /booking/X` body đủ trường với `totalprice: null` → 400, `GET` `totalprice` vẫn 150 (2/2). `PATCH` `{"totalprice": null}` → 200, `GET` `null` (2/2) | 🟠 | Chuyển biến thể `null` của `PUT` sang **TC-041** (dương tính "PUT thiếu / sai trường → 400, giữ nguyên"), hoặc để trong TC-044 nhưng **trước cổng** (D1). Ghi O-xx (hoặc bổ sung O-10): "`PUT` `null` → 400 đúng; `PATCH` `null` → 200 lưu `null`". Sửa ghi chú TC-044. Rà các biến thể "chưa quan sát" còn lại: TC-044 `"150"`, `true`; TC-045 `0` (đã có trong O-11) |

## B. Thiếu sót
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | **Lưới dọn dẹp cuối không bắt được hết booking của lần chạy**. TD-26 mục 1 ghi "một truy vấn `GET /booking?firstname=QA-RB102-<RUN>` tìm được mọi booking sót", nhưng bộ lọc tên **khớp chính xác** (O-30, Q7, chính TC-029 bước 3 kiểm điều này). Các booking có `firstname` khác chuỗi đó sẽ không được TC-070 thấy: TD-04 `QA-RB102-<RUN>-moi` (mọi `PUT` hợp lệ: TC-040, 043, 045, 066 → 068…), TC-047 `-patch`, TC-029 C `-khac`, TC-020 (5000 ký tự), TC-031 (`… Nguyễn Văn`), và các biến thể bug **đang tạo booking** với `firstname` rỗng / tab (TC-017 biến thể 1, 4). Nếu dọn dẹp theo id của một TC hỏng giữa chừng, các booking này ở lại máy chủ dùng chung. Ngoài ra TC-070 là "test" phụ thuộc thứ tự (phải chạy cuối) | `test-data.md` TD-02, TD-04, TD-26 mục 1, 6; `test-cases.csv` TC-070, TC-029 | 🟠 | (1) Ghi **sổ id của lần chạy** (mỗi `POST` thành công, mỗi id đọc từ phản hồi lỗi) ra một file tạm; quét cuối = sổ id + các truy vấn khớp chính xác cho **mọi** `firstname` biến thể đã dùng (liệt kê trong TD-26); (2) chuyển TC-070 thành **teardown** của project API (Playwright `teardown` / `globalTeardown`), giữ kết quả "n booking sót" làm annotation; (3) sửa câu "một truy vấn tìm được mọi booking sót" ở TD-26 |

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | **Trùng với RB-101** sau quyết định "RB-102 giữ cả ma trận quyền": RB-101 TC-022 (token `abc123`, token bị sửa → 403, booking không đổi) trùng RB-102 TC-067 v23, v24; RB-101 TC-024 (Cookie nhiều giá trị) trùng TC-068 v06, v07; RB-101 TC-019 → TC-021 (token dùng được cho `PUT` / `PATCH` / `DELETE`) trùng TC-068 v04. Không có lỗ hổng: v20 (token cũ) chỉ ở RB-101 TC-023, RB-102 không có TC token cũ là đúng | `qa-runs/restful-booker-auth-api/test-cases.csv` TC-019 → TC-024; TD-07 | 🟡 | RB-101 (đang sửa test-impl) giữ **một** đối chứng tối thiểu cho AC-3 của mình (TC-019 → TC-021 có thể gộp thành 1 TC dương tính, TC-022 một đối chứng âm), ghi "ma trận đầy đủ: RB-102 TC-066 → TC-068"; bỏ TC-024 hoặc ghi tham chiếu |
| C2 | **Knowledge-base chưa thêm câu trả lời HITL #1** của RB-102 (và RB-101): `knowledge-base/q-and-a-archive.md` không có dòng `restful-booker-*` nào, dù HITL #1 đã xong (bước của orchestrator). Nhiều quy tắc dùng lại được: 201 theo ví dụ tài liệu, tách bug theo lớp, lưu nguyên văn chuỗi, ép kiểu sai là bug bất kể câu trả lời, chiến lược máy chủ dùng chung | `grep restful-booker knowledge-base/q-and-a-archive.md` → 0 | 🟡 | Orchestrator thêm các dòng có giá trị dùng lại (theo `qa-orchestrator.md` mục HITL #1) |

## D. Sai kỹ thuật / sai chuẩn
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | **L18: phần đang đúng nằm trong TC `test.fail()`, chưa TC nào có cổng**. Ghi chú các TC chỉ nói "`expect.soft`, mã trả về và 'không tạo booking' là 2 thông báo riêng": tách thông báo giúp đọc lỗi nhưng **không** ngăn `test.fail()` biến lỗi của phần đang đúng thành "fail như dự kiến". Các TC có phần đang đúng: **TC-004, TC-007** (BUG-41: hiện 500 **không tạo** booking, O-07, O-09: "không tạo" đang đúng); **TC-023** biến thể 1 → 3 (BUG-58: hiện 500 không tạo, "không tạo" đang đúng); **TC-044** biến thể `null` (A1); **TC-065** bước 5 (`PUT` id không tồn tại không tạo booking mới: đang đúng); **TC-048** (BUG-45: trường con được gửi đổi đúng và 5 giá trị còn lại giữ nguyên: đang đúng); **TC-050** bước 3 và **TC-009** biến thể 1 ("6 giá trị còn lại đúng": đang đúng); **TC-062** bước 3 (body không chứa `formurlencoded…` với `Accept: text/plain`: đang đúng). RB-101 cùng lỗi được chấm 🔴 | `test-cases.csv` cột `notes` (0/70 TC có `test.info().errors`); `spec-review.md` O-07, O-09, O-17, O-23; A1 | 🔴 | Với mỗi TC trên, ghi rõ trong bước / ghi chú thứ tự: gửi mọi biến thể → `expect.soft` **phần đang đúng** (không tạo booking, trường khác giữ nguyên, `PUT` `null` → 400…) → **cổng cứng** `expect(test.info().errors).toHaveLength(0)` → `test.fail()` → `expect.soft` **phần bug** (mã 400 / 415 / 404, giá trị lưu đúng). Hoặc tách phần đang đúng thành TC dương tính riêng (như đã làm cho TC-006, 024, 032, 034). Thêm 1 dòng vào `known-issues.md` lưu ý 6 và `test-data.md` TD-28 để script-gen làm theo |
| D2 | **Phạm vi S0 / S1 của TD-28 chưa rõ với TC trộn biến thể tạo được và không tạo được**: TD-28 lấy S0 "đầu TC", S1 "sau các biến thể". TC-009 biến thể 1, 2 **cố ý** tạo booking (99.99, 0.01) rồi biến thể 3 kiểm "không tạo" → S1 \ S0 luôn khác rỗng. Ngược lại ở TC bug nhiều biến thể (TC-013), booking do biến thể trước tạo (bug) sẽ bị quy cho biến thể sau nếu chỉ so cuối TC | `test-data.md` TD-28; TC-009, TC-013 | 🟡 | TD-28: lấy S0 / S1 **quanh từng biến thể** (hoặc loại id trả về của biến thể dự kiến thành công), quy booking mới theo lastname của biến thể |
| D3 | **TC-069 chấp nhận mọi 4xx**: gửi không token nên nếu `DELETE /booking` có thật (route tồn tại, cần quyền) thì nhận **403**, vẫn "đạt"; TC không phân biệt "không có route" với "có route xóa hàng loạt, chỉ đang bị chặn bởi quyền", trong khi đó chính là rủi ro mà TC muốn canh | TC-069 expected "mỗi request trả 4xx (hiện 404; 405 cũng đạt)" | 🟡 | Giữ không gửi token (đồng ý, xem HITL #2 điểm 3) nhưng expected là **404 hoặc 405**; **403** là `expect.soft` fail kèm thông báo "route có thể tồn tại, kiểm tay bằng booking của mình" |
| D4 | So từng trường chưa đều: TC-009 biến thể 2 (0.01) chỉ kiểm `totalprice`, không có "6 giá trị còn lại" như biến thể 1; TC-062 bước 1, 2 không kiểm `Content-Type` của phản hồi 406 (chỉ mã) là đúng theo quyết định HITL #2 điểm 5, nhưng nên kiểm "không 5xx, không lộ lỗi nội bộ" cho mọi phản hồi lỗi | `test-cases.csv` TC-009, TC-062 | 🟡 | Thêm "6 giá trị còn lại đúng TD-03" vào biến thể 2 của TC-009 (trước cổng D1); thêm vào TD-28 / MSG một kiểm chung cho phản hồi lỗi: body không chứa `is not a function`, `Error:`, đường dẫn mã nguồn |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | `test-impl.md` chưa có bước kiểm L18 cho TC bug | D1; cùng lỗi ở RB-101 | 🟡 | Thêm vào checklist test-impl: "TC `test.fail()`: liệt kê phần đang đúng (đối chiếu O-xx) và ghi thứ tự soft → cổng → `test.fail()` → soft trong cột `notes`" |

## Ý kiến về `O-44` (biến thể hay số mới)
✅ **Đồng ý là biến thể của BUG-42**: body XML cũng đưa `depositpaid` vào dưới dạng **chuỗi** `"false"`, bị ép thành `true` ở **cùng chỗ ép kiểu** như JSON `"false"` và urlencoded `depositpaid=false` (đã chốt là biến thể ở lượt 2). Theo `CLAUDE.md` điểm 4 (cùng chỗ sửa → biến thể), giữ BUG-42, mức High. TC-058 phủ đủ urlencoded `POST` / `PUT` / `PATCH` + XML `POST` / `PATCH`; thiếu `PUT` XML (cùng chỗ sửa, không bắt buộc), có thể thêm 1 biến thể cho đủ 3 method.

## Đề xuất cho HITL #2
| # | Quyết định | Đề xuất của reviewer | Lý do / bằng chứng |
|---|---|---|---|
| 1 | Ngân sách request (~875 / lần chạy) | **(b) có điều chỉnh**: tag theo yêu cầu (vd `@full`) cho **TC-067** (12 kiểu âm) và **TC-013**; **giữ TC-068 và TC-066 trong lần chạy mặc định** (dương tính v04 / v13 và 4 kiểu âm cơ bản là regression của AC-7, hỏng là chặn mọi `PUT` / `PATCH` / `DELETE`). Thêm: không khôi phục mốc khi biến thể bị từ chối đúng (chỉ 1 `GET` so mốc), giảm thêm ~20–30 % ở ma trận quyền | Mỗi lần chạy ~875 request tuần tự trên máy chủ công khai dùng chung, mức gợi ý cũ là ~300. Bỏ (c) "ít biến thể": các biến thể là kết quả review, mỗi cái một phân vùng. Ma trận đầy đủ chạy theo lịch (nightly / trước release) là cách làm phổ biến |
| 2 | Biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD` / `RB_BASE_URL` dùng chung RB-101 | **Đồng ý**. Ghi 3 tên (không giá trị) vào `.env.example`. `RB_BASE_URL` còn cho phép chạy bộ đầy đủ trên **bản Restful Booker chạy cục bộ** (❓ chưa thử; dự án có bản Docker công khai) để bỏ hẳn vấn đề ngân sách, đặt lại dữ liệu và dữ liệu người khác | Một nguồn cấu hình cho 2 feature; mặc định là giá trị công khai của tài liệu giống `SAUCE_PASSWORD` |
| 3 | TC-069 không gửi token | **Đồng ý**, kèm sửa expected theo D3 (404 / 405 là đạt, 403 là cảnh báo) | Không có lý do gì để thử phương thức lạ có quyền trên máy chủ dùng chung (L17); lỗi "xóa hàng loạt" nếu có sẽ không đụng dữ liệu ai |
| 4 | `retries: 0` cho spec API | **Đồng ý**, đặt ở **project API** (hoặc `test.describe.configure({ retries: 0 })` trong spec), không đổi `retries` chung của web | Retry che test chập chờn thật và gửi lại request ghi trên dữ liệu dùng chung; đặt lại dữ liệu đã có cơ chế riêng (TD-26) |
| 5 | Phản hồi lỗi mới (400 / 404 / 406 / 415): chỉ kiểm mã | **Đồng ý**, thêm kiểm chung "không 5xx, body không lộ lỗi nội bộ" (D4). Giữ kiểm nguyên văn body cho lỗi **đã có và đang đúng** (`Not Found`, `Forbidden`, `Bad Request`) như TC-006, 024, 027, 066 đang làm | Định dạng lỗi có thể đổi (IMP-01), không có oracle cho body mới; mã là quyết định HITL #1 |
| 6 | 2^53 + 1: chỉ annotation | **Đồng ý** | Giới hạn của số JSON / JavaScript, không phải quyết định nghiệp vụ; Q2 (e) chưa có giới hạn trên. Ghi annotation giá trị đọc lại để có dữ liệu khi PO đặt giới hạn |

## Việc cần làm trước khi sang bước sau (xếp theo mức độ)
1. 🔴 D1: áp thứ tự soft → cổng `expect(test.info().errors).toHaveLength(0)` → `test.fail()` → soft cho TC-004, 007, 009, 023, 044, 048, 050, 062, 065 (hoặc tách phần đang đúng thành TC dương tính); ghi vào lưu ý 6 / TD-28.
2. 🟠 A1: `PUT` `totalprice: null` → TC-041 (dương tính) hoặc trước cổng; cập nhật O-10 / ghi chú TC-044.
3. 🟠 B1: sổ id của lần chạy + truy vấn cho mọi `firstname` biến thể; TC-070 thành teardown; sửa TD-26 mục 1.
4. 🟡 D2, D3, D4: S0 / S1 theo từng biến thể; TC-069 expected 404 / 405; TC-009 biến thể 2 so đủ trường; kiểm chung "không lộ lỗi nội bộ".
5. 🟡 C1 (RB-101 bỏ trùng), C2 (orchestrator thêm knowledge-base), E1 (checklist test-impl).

## Xử lý sau review
| # | Xử lý |
|---|---|
| D1 | ✅ Áp cổng L18 cho **cả 34 TC bug** (không chỉ 9 TC nêu): cuối cột `notes` mỗi TC ghi "Thứ tự TD-29: (1) gửi mọi biến thể; (2) `expect.soft` phần đang đúng: …; (3) cổng cứng `expect(test.info().errors).toHaveLength(0)`; (4) `test.fail()` (không gọi trong vòng lặp biến thể); (5) `expect.soft` phần dự kiến FAIL: …", phần đang đúng liệt kê theo O-xx (vd TC-004, 007, 023: "không tạo booking"; TC-009, 050: "200 + 6 giá trị còn lại"; TC-048: "trường con được gửi đổi, 5 giá trị giữ"; TC-062 bước 3; TC-065 bước 5). `test-data.md` thêm **TD-29** + mục "Ghi chú cho script-gen" (cùng mẫu RB-101 TD-28); `known-issues.md` lưu ý 6 thêm 1 dòng. Script kiểm: 34/34 TC bug có cổng, 0 TC dương tính có cổng |
| A1 | ✅ Biến thể `PUT` `totalprice: null` chuyển sang **TC-041** (dương tính, 9 biến thể, thêm TVP-010, TD-08); TC-044 còn 3 biến thể (`"abc"`, `"150"`, `true`). Rà biến thể "chưa quan sát" trên API thật (19 request, booking `QA-RB102-TI2`, đã xóa): `PUT` `"150"` → 200 lưu 150, `true` → 200 lưu `null` (bug, giữ ở TC-044); `PUT` `depositpaid` `0` → 200 lưu `false` (bug, giữ ở TC-045). O-10 (`spec-review.md`), BUG-43 (`known-issues.md`), TD-08 ghi `PUT` `null` → 400 đúng, `PATCH` `null` → 200 lưu `null` (TC-050) |
| B1 | ✅ TD-02 / TD-26: **sổ lần chạy** (`test-results/rb102-ledger-<RUN>.json`, đã bỏ qua trong git) ghi mọi id và **mọi giá trị tên** đã gửi (firstname biến thể `-moi`, `-patch`, `-khac`, `… Nguyễn Văn`, chuỗi 5000 ký tự; lastname / additionalneeds mang `QA-RB102-<RUN>`). Chủ sở hữu = khớp **chính xác** một giá trị trong sổ (bỏ quy tắc "bắt đầu bằng"). Dọn dẹp và quét cuối truy vấn **mọi** firstname / lastname trong sổ. **TC-070 bỏ**, thành **teardown** của project API (giữ annotation "đã dọn n booking sót" + danh sách `env-reset`); không đánh số lại (TC-001 → TC-069 giữ nguyên id). TVP-057 chuyển sang TC-021, TC-062, TC-064 (các TC thực thi chiến lược: kiểm chủ sở hữu trước `bookingid`, dọn booking ẩn) |
| C1 | ✅ Phần RB-102: TC-068 bỏ v04 (cookie token thường), tham chiếu RB-101 TC-019 → TC-021 (đối chứng âm RB-101 TC-022); giữ v06, v07, v09, v13 (Basic). TD-07 dòng v04 ghi tham chiếu RB-101. TC-067 giữ đủ 12 kiểu (RB-102 sở hữu ma trận từ chối). Phần RB-101 (gộp / bỏ TC-024) do agent RB-101 làm |
| C2 | ⏭ Việc của orchestrator (thêm `knowledge-base/q-and-a-archive.md`), test-impl không sửa |
| D2 | ✅ TD-28: `S0` / `S1` lấy **quanh từng biến thể** (`S1` biến thể trước = `S0` biến thể sau), loại id của biến thể dự kiến thành công (TC-009 biến thể 1, 2), không quy booking của biến thể trước cho biến thể sau; câu "không tạo booking" trong cột expected đổi theo |
| D3 | ✅ TC-069 expected: **404 hoặc 405**, không 2xx + kiểm chung lỗi; **403** là `expect.soft` fail kèm thông báo "route có thể tồn tại, chỉ bị chặn bởi quyền: kiểm tay bằng booking của mình". Vẫn không gửi token (HITL #2) |
| D4 | ✅ TC-009 biến thể 2 thêm "6 giá trị còn lại đúng TD-03". Thêm **MSG-14** (dấu hiệu lỗi nội bộ: `is not a function`, `Error:`, dòng `at `, đường dẫn mã nguồn) và mục "Kiểm chung phản hồi lỗi" ở TD-28: mã lỗi mới (400 / 404 / 406 / 415) chỉ kiểm mã + không 5xx + không MSG-14; lỗi đã có và đang đúng vẫn so nguyên văn. 26 TC có phản hồi lỗi mới ghi thêm câu này ở expected |
| E1 | ⏭ Việc của orchestrator (checklist `test-impl.md`) |
| O-44 `PUT` XML | ✅ Kiểm trên API thật: `PUT` XML `<depositpaid>false</depositpaid>` trên booking đang `true` → lưu `true` (2/2). TC-058 thêm biến thể 6 (`PUT` XML), đủ 3 method × 2 định dạng; O-44, BUG-42, TD-09 cập nhật |
| HITL #2 (1) | ✅ Tag `full` (cột `tags`) cho **TC-013, TC-067**; TC-066, TC-068 ở lần chạy mặc định. Biến thể bị từ chối đúng chỉ 1 `GET` so mốc, không khôi phục / lấy mốc lại (TD-27, TC-066, TC-067). Ước lượng lại (`test-data.md`, kể cả teardown ~15): **mặc định ~778 hiện tại / ~679 khi đã sửa; cả `@full` ~864 / ~742** |
| HITL #2 (2), (5) | ✅ Biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD` / `RB_BASE_URL` (cùng RB-101), ghi tên vào `.env.example` khi viết code (script-gen). Kiểm lỗi mới: theo D4 |
| Kiểm cuối | ✅ CSV 69 dòng × 16 cột; 56/56 viewpoint `in` có TC, 0 TC trỏ viewpoint `out`; 19/19 bug có TC (bảng bug → TC không đổi); 69/69 `automatable`, `draft`; quét 6 file: không mật khẩu, chuỗi Basic, đường dẫn máy |

## Kiểm lại lượt 2
- **Ngày**: 2026-11-27 · **Cách kiểm**: chỉ soát phần thay đổi của `test-cases.csv`, `test-data.md` (TD-02, TD-26, TD-28, TD-29, "Ghi chú cho script-gen", MSG-14, bảng ước lượng), `known-issues.md`, `spec-review.md` so với từng phát hiện. File chưa track nên so nội dung, không dùng `git diff`. Đọc từng TC bằng script, tách đoạn "Thứ tự TD-29" của 34 TC bug và so phần "đang đúng" với O-xx. Không gửi request (không có điểm nào cần kiểm lại trên API).
- **Tự đếm lại**: 69 TC × 16 cột; 34 TC bug, **34/34** có cổng `expect(test.info().errors).toHaveLength(0)`; **0** TC dương tính có cổng; tag `full` đúng 2 TC (TC-013, TC-067); không còn `TC-070` trong CSV, viewpoint, known-issues. Bảng ước lượng cộng lại khớp: mặc định 778 / 679, cả `@full` 864 / 742, 69 TC.

| # | Kết luận | Bằng chứng |
|---|---|---|
| D1 | ✅ | 34/34 TC bug có đủ 5 bước. Rà từng phần "đang đúng" với O-xx: đúng ở TC-004, 007, 023 (không tạo booking khi trả 500, O-07, O-09, O-17); TC-009, 050 (200 + 6 giá trị còn lại); TC-048 (trường con được gửi + 5 giá trị); TC-062 (bước 1 → 4 không 5xx vì hiện là 418 / 200; bước 3 body `I'm a Teapot` không có MSG-08); TC-065 bước 5; TC-038 (không 5xx: hiện 200); TC-055, 063, 064 (không 2xx / không 5xx: hiện 405 / 200 / 201). Không TC nào đặt nhầm phần **đang hỏng** vào bước (2) (body `Internal Server Error` không khớp MSG-14 vì không có `Error:`). "Không gọi `test.fail()` trong vòng lặp" và cách reviewer bước script-gen tự kiểm (cố ý làm hỏng phần đang đúng) đã ghi trong "Ghi chú cho script-gen" |
| A1 | ✅ | TC-041 (dương tính) thêm biến thể `PUT` `totalprice: null`, đủ 9 biến thể, so giống hệt mốc; TC-044 còn 3 biến thể đang hỏng; TC-050 giữ `PATCH` `null` (bug); TD-08 dòng `null` tách rõ `POST` 500 / `PUT` 400 đúng / `PATCH` 200 `null` |
| B1 | ✅ | Sổ lần chạy ghi id và mọi giá trị tên; chủ sở hữu = **khớp chính xác** một giá trị trong sổ (lastname thường như `TC-001` không đủ làm chủ sở hữu: đúng, tránh trùng tên với người khác); teardown đọc sổ, `GET` từng id, truy vấn mọi firstname / lastname trong sổ, chỉ xóa khi khớp chính xác, truy vấn lại phải `[]`; TC-070 bỏ, không đánh số lại; TVP-057 chuyển sang TC-021, 062, 064. Ghi chú nhỏ ở R1 |
| C1 | ✅ | TC-068 còn v06, v07, v09, v13, ghi chú tham chiếu RB-101 TC-019 → TC-021 / TC-022; TD-07 dòng v04 trỏ RB-101. Phần bỏ trùng phía RB-101 do agent RB-101 làm (ngoài phạm vi file này) |
| C2, E1 | ✅ | Orchestrator báo đã làm (9 dòng knowledge-base, quy tắc L18 trong `test-impl.md`); reviewer không soát lại 2 file đó trong lượt này |
| D2 | ✅ | TD-28: S0 / S1 quanh từng biến thể, loại id của biến thể dự kiến thành công; expected TC-009 biến thể 3 ghi "ngay trước và ngay sau biến thể" |
| D3 | ✅ | TC-069: 404 hoặc 405 là đạt, 403 là `expect.soft` fail kèm thông báo; vẫn không gửi token. Ghi chú nhỏ ở R2 |
| D4 | ✅ | TC-009 biến thể 2 thêm "6 giá trị còn lại đúng TD-03"; MSG-14 + "Kiểm chung phản hồi lỗi" ở TD-28; lỗi đã có và đang đúng vẫn so nguyên văn |
| Quan sát mới về `PUT` | ✅ | Ghi nhất quán ở 4 chỗ: O-10 (`PUT` `"150"` → 150, `true` → `null`, `null` → 400 đúng), O-11 / BUG-42 (`PUT` `0` → `false`), O-44 / BUG-42 (`PUT` XML `false` → `true` 2/2, cột endpoint đã thêm `PUT`), BUG-43 (`PUT` `"150"`, `true`; `PATCH` `null`). Riêng `PUT` `"150"` / `true` mới 1/1 (O-10 ghi rõ), không ảnh hưởng vì BUG-43 ở `PUT` đã có `"abc"` 2/2 |
| HITL #2 (1) | ✅ | Tag `full` cho TC-013, TC-067; biến thể bị từ chối đúng chỉ 1 `GET` so mốc |

**Ghi chú mới (🟡, không chặn HITL #2)**
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| R1 | Sổ lần chạy chưa nói **thời điểm ghi**: nếu tên chỉ được ghi sau khi nhận phản hồi, một request bị ngắt (hết giờ, 503) mà server đã lưu (như booking ẩn của BUG-49) sẽ không có tên trong sổ, teardown không thấy | `test-data.md` TD-26 mục 1, TD-02 | 🟡 | Ghi tên vào sổ **trước khi gửi** request tạo / sửa; id ghi sau khi nhận. Script-gen làm theo, không cần sửa TC |
| R2 | TC-069 bước 4 lọc chỉ theo `lastname=TC-069-put` / `TC-069-post` (không mang mã lần chạy): booking sót của lần chạy khác (hoặc của người khác cùng tên) làm bước này đỏ nhầm | `test-cases.csv` TC-069 bước 4 | 🟡 | Lọc thêm `firstname` của body đã gửi (`QA-RB102-<RUN>-moi` cho `PUT`, `QA-RB102-<RUN>` cho `POST`), hoặc đặt lastname mang `<RUN>` |

**Câu cho phiếu HITL #2 (ngân sách request)**: Mặc định ~778 request tuần tự mỗi lần chạy (ước lượng khoảng 6–10 phút) chấp nhận được với điều kiện chỉ chạy **khi cần** (trước HITL, trước release, không chạy theo mỗi commit) trên máy chủ công khai; `@full` (~864) chạy theo lịch, và nếu cần chạy thường xuyên (CI) thì chuyển `RB_BASE_URL` sang bản Restful Booker cục bộ.

**Kết luận lượt 2: ✅ Đạt, sang được HITL #2.** Mọi phát hiện của lượt 1 đã xử lý đủ mọi chỗ liên quan; R1, R2 là ghi chú nhỏ cho script-gen, không cần sửa trước HITL #2.
