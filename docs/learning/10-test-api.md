# Bài 10: Test API Restful Booker (máy chủ công khai dùng chung)

Bài này chạy trọn pipeline cho 2 nhóm endpoint của Restful Booker trên máy chủ công khai dùng chung, mỗi nhóm một feature.

- **Bước pipeline**: trọn pipeline (+ 3 HITL)
- **Chức năng thực hành**: RB-101 `restful-booker-auth-api` · RB-102 `restful-booker-booking-api`
- **Kết quả**: 99 TC · 24 bug (BUG-37 → BUG-60) · link ở mục "Kết quả của bài"
- **Review**: `reviews/` của từng feature

## Kết quả của bài

- Chạy **trọn pipeline** cho 2 nhóm endpoint của Restful Booker, mỗi nhóm một feature: RB-101 [`restful-booker-auth-api`](../../qa-runs/restful-booker-auth-api/) (`POST /auth` + `GET /ping`: 30 TC, 4 bug) và RB-102 [`restful-booker-booking-api`](../../qa-runs/restful-booker-booking-api/) (`/booking`: 69 TC, 20 bug).
- Kết quả: **99 TC**, **24 bug (BUG-37 → BUG-60)**.
- Xem [`defects.md` RB-101](../../qa-runs/restful-booker-auth-api/defects.md) · [`defects.md` RB-102](../../qa-runs/restful-booker-booking-api/defects.md)
- RTM [RB-101](../../qa-runs/restful-booker-auth-api/rtm.md) · [RB-102](../../qa-runs/restful-booker-booking-api/rtm.md)
- Triage [RB-101](../../qa-runs/restful-booker-auth-api/triage.md) · [RB-102](../../qa-runs/restful-booker-booking-api/triage.md)
- Review: `reviews/` của từng feature.

## 🎯 Tại sao học
- API là **tầng dưới** của mọi giao diện: web, app, đối tác đều gọi vào đó. Test API **nhanh** (không mở trình duyệt; 69 TC chạy 6,5 phút trên server công khai), **ổn định** (không có locator, không chờ render) và **bắt được thứ UI che mất**.
- UI hay "đẹp lòng người dùng" nên che lỗi: form chặn sẵn ô trống thì không ai thấy server **nhận luôn** dữ liệu trống. Gọi thẳng API mới thấy: `POST /booking` thiếu trường trả **500** thay vì 400 (BUG-41); giá âm vẫn được lưu (BUG-57); `depositpaid = false` bị lưu thành `true` (BUG-42).
- API có thứ UI không có: **mã trạng thái** (200/400/401/403/404/405/415/418/500), **header** (`Content-Type`, `Accept`), **body thô** (rỗng thật, JSON hỏng), và **thao tác lặp / sai thứ tự** mà người dùng bình thường không làm.
- Bài này khó ở chỗ khác Bài 8–9: hệ thống **công khai, người khác cũng đang dùng**. Test sai cách là làm hỏng dữ liệu của người ta.

## 🏭 Ngoài thực tế
- Team backend đưa QC **tài liệu API + môi trường test**; môi trường test thường là của riêng team. Ở đây không có: một server Heroku dùng chung cho cả thế giới. Tập kỹ năng "làm việc **an toàn** trên môi trường không phải của mình" rất đáng giá (staging dùng chung nhiều team cũng giống vậy).
- QC API thường bị hỏi 3 thứ: "mã trả về đúng chưa", "dữ liệu lưu đúng chưa" (gọi `GET` đọc lại, không tin body trả về), "sai thì báo lỗi gì" (400 hay 500 là khác biệt lớn: 500 = server hỏng, client không biết mình sai chỗ nào).
- Chỗ người ta hay dở: **test chỉ kiểm mã 200**. Bug nặng thường là "trả 200 mà làm sai": đăng nhập sai vẫn trả `200 OK` (BUG-37), ghi dữ liệu hỏng vẫn `200` (BUG-43, BUG-44).
- Bug đã biết thì phải **có test**, và test đó đỏ có chủ đích cho tới khi dev sửa. Không xóa test, không sửa expected (xem mục 3).

## 👨‍🏫 Làm mẫu → giải thích

### 1. Test API thêm được gì so với UI
| | UI (Bài 8–9) | API (Bài 10) |
|---|---|---|
| Công cụ | Trình duyệt, Page Object, locator | `APIRequestContext` (không mở trình duyệt), client riêng `tests/api/rb-client.ts` |
| Cái kiểm | Thấy gì trên màn hình | Mã, header, body **thô**, và trạng thái **lưu ở server** (đọc lại bằng `GET`) |
| Chậm vì | Render, chờ trang | **Số request** và quy định dùng chung server |
| Rủi ro | Test chập chờn do chờ thiếu | **Làm hỏng dữ liệu người khác**, bị đặt lại dữ liệu giữa chừng, bị chặn do gửi quá nhiều |
| Dữ liệu | Tài khoản demo, giỏ riêng | Server **dùng chung**: phải tự tạo, tự nhận diện, tự dọn |

### 2. Test an toàn trên server dùng chung
Restful Booker công khai, dữ liệu bị **đặt lại khoảng 10 phút một lần** (phút x1 giờ UTC), ai cũng ghi được. Cách mình xử lý, mỗi cái có lý do riêng:

| Quy tắc | Làm thế nào | Vì sao |
|---|---|---|
| **Chỉ đụng dữ liệu của mình** (L17) | Mỗi lần chạy có mã `QA-RB10x-<RUN>`; mọi booking tạo ra mang `firstname` này, `lastname` là mã TC | Đừng sửa / xóa booking của người khác. Ở bước test-design, một lần thử trường `bookingid` trong body đã vô tình tạo bản ghi trùng id 1 (BUG-51) |
| **Sổ lần chạy** (ledger) | Mọi booking test tạo được ghi vào sổ; teardown (`restful-booker.teardown.ts`) quét sổ để dọn | Kết thúc lần chạy là phải sạch: lần chính thức RB-102 có 159 booking trong sổ, dọn sót **0** |
| **Kiểm chủ sở hữu trước mỗi ghi / xóa** | `GET` booking, so `firstname` + `lastname`, khớp mới gửi `PUT` / `PATCH` / `DELETE` | Dữ liệu có thể bị đặt lại giữa chừng, id có thể giờ là của người khác |
| **Phát hiện reset bằng 3 dấu hiệu** | Nghi bị reset (booking của mình trả 404 khi chưa xóa, hay token vừa cấp bị 403) thì kiểm đủ **3 dấu hiệu**: (a) `GET` booking của mình 404, (b) token **mới** không bị từ chối, (c) đang trong cửa sổ x0:50 → x1:30 UTC. Đủ cả 3 mới coi là reset, đánh dấu `env-reset` và làm lại cả test **một lần** | Một dấu hiệu đơn lẻ có thể là bug thật. Ba dấu hiệu mới đủ để đổ cho môi trường mà không che bug (`withResetGuard`, `tests/api/rb-run.ts`) |
| **Ngân sách đăng nhập sai** (TD-27) | Tối đa **30 lần mỗi ngày UTC**, bộ đếm trong thư mục tạm của hệ điều hành; quá 30 thì test **từ chối gửi** (đỏ, không phải "fail như dự kiến") | Đăng nhập sai liên tục trên server công khai là hành vi khó coi; có thể bị chặn. Lần chạy chính thức RB-101 dùng hết 30 |
| **Ngân sách request** | Ước lượng trước, đo lại sau: RB-102 mặc định ~889, cả `@full` 977 request; TC tốn request gắn `@full` và mặc định bị bỏ | ~1000 request chấp nhận được cho lần chạy **thỉnh thoảng**, không cho chạy theo mỗi commit |
| **Không retry** | `retries: 0` cho project `api` (kể cả CI) | Retry che lỗi và nhân đôi request. Reset thì làm lại trong chính test (có kiểm 3 dấu hiệu) |
| **503 = môi trường** | Heroku trả 503 / server ngủ / lỗi mạng → ném `EnvError`, triage vào nhóm `env`, không báo bug | Server ngủ không phải lỗi của chức năng. 0 test dính trong 2 lần chạy chính thức |

Che bí mật: client **che** token, mật khẩu, chuỗi Basic trước khi ghi evidence (`***`); token "suy ra" (bớt / thêm 1 ký tự) cũng phải đăng ký qua `api.derived(...)`, nếu không lộ 14/15 ký tự token thật (review script-gen RB-101 B2).

### 3. Bug đã biết: mẫu 5 bước (bài học L18)
Nhắc lại từ Bài 4: `test.fail()` coi **mọi** lỗi là "fail như mong đợi". Ở API có thêm một bẫy nữa: `test.fail()` đánh dấu **cả test**, nên lỗi `expect.soft` của phần **đang đúng** ghi trước đó cũng thành "xanh". Mẫu 5 bước (thứ tự TD-29, giống cột `notes` của CSV), rút gọn từ `restful-booker-auth-api.spec.ts` (TC-004, BUG-37):

```ts
test('TC-004 Sai mật khẩu: 401, không cấp token, thông báo Bad credentials', { tag: ['@AC-2', '@security', '@auth', '@bad-login', '@BUG-37'] }, async ({ api }) => {
  await control(api);                                  // 0. đối chứng: đăng nhập ĐÚNG vẫn ra token (oracle phân biệt được)
  const results = await sendBadLogins(api, [ /* các biến thể */ ]);   // 1. gửi mọi biến thể
  results.forEach(softBadCredentials);                 // 2. expect.soft phần ĐANG ĐÚNG (không có token, body Bad credentials…)
  hardGate();                                          // 3. cổng cứng: expect(test.info().errors).toEqual([]) – phần đang đúng mà lỗi thì ĐỎ thật
  test.fail(true, 'BUG-37: đăng nhập thất bại trả 200 thay vì 401');   // 4. chỉ SAU cổng mới test.fail()
  for (const v of results) expect.soft(v.res.status, `${v.label}: (e) HTTP 401`).toBe(401);   // 5. soft phần dự kiến FAIL
});
```
Thứ tự là cả nghệ thuật: nếu `test.fail()` đứng trước, một lỗi ở phần đang đúng (vd server bắt đầu cấp token cho mật khẩu sai) vẫn bị che. Cổng cứng được **kiểm đột biến** (cố tình làm sai phần đang đúng trên server giả, phải thấy test đỏ) ở review RB-101.

Đọc kết quả cũng theo L18: không dừng ở "13 test fail như dự kiến". Executor đọc **từng** `error_details` (RB-102: 263 lỗi của 35 TC) và xác nhận mỗi lỗi nằm đúng assertion của bug, Received khớp `known-issues.md`; không có `Test timeout`, `ReferenceError`, `EnvError` bị che ([`triage.md`](../../qa-runs/restful-booker-booking-api/triage.md) mục "Bug đã biết").

### 4. Oracle phải fail được: ví dụ body rỗng thật
Bài học L15 gặp lại ở API, dạng khó thấy hơn:
- Cần gửi request **body rỗng** (0 byte) để thử BUG-58 (`POST /booking` rỗng trả 500 thay vì 400).
  - Script gửi `data: ''` kèm `Content-Type: application/json` thì Playwright đổi thành chuỗi JSON `""` (**2 byte**), server xử lý khác.
  - Test xanh, kết luận "biến thể 4 đã hết lỗi" **sai** (review script-gen RB-102 A1).
  - Sửa: `Buffer.alloc(0)` (0 byte).
  - Công cụ khám phá thủ công cũng tự thêm `Accept: */*`, thư viện tự thêm `Content-Type`: muốn thử "không có header" phải viết request thô trên socket (BUG-58, BUG-60).
- `HEAD` "body rỗng 0 byte" **không thể sai** vì client không đọc body của HEAD: đổi thành "cùng mã, cùng header với GET" (RB-101 TC-026).
- Dạng chung: **kiểm đúng cái đã gửi**. Trước khi tin kết quả, tự hỏi "request thật sự rời máy mình có đúng là thứ mình định thử không?". Evidence ghi đủ header và body đã gửi chính vì vậy.

### 5. Tái hiện độc lập: script riêng, không dùng client của bộ test
Bug report cần bằng chứng không phụ thuộc vào chính bộ test (nếu client của bộ test sai thì bằng chứng cũng sai). `tests/repro/restful-booker-*.repro.ts`:
- Không dùng client / spec của bộ test; request thô, quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie`), không gọi `POST /auth` ở RB-102 nên không đụng ngân sách đăng nhập sai.
- Chạy: `npm run repro -- <feature> -g BUG-41` → `evidence/bugs/<ticket>_<BUG>/manual/README.md` (bảng kết quả + mọi request).
- **RB-102**:
   - Mỗi bug chạy **2 lần**, 20/20 bug tái hiện 2/2 lần, theo README hiện có 894 request (đợt A 466 + đợt B 428; tải thực tế đã gửi lớn hơn vì chạy lại, vd đợt A 822, ai-log #21), tạo và xóa 116 booking, sót 0.
- **RB-101**: 4 bug, **1/1** cho request đăng nhập sai (ngân sách không cho lặp), tổng 20 request, 8 lần đăng nhập sai; người duyệt chấp nhận 1/1 và đề nghị dùng các lần chạy tự động làm bằng chứng lặp.
- Thử thêm **biến thể** (cùng thao tác ở method / định dạng khác, bài học L10): BUG-44 hóa ra có ở cả `PUT`, BUG-40 (HTTP thường, không HSTS) có ở cả `GET /booking`.

### 6. `check:docs`: máy kiểm trước, người soát sau

- Một lượt review của qa-reviewer tốn khoảng 150–350 nghìn token.
- Nhiều lỗi **đo được bằng máy**, không cần tốn người: `npm run check:docs` (`scripts/check-docs.mjs`) kiểm 8 thứ: CRLF, link tương đối trong `.md`, số cột CSV, TC id giữa CSV và spec, AC truy vết, BUG id đồng bộ giữa các file, trạng thái bug đọc được từ `defects.md`, thông tin riêng tư (đường dẫn máy, email, token).
  - Đó là 8 kiểm tra lúc Bài 10. Sau đó thêm 3 (dòng bảng bị cắt, từ cấm, trình bày thân bài), nay là **11**.
- Cứ trước khi nộp review là chạy.

Ví dụ thật (review-defects RB-101 D1): `defects.md` lưu **CRLF**, RTM tách dòng theo `\n` nên mỗi dòng còn thừa `\r`, đọc được **0/4** trạng thái bug (RB-102 đọc 20/20). RTM không báo lỗi mà chỉ âm thầm ghi thiếu. Từ đó có kiểm tra số 7.

### 7. Những con số của bài
| Mục | RB-101 auth | RB-102 booking | Tổng |
|---|---|---|---|
| TC | 30 | 69 | **99** |
| Bug | 4 (BUG-37 → 40) | 20 (BUG-41 → 60) | **24** (High 6 · Medium 9 · Low 9) |
| Kết quả theo TC | 17 Passed · 13 Failed (bug) | 34 Passed · 35 Failed (bug) | 51 · 48 |
| AC đạt | 1/5 (5/5 có TC) | 1/8 (8/8 có TC) | |
| Lần chạy chính thức | `run-20261128-051405`: 71,4 giây | `run-20261128-052139`: 390,6 giây (6,5 phút) | |
| Request của lần chính thức | 141 + 1 teardown | 962 + 15 teardown | **1119** |
| Đăng nhập sai | 30 (bằng ngân sách) | 0 | |
| Lượt review (soát từng bước) | 11 | 10 | 21, trong 12 file `reviews/` |

Cả 2 lần chạy: 0 flaky, 0 script-issue, 0 `env-reset`, teardown dọn sót 0. Số lấy từ `rtm.md` + `triage.md` của từng feature, đếm lại từ `test-cases.csv` (30 + 69 dòng dữ liệu).

## 👉 Bạn tự làm
1. Mở [`known-issues.md`](../../qa-runs/restful-booker-booking-api/known-issues.md), chọn một bug (vd BUG-46: lọc `checkout` bị đảo chiều). Viết bằng tay lệnh `curl` tái hiện, **chỉ** với booking bạn tự tạo, và ghi cách bạn kiểm chủ sở hữu trước khi xóa.
2. Đọc TC-004 trong spec RB-101, thử đảo thứ tự 2 dòng `hardGate()` và `test.fail()`. Không chạy lên server: chỉ trả lời "kịch bản nào không còn bị bắt?".
3. Tự nghĩ **2 cách** gửi "body rỗng" khác nhau mà thư viện có thể tự đổi (`''`, `null`, `undefined`...) và cách chứng minh request thật sự có 0 byte.
4. Chạy `npm run check:docs`, sau đó cố tình đổi một file `.md` sang CRLF (trong thư mục nháp, không phải repo) và xem kiểm tra nào đỏ.

## ⚠️ Lỗi hay gặp
| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Chỉ kiểm mã trả về 200 | Bỏ lọt "200 mà dữ liệu sai" (BUG-37, 43, 44) | Đọc lại bằng `GET`, so từng trường |
| Test thử trên server dùng chung mà không kiểm chủ sở hữu | Sửa / xóa dữ liệu của người khác (L17, BUG-51) | Chỉ đụng thứ mình tạo, `GET` + khớp chủ trước **mỗi** lần ghi / xóa |
| `test.fail()` đứng trước phần kiểm đang đúng | Phần đang đúng hỏng mà test vẫn xanh | Mẫu 5 bước (L18): soft phần đúng, cổng cứng, rồi mới `test.fail()` |
| Gửi `data: ''` tưởng là body rỗng | Thành chuỗi `""` (2 byte); kết luận "bug đã hết" sai, đề xuất sửa `known-issues` sai (ai-log #17) | `Buffer.alloc(0)`; xem header / body **thật sự** gửi |
| Mong đợi của test hẹp hơn câu trả lời đã duyệt | Q7 (f) cho "400 hoặc `[]`" mà TC-038 chỉ nhận 400: dev sửa đúng, test vẫn đỏ (ai-log #18) | So expected với câu trả lời Q&A **nguyên văn**, không tóm tắt |
| Lưu file CRLF | RTM đọc 0/4 trạng thái bug mà không báo lỗi (ai-log #19) | `npm run check:docs`; repo dùng LF |
| Chạy thử bằng lệnh có `EVIDENCE=1` | Đè evidence thật chưa commit (ai-log #16) | Biết lệnh ghi vào đâu; chạy thử ra thư mục nháp |
| Ước lượng request quá thấp | RB-102 ước ~864 request, chạy thử thực tế 1015 (+17%) vì dọn dẹp lấy token mới cho từng booking (ai-log #20) | Đo lại sau lần chạy đầu, dùng chung token cho một lượt dọn |
| Cho agent chạy song song | Agent RB-102 ghi đè script nháp của RB-101; Bài 10 còn chạm hạn mức giữa chừng (ai-log #21) | Chạy tuần tự mặc định; chạy song song thì mỗi agent một thư mục nháp |
| Retry để "cho xanh" | Che lỗi thật, nhân đôi request lên server công khai | `retries: 0`; reset thì làm lại có kiểm 3 dấu hiệu |

## ✅ Checklist
- [ ] Mỗi TC có expected theo **câu trả lời đã duyệt**, không theo hiện trạng của server
- [ ] Mã + header + body thô + trạng thái lưu (đọc lại bằng `GET`) đều được kiểm
- [ ] Dữ liệu riêng của lần chạy (mã `<RUN>`), ghi vào sổ, teardown dọn, sót 0
- [ ] Kiểm chủ sở hữu ngay trước mọi `PUT` / `PATCH` / `DELETE`
- [ ] Có đối chứng (request đúng) để chứng minh oracle fail được; body rỗng thật = 0 byte
- [ ] Bug đã biết theo mẫu 5 bước, đã đọc **từng** dòng lỗi trong kết quả chạy
- [ ] Reset: kiểm 3 dấu hiệu; 503 / lỗi mạng là `env`, không phải bug
- [ ] Ngân sách đăng nhập sai (30 / ngày UTC) và số request đã tính trước, đã đo sau
- [ ] Tái hiện độc lập bằng script riêng, kèm biến thể, 2 lần (trừ request bị ngân sách chặn)
- [ ] `npm run check:docs` = 0 ERROR trước khi gửi review; không có token, mật khẩu, đường dẫn máy trong evidence

## ❓ Câu hỏi liên quan

### Q1. Test API khác test UI ở điểm nào, và khi nào nên test ở tầng API?
**Trả lời:**
- Tầng API kiểm trực tiếp mã trạng thái, header, body thô và dữ liệu lưu ở server; không phụ thuộc giao diện nên nhanh, ổn định, và thử được đầu vào mà UI chặn sẵn.
- Nên test API cho **quy tắc nghiệp vụ và xử lý lỗi** (validate, phân quyền, tính toán); UI chỉ giữ vài luồng end-to-end quan trọng.
- Vẫn cần UI test cho phần người dùng nhìn thấy; hai tầng bổ sung nhau, không thay nhau.

### Q2. Bạn test trên máy chủ dùng chung, không phải của mình, thì làm thế nào cho an toàn?
**Trả lời:**
- Chỉ đụng dữ liệu **mình tạo**, đánh dấu bằng mã lần chạy; có sổ ghi mọi thứ đã tạo để dọn.
- Kiểm chủ sở hữu ngay trước mỗi ghi / xóa (id có thể đã đổi chủ sau một lần reset).
- Ước lượng và giới hạn tải: ngân sách request, ngân sách đăng nhập sai theo ngày; không retry tự động.
- Có chiến lược reset (3 dấu hiệu) và phân biệt lỗi môi trường (503) với bug thật.
- Nếu được, trỏ vào bản chạy cục bộ qua biến môi trường (`RB_BASE_URL`) để bỏ hạn chế này.

### Q3. `test.fail()` che mất lỗi thế nào và bạn tránh ra sao?
**Trả lời:**
- Nó chỉ nói "test này dự kiến fail", không phân biệt lý do: lỗi code test, hết giờ, hay phần đang đúng bị hỏng đều thành xanh.
- Cách tránh: đặt phần kiểm đang đúng trước, chặn bằng cổng cứng `expect(test.info().errors).toEqual([])`, rồi mới `test.fail()` và phần kiểm của bug; kiểm đột biến cổng cứng một lần.
- Khi đọc kết quả: đọc từng dòng lỗi, đối chiếu Expected / Received với bug đã ghi, không chỉ nhìn tổng "N fail như dự kiến".

### Q4. Làm sao biết một assertion API không "luôn đúng" hoặc "luôn sai"?
**Trả lời:**
- Có **đối chứng**: gửi request đúng trước, thấy kết quả khác request sai.
- Kiểm request **thật sự gửi đi** (header, độ dài body) thay vì tin tham số mình truyền: `data: ''` thành `""` 2 byte, thư viện tự thêm `Accept`.
- Nghi ngờ thì **cố tình làm hỏng** một lần trong môi trường nháp (server giả) và xem test có đỏ không.
- Gặp bước không thể sai (vd body của `HEAD` luôn rỗng ở client) thì đổi sang so sánh có ý nghĩa (cùng mã, cùng header với `GET`).

### Q5. Bug API nên báo gồm những gì để dev tái hiện được?
**Trả lời:**
- Endpoint + method, request **nguyên văn** (header, body), phản hồi nguyên văn (mã, header, body), expected kèm **nguồn** (AC, Q&A, tài liệu API hoặc chuẩn HTTP).
- Lệnh `curl` chạy được, dữ liệu riêng, cách dọn dẹp, và cảnh báo môi trường (cửa sổ reset, ngân sách).
- Tần suất tái hiện, các biến thể đã thử (method khác, định dạng khác), severity (QC) tách khỏi priority (PO đề xuất).
- Bằng chứng tách khỏi bộ test tự động (script tái hiện độc lập), che token và mật khẩu.

### Q6. Vì sao trước khi gửi review phải chạy một công cụ kiểm tài liệu?
**Trả lời:**
- Người soát tốn thời gian và token cho lỗi mà máy tìm được: CRLF, link hỏng, lệch số cột CSV, TC thiếu giữa CSV và code, BUG id không khớp, lộ đường dẫn máy.
- Máy kiểm trước, người chỉ tập trung vào thứ cần phán đoán (expected đúng chưa, bug đủ biến thể chưa).
- Công cụ cũng phải **fail được**: mỗi kiểm tra mới thêm vào sau một lỗi thật đã xảy ra (CRLF làm RTM đọc 0/4).
