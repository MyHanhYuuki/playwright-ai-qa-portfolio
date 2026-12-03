# Bug report: RB-102 Quản lý đặt phòng (restful-booker-booking-api)

Bug report các defect RB-102 đã duyệt ở HITL #3: bước tái hiện bằng `curl`, mong đợi / thực tế, bằng chứng.

- **Bug**: 20 Open (BUG-41 → BUG-60)
- **Severity**: 6 High · 7 Medium · 7 Low (Priority đề xuất: 6 P1 · 11 P2 · 3 P3)
- **Người báo**: MyHanhYuuki (QC) · 2026-11-28 (chạy lại BUG-55, BUG-59: 2026-11-29)
- **Bằng chứng**: [`run-20261128-052139`](run-results/run-20261128-052139.json) · tái hiện độc lập 2/2 lần, 20/20 bug
- **Liên quan**: [`known-issues.md`](known-issues.md) · [`triage.md`](triage.md) · [`rtm.md`](rtm.md)

## Tổng hợp
| Bug | Endpoint | Ticket | Test case | Tiêu đề | Severity | Priority (đề xuất) | Trạng thái |
|---|---|---|---|---|---|---|---|
| [BUG-41](#bug-41) | `POST /booking` | `[id_bug_41]` | TC-004, TC-005, TC-007 | Thiếu trường bắt buộc, `null` hoặc sai cấu trúc trả 500 thay vì 400 | Medium | P2 | Open |
| [BUG-42](#bug-42) | `POST` + `PUT` + `PATCH` | `[id_bug_42]` | TC-012, TC-045, TC-051, TC-058 | `depositpaid = false` bị lưu thành `true` (urlencoded, XML, JSON `"false"`) | High | P1 | Open |
| [BUG-43](#bug-43) | `POST` + `PUT` + `PATCH` | `[id_bug_43]` | TC-008, TC-009, TC-044, TC-050 | `totalprice` bị cắt phần lẻ, giá trị không phải số được nhận và lưu `null` | High | P1 | Open |
| [BUG-44](#bug-44) | `POST` + `PATCH` (+ `PUT` 🆕) | `[id_bug_44]` | TC-013, TC-014, TC-052 | Ngày không hợp lệ được nhận và lưu sai (`0NaN-aN-aN`, ngày bị cuộn, lệch ngày) | High | P1 | Open |
| [BUG-45](#bug-45) | `PATCH /booking/:id` | `[id_bug_45]` | TC-048 | Sửa một trường con của `bookingdates` làm trường con còn lại thành `0NaN-aN-aN` | High | P1 | Open |
| [BUG-46](#bug-46) | `GET /booking` | `[id_bug_46]` | TC-035 | Lọc `checkout` bị đảo chiều (trả `checkout ≤` ngày lọc thay vì `≥`) | High | P2 | Open |
| [BUG-47](#bug-47) | `GET /booking` | `[id_bug_47]` | TC-033 | Lọc `checkin` bỏ sót booking có `checkin` bằng đúng ngày lọc | Medium | P2 | Open |
| [BUG-48](#bug-48) | `GET /booking` | `[id_bug_48]` | TC-037, TC-038 | Tham số lọc không hợp lệ trả 500 hoặc bị bỏ qua, trả toàn bộ danh sách | Medium | P2 | Open |
| [BUG-49](#bug-49) | `POST` + `GET /:id` (+ `PUT`, `PATCH` 🆕) | `[id_bug_49]` | TC-062 | `Accept` không hỗ trợ trả 418 / lỗi nội bộ nhưng vẫn tạo (và sửa) booking | Medium | P2 | Open |
| [BUG-50](#bug-50) | `POST` + `GET /:id` + `PUT` (+ `PATCH` 🆕) | `[id_bug_50]` | TC-061 | Phản hồi XML mang `Content-Type: text/html` | Low | P3 | Open |
| [BUG-51](#bug-51) | `PUT` + `PATCH /booking/:id` | `[id_bug_51]` | TC-064 | `bookingid` trong body chuyển booking sang id khác: 405, booking gốc mất, id đích có 2 bản ghi | High | P1 | Open |
| [BUG-52](#bug-52) | `PUT` + `PATCH` + `DELETE /booking/:id` | `[id_bug_52]` | TC-055, TC-065 | Id không tồn tại / đã xóa trả 405 thay vì 404 | Low | P2 | Open |
| [BUG-53](#bug-53) | `PUT /booking/:id` | `[id_bug_53]` | TC-042 | `PUT` bỏ `additionalneeds` thì giá trị cũ vẫn giữ | Low | P2 | Open |
| [BUG-54](#bug-54) | `GET` + `PUT` + `PATCH` + `DELETE /booking/:id` | `[id_bug_54]` | TC-063 | Id sai định dạng hiểu theo phần số đầu: đọc, sửa, xóa được booking | Low | P3 | Open |
| [BUG-55](#bug-55) | `POST` + `PATCH` (+ `PUT` 🆕) | `[id_bug_55]` | TC-003, TC-017, TC-053 | Trường chuỗi nhận rỗng, chỉ khoảng trắng, `null` hoặc sai kiểu | Low | P2 | Open |
| [BUG-56](#bug-56) | `POST` + `PUT` (+ `PATCH` 🆕) | `[id_bug_56]` | TC-016, TC-046 | `checkout` trước hoặc bằng `checkin` vẫn được nhận | Medium | P2 | Open |
| [BUG-57](#bug-57) | `POST` (+ `PUT`, `PATCH` 🆕) | `[id_bug_57]` | TC-011 | Giá âm được nhận và lưu | Low | P1 | Open |
| [BUG-58](#bug-58) | `POST /booking` (+ `PUT`, `PATCH` 🆕) | `[id_bug_58]` | TC-023 | Thiếu / sai `Content-Type`, body rỗng trả 500 thay vì 415 / 400 | Medium | P2 | Open |
| [BUG-59](#bug-59) | `POST` (+ `PUT` 🆕) | `[id_bug_59]` | TC-019 | Server cắt khoảng trắng đầu cuối của `firstname` / `lastname` khi lưu | Low | P3 | Open |
| [BUG-60](#bug-60) | `GET /:id` + `POST` + `PUT` + `PATCH` | `[id_bug_60]` | TC-026 | Không gửi `Accept` trả 418 / 500 thay vì 200 JSON, mà vẫn ghi dữ liệu | Medium | P2 | Open |

> **Severity** (mức nghiêm trọng): theo `known-issues.md`, người duyệt chốt ở HITL #1 và giữ nguyên ở HITL #3 (BUG-60: chốt ở HITL #3, Q13). **Priority** (mức ưu tiên sửa): PO/PM chốt, QC chỉ đề xuất. P1 sửa trước release · P2 nên sửa trong đợt này · P3 sửa khi tiện.
> **Cách chọn priority**: theo [tiêu chí P1 / P2 / P3](../../docs/ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority) chung của dự án (chấm lại 2026-12-03, xem "Lịch sử thay đổi"). Priority không suy từ severity.

## Môi trường và chuẩn bị chung
**Môi trường chung**:
- https://restful-booker.herokuapp.com (API luyện tập **công khai, dùng chung**, dữ liệu bị đặt lại khoảng 10 phút một lần ở phút x1 giờ UTC)
- Client: Playwright 1.65.1 `APIRequestContext`, Node 26.1.0, Windows 11
- 2026-11-28 (BUG-55, BUG-59: 2026-11-29).
- Tài khoản quản trị: biến môi trường `RB_ADMIN_USERNAME` / `RB_ADMIN_PASSWORD` (giá trị công khai của tài liệu API, mục Auth; không ghi ở đây).

**Điều kiện trước chung**:
- Máy chủ đã thức (lần gọi đầu có thể chậm / 503: lỗi môi trường)
- **bắt đầu sau x1:35 và làm xong trước x0:50 (UTC)** (x0:ss / x1:ss = phút tận cùng 0 / 1 của mỗi 10 phút, giây ss; dữ liệu bị đặt lại ở phút x1, cửa sổ rủi ro x0:50 → x1:30) để dữ liệu không bị đặt lại giữa chừng
- Mỗi lần tái hiện dùng một `firstname` riêng và **chỉ** sửa / xóa booking mình tạo (kiểm `firstname` bằng `GET` ngay trước khi sửa / xóa, quy tắc L17).

**Chuẩn bị (bash + curl)**:
```bash
RB=https://restful-booker.herokuapp.com
FN="QA-RB102-BUG-$(date -u +%H%M%S)"      # firstname riêng cho lần tái hiện
AUTH="Authorization: Basic $(printf '%s:%s' "$RB_ADMIN_USERNAME" "$RB_ADMIN_PASSWORD" | base64)"
# Cách khác (như bộ test): TOKEN từ POST /auth, rồi dùng -H "Cookie: token=$TOKEN"
J=(-H "Content-Type: application/json" -H "Accept: application/json")
body() { echo "{\"firstname\":\"$FN\",\"lastname\":\"$1\",\"totalprice\":150,\"depositpaid\":false,\"bookingdates\":{\"checkin\":\"2031-01-10\",\"checkout\":\"2031-01-12\"},\"additionalneeds\":\"Breakfast\"}"; }   # TD-03
# Dọn dẹp mỗi id X đã tạo: GET thấy đúng firstname $FN rồi mới xóa
#   curl -s $RB/booking/X -H "Accept: application/json"   →   curl -i -X DELETE $RB/booking/X -H "$AUTH"   (201 Created)
```
**Dữ liệu chung** ([`test-data.md`](test-data.md)): booking chuẩn TD-03 (`body`), giá trị lỗi TD-08 (`totalprice`), TD-09 (`depositpaid`), TD-15 (thiếu trường); `X`, `Y`… là id booking do chính người tái hiện tạo.

**Tần suất**: mọi bug **100 %**: lần chạy chính thức (đọc `error_details`: mọi lỗi nằm đúng assertion của bug, Received khớp hiện trạng) và tái hiện độc lập **2/2 lần, kết quả giống nhau** (20/20 bug; số phần tử của danh sách chung đổi theo dữ liệu người khác nên không so).

---

## Chung: dữ liệu booking (`POST /booking` + `PUT /booking/:id` + `PATCH /booking/:id`)

<a id="bug-41"></a>
### BUG-41: [Tạo booking] Thiếu trường bắt buộc, `null` hoặc sai cấu trúc trả 500 thay vì 400
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking` (body JSON) · không cần quyền | Gửi booking thiếu trường hoặc sai cấu trúc thì máy chủ báo **lỗi nội bộ 500**, client không biết mình gửi sai gì |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | 7 biến thể thiếu (6 giá trị bắt buộc của Q1 a: `firstname`, `lastname`, `totalprice`, `depositpaid`, `bookingdates.checkin`, `bookingdates.checkout`, và cả object `bookingdates`) → **400**, không tạo booking (Q1 a, b) | **500** `Internal Server Error` (`text/plain`) ở cả 7 trường; không tạo booking (đúng) |
| 2 | Body `{}`, `[]` → **400** (Q1 b) | **500** `Internal Server Error` |
| 3 | `"totalprice": null`, `"depositpaid": null`, `"firstname": 12345`, `"bookingdates": "2031-01-10"` → **400** (Q1 b) | **500** `Internal Server Error` ở cả 4 |
| đối chứng | `PUT /booking/X` thiếu `firstname` → 400 (Q1 b) | **400** `Bad Request`, booking không đổi (đúng): chỉ `POST` sai |

| | |
|---|---|
| **Ticket** | `[id_bug_41]` |
| **Severity** | **Medium**: client nhận lỗi máy chủ thay vì lỗi dữ liệu, không tự sửa được request; không mất / hỏng dữ liệu (không tạo booking) |
| **Priority** | **P2**: client gửi đủ trường thì không gặp; nên sửa trong đợt này vì 5xx làm nhiễu giám sát lỗi máy chủ |
| **Liên quan** | AC-1 · Q1 (a, b) · TVP-006, TVP-008, TVP-009 · TC-004, TC-005, TC-007 · O-07, O-08, O-09 · cùng kiểu BUG-58 (lớp đọc body / `Content-Type`, khác chỗ sửa) và BUG-48 (tham số lọc) |
| **Dữ liệu** | TD-03, TD-15 |

**Các bước**:
1. `curl -i -X POST $RB/booking "${J[@]}" -d "{\"lastname\":\"$FN-nofn\",\"totalprice\":150,\"depositpaid\":false,\"bookingdates\":{\"checkin\":\"2031-01-10\",\"checkout\":\"2031-01-12\"},\"additionalneeds\":\"Breakfast\"}"` (bỏ `firstname`)
2. Lặp lại, mỗi lần bỏ một trường khác của `body 41-x` (6 trường còn lại, kể cả 2 trường con của `bookingdates`)
3. Gửi body `{}` rồi `[]`
4. Gửi `body` với `"totalprice":null`, `"depositpaid":null`, `"firstname":12345`, `"bookingdates":"2031-01-10"` (mỗi lần một thay đổi)
5. `curl -s "$RB/booking?firstname=$FN"` và `"$RB/booking?lastname=$FN-nofn"`.

**Mong đợi** (Q1 a, b): bước 1 → 4 đều **400**, không 5xx; bước 5 trả `[]` (không tạo booking).

**Thực tế**:
- Bước 1 → 4: **13/13** request trả `HTTP 500`, `Content-Type: text/plain; charset=utf-8`, body `Internal Server Error`.
- Bước 5: `[]` (không tạo booking: phần này đúng).
- Đối chứng `PUT` cùng lỗi thiếu `firstname` trả `400 Bad Request`.

**Lần chạy chính thức**:
- TC-004 (14 lỗi) mỗi trường `HTTP 400` → Expected `400`, Received `500` và `không 5xx` → Received `500`
- TC-005 (4 lỗi) `{}`, `[]` → Received `500`
- TC-007 (8 lỗi) 4 biến thể → Received `500`.
- Kiểm "không tạo booking" của 3 TC đều đạt.

**Evidence**:
- Tự động [TC-004](<evidence/bugs/[id_bug_41]_BUG-41/TC-004/README.md>) · [TC-005](<evidence/bugs/[id_bug_41]_BUG-41/TC-005/README.md>) · [TC-007](<evidence/bugs/[id_bug_41]_BUG-41/TC-007/README.md>)
- [tái hiện độc lập: 13 biến thể + đối chứng `PUT`](<evidence/bugs/[id_bug_41]_BUG-41/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- `POST` đọc trường lồng nhau (`bookingdates.checkin`…) mà không kiểm tồn tại / kiểu trước, nên lỗi `TypeError` thành 500; `PUT` có bước kiểm riêng nên trả 400.
- Nên dùng chung bước kiểm của `PUT` cho `POST`.

**Test tự động**: TC-004, TC-005, TC-007, `test.fail()`, tag `@BUG-41`. Khi sửa: chạy lại 3 TC + TC-041 (`PUT` thiếu trường, hồi quy).

---

<a id="bug-42"></a>
### BUG-42: [Dữ liệu booking] `depositpaid = false` bị lưu thành `true` (urlencoded, XML, JSON `"false"`) ở `POST`, `PUT`, `PATCH`
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `PUT /booking/:id`, `PATCH /booking/:id` · body urlencoded, XML, JSON | Booking "chưa cọc" bị lưu thành "đã cọc"; client dùng định dạng urlencoded / XML **không thể** tạo hay sửa booking chưa cọc |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Urlencoded `depositpaid=false` → lưu `false` ở cả 3 method (Q2 b) | Lưu **`true`** ở `POST`, `PUT`, `PATCH` (body trả về và `GET`) |
| 2 | XML `<depositpaid>false</depositpaid>` → lưu `false` ở cả 3 method (Q2 b, O-44) | Lưu **`true`** ở `POST`, `PUT`, `PATCH` |
| 3 | JSON `"depositpaid": "false"` / `"true"` / `"abc"` / `0` / `1` → **400**, không tạo / không sửa (Q2 d) | `POST` **200**: `"false"` → `true`, `"true"` → `true`, `"abc"` → `true`, `0` → `false`, `1` → `true`; `PUT` `"false"` → 200 lưu `true`, `PUT` `0` → 200 lưu `false`; `PATCH` `"false"` → 200 lưu `true` |
| đối chứng | JSON boolean `false` → lưu `false` (TVP-058) | Đúng ở `POST` và `PATCH`; urlencoded / XML `true` cũng lưu đúng (TC-057, TC-059 PASS) |

| | |
|---|---|
| **Ticket** | `[id_bug_42]` |
| **Severity** | **High**: sai dữ liệu tiền cọc âm thầm (200), đảo nghĩa ("chưa cọc" thành "đã cọc"); với định dạng urlencoded là định dạng tài liệu công bố ("URLencoded example usage") |
| **Priority** | **P1**: khách chưa cọc bị ghi đã cọc dẫn tới sai đối soát tiền; không có cách nào lưu `false` bằng urlencoded / XML |
| **Liên quan** | AC-1, AC-4, AC-5, AC-8 · Q2 (b, d) · TVP-013, TVP-047, TVP-059 (dương tính TVP-058) · TC-012, TC-045, TC-051, TC-058 · O-11, O-37, O-44 |
| **Dữ liệu** | TD-03 (`depositpaid: false`), TD-09 |

**Các bước**:
1. Urlencoded: `curl -i -X POST $RB/booking -H "Content-Type: application/x-www-form-urlencoded" -H "Accept: application/json" --data "firstname=$FN&lastname=42-ue&totalprice=150&depositpaid=false&bookingdates%5Bcheckin%5D=2031-01-10&bookingdates%5Bcheckout%5D=2031-01-12&additionalneeds=Breakfast"` → ghi id `U`, `curl -s $RB/booking/U -H "Accept: application/json"`
2. XML: `curl -i -X POST $RB/booking -H "Content-Type: text/xml" -H "Accept: application/json" -d "<booking><firstname>$FN</firstname><lastname>42-xml</lastname><totalprice>150</totalprice><depositpaid>false</depositpaid><bookingdates><checkin>2031-01-10</checkin><checkout>2031-01-12</checkout></bookingdates><additionalneeds>Breakfast</additionalneeds></booking>"`, `GET` lại
3. JSON: `POST` `body 42-json` với `"depositpaid":"false"` (rồi `"abc"`, `0`, `1`), `GET` lại
4. Tạo booking `B` bằng `body 42-b` (JSON `false`), `GET B` kiểm `firstname`
5. `PUT /booking/B` urlencoded đủ trường với `depositpaid=false` (`-H "$AUTH"`), `GET B`
6. Đặt lại: `curl -X PATCH $RB/booking/B "${J[@]}" -H "$AUTH" -d '{"depositpaid":false}'`
7. `PATCH /booking/B` urlencoded `--data "depositpaid=false"`, `GET B`, đặt lại
8. Lặp bước 5, 7 với XML (`PATCH` body `<booking><depositpaid>false</depositpaid></booking>`), rồi JSON `"depositpaid":"false"`.

**Mong đợi** (Q2 b, d):
- Bước 1, 2, 5, 7, 8 (urlencoded / XML) → 200 và `GET` thấy `"depositpaid":false`
- Bước 3 và bước 8 (JSON chuỗi / số) → **400**, không tạo / không đổi booking.

**Thực tế**:
- Mọi biến thể urlencoded / XML trả **200** với body `"depositpaid":true` và `GET` sau đó `"depositpaid":true` (6/6: 2 định dạng × 3 method).
- JSON: `POST` `"false"`, `"abc"`, `1` → 200 tạo booking `depositpaid:true`; `0` → 200 `false`; `PUT` `"false"` → 200 `true`, `PUT` `0` → 200 `false`; `PATCH` `"false"` → 200 `true`.
- Đối chứng JSON boolean `false` (bước 4, 6) → `false` đúng.

**Lần chạy chính thức**:
- TC-058 (12 lỗi) urlencoded + XML × `POST` / `PUT` / `PATCH`, `depositpaid false (boolean)` → Expected `false`, Received `true` (body và `GET`)
- TC-012 (10 lỗi) 5 giá trị JSON (`"false"`, `"true"`, `"abc"`, `0`, `1`) `HTTP 400` → Received `200`, booking được tạo
- TC-045 (4 lỗi), TC-051 (4 lỗi) `PUT` / `PATCH` `"false"`, `0` → Received `200`, booking đổi.

**Evidence**:
- Tự động [TC-058](<evidence/bugs/[id_bug_42]_BUG-42/TC-058/README.md>) · [TC-012](<evidence/bugs/[id_bug_42]_BUG-42/TC-012/README.md>) · [TC-045](<evidence/bugs/[id_bug_42]_BUG-42/TC-045/README.md>) · [TC-051](<evidence/bugs/[id_bug_42]_BUG-42/TC-051/README.md>)
- [tái hiện độc lập: 13 biến thể + 2 đối chứng](<evidence/bugs/[id_bug_42]_BUG-42/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Giá trị được ép kiểu bằng "truthy" (`Boolean(x)`): chuỗi `"false"` khác rỗng nên thành `true`; urlencoded / XML luôn gửi chuỗi nên luôn `true`.
- Cần đổi chuỗi `"true"` / `"false"` của urlencoded / XML đúng nghĩa và chỉ nhận boolean với JSON.

**Test tự động**:
- TC-012, TC-045, TC-051, TC-058, `test.fail()`, tag `@BUG-42`.
- Khi sửa: chạy lại 4 TC + TC-057, TC-059 (urlencoded / XML `true`, hồi quy).

---

<a id="bug-43"></a>
### BUG-43: [Dữ liệu booking] `totalprice` bị cắt phần lẻ, giá trị không phải số được nhận và lưu `null`
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `PUT /booking/:id`, `PATCH /booking/:id` · body JSON | Giá tiền có số lẻ bị cắt; giá gửi sai kiểu vẫn được nhận (200) và lưu `null` hoặc ép sang số |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Giá tối đa 2 chữ số lẻ lưu **đúng giá trị gửi** (Q2 a) | `POST` `99.99` → lưu **`99`**; `PATCH` `10.75` → **`10`** (body trả về và `GET`) |
| 2 | 3 chữ số lẻ (`0.005`) → **400**, không tạo (Q2 a) | 200, tạo booking, lưu **`0`** |
| 3 | Chuỗi / boolean (`"abc"`, `true`, `"150"`) → **400**, không tạo / không sửa (Q2 b) | `POST` `"abc"`, `true` → 200 lưu **`null`**; `PUT` `true` → 200 lưu `null`; `PUT` `"150"` → 200 lưu `150` |
| 4 | `PATCH` `"totalprice": null` → **400**, giữ nguyên (Q1 d, Q2 b) | 200, lưu **`null`** |
| đối chứng | `PUT` `"totalprice": null` → 400 (Q2 b) | **400**, booking không đổi (đúng): cùng giá trị mà `PUT` từ chối, `PATCH` nhận |

| | |
|---|---|
| **Ticket** | `[id_bug_43]` |
| **Severity** | **High**: mất dữ liệu tiền âm thầm (200), booking có giá `null` |
| **Priority** | **P1**: sai số tiền ở luồng chính (tạo / sửa booking với giá có số lẻ là trường hợp thường gặp) |
| **Liên quan** | AC-1, AC-4, AC-5 · Q2 (a, b), Q1 d · TVP-010, TVP-011 · TC-008, TC-009, TC-044, TC-050 · O-10, O-39 · cùng trường với BUG-57 (giá âm) |
| **Dữ liệu** | TD-03, TD-08 |

**Các bước**:
1. `POST` `body 43-a` với `"totalprice":99.99`, `GET` lại
2. `POST` với `"totalprice":0.005`, rồi `"abc"`, rồi `true`
3. Tạo `C` (`body 43-c`), `GET C` kiểm `firstname`
4. `PUT /booking/C` đủ trường với `"totalprice":true` (`-H "$AUTH"`), `GET C`; lặp với `"150"` và `null`
5. `curl -X PATCH $RB/booking/C "${J[@]}" -H "$AUTH" -d '{"totalprice":10.75}'`, `GET C`
6. `PATCH` `{"totalprice":null}`, `GET C`.

**Mong đợi** (Q2 a, b; Q1 d):
- Bước 1 lưu `99.99`
- Bước 2 → 400, không tạo
- Bước 4 `true`, `"150"`, `null` → 400, `C` giữ nguyên
- Bước 5 lưu `10.75`
- Bước 6 → 400, giữ `10.75`.

**Thực tế**:
- Bước 1: 200, `"totalprice":99` (body và `GET`).
- Bước 2: 200, tạo booking với `0`, `null`, `null`.
- Bước 4: `true` → 200 lưu `null`; `"150"` → 200 lưu `150`; `null` → **400** (đúng).
- Bước 5: 200 lưu `10`.
- Bước 6: 200 lưu `null`.

**Lần chạy chính thức**:
- TC-009 (6 lỗi) `99.99` → Received `99`, `0.01` → `0`, `0.005` `HTTP 400` → `200`
- TC-008 (6 lỗi) `"abc"`, `"150"`, `true` → `200`, booking được tạo
- TC-044 (6 lỗi) `PUT` 3 giá trị → `200`, booking đổi (`totalprice` `null` / `150`)
- TC-050 (12 lỗi) `PATCH` `"abc"`, `"150"`, `true`, `null`, `0.005` → `200`, `10.75` → Received `10`.

**Evidence**:
- Tự động [TC-008](<evidence/bugs/[id_bug_43]_BUG-43/TC-008/README.md>) · [TC-009](<evidence/bugs/[id_bug_43]_BUG-43/TC-009/README.md>) · [TC-044](<evidence/bugs/[id_bug_43]_BUG-43/TC-044/README.md>) · [TC-050](<evidence/bugs/[id_bug_43]_BUG-43/TC-050/README.md>)
- [tái hiện độc lập: 8 biến thể + đối chứng](<evidence/bugs/[id_bug_43]_BUG-43/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Giá được đọc bằng `parseInt` (cắt phần lẻ, chữ thành `NaN` rồi `null` khi ghi JSON)
- `PATCH` không qua bước kiểm `null` mà `PUT` có.

**Test tự động**: TC-008, TC-009, TC-044, TC-050, `test.fail()`, tag `@BUG-43`. Khi sửa: chạy lại 4 TC + TC-010 (giá nguyên, `0`, rất lớn: hồi quy).

---

<a id="bug-44"></a>
### BUG-44: [Dữ liệu booking] Ngày không hợp lệ được nhận (200) và lưu sai: `0NaN-aN-aN`, ngày bị cuộn, lệch ngày
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `PATCH /booking/:id`, 🆕 `PUT /booking/:id` · `bookingdates.checkin` / `checkout` | Ngày sai định dạng hoặc không tồn tại vẫn được nhận và **lưu thành ngày khác** (hoặc chuỗi hỏng `0NaN-aN-aN`) |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Ngày không phải `CCYY-MM-DD` có thật (`"abc"`, `""`, `15/01/2031`, `2031-13-45`) → **400**, không tạo (Q3 a) | 200, lưu **`0NaN-aN-aN`** |
| 2 | Ngày không tồn tại (`2031-02-30`, `2046-04-31`) → **400** (Q3 a) | 200, lưu ngày **bị cuộn**: `2031-03-02`, `2046-05-01` |
| 3 | Năm ngoài 0001 → 9999 (`10000-01-01`) → **400** (Q3 d) | 200, lưu **`0000-01-01`** |
| 4 | `10/01/2031` (DD/MM/YYYY) → **400** (Q3 a) | 200, hiểu theo MM/DD: lưu **`2031-10-01`** |
| 5 | Ngày có giờ / múi giờ / số mili giây → **400** (Q3 a) | 200; `2031-01-10T01:00:00+07:00` → lưu **`2031-01-09`** (lùi 1 ngày); số `1925078400000` → `2031-01-02`; `…T23:30:00Z` → cắt giờ |
| 6 | `PATCH` ngày sai → **400**, giữ nguyên (Q3 a) | 200; `checkin "abc"` → `0NaN-aN-aN`, `2031-02-30` → cuộn, năm 10000 → `0000-01-01` |
| 7 🆕 | `PUT` ngày sai → **400**, giữ nguyên (Q3 a) | 200; `checkin "2031-02-30"` → lưu **`2031-03-02`**, booking bị thay (tái hiện độc lập 2/2, chưa có TC) |

| | |
|---|---|
| **Ticket** | `[id_bug_44]` |
| **Severity** | **High**: dữ liệu ngày ở trú bị hỏng / đổi sang ngày khác âm thầm (200); `0NaN-aN-aN` làm hỏng lọc theo ngày và mọi client đọc ngày |
| **Priority** | **P1**: đặt phòng sai ngày là sai nghiệp vụ chính; lệch ngày theo múi giờ xảy ra cả với client gửi kèm giờ một cách "hợp lý" |
| **Liên quan** | AC-1, AC-4, AC-5 · Q3 (a, d) · TVP-014, TVP-015 (dương tính TVP-058) · TC-013 (`@full`), TC-014, TC-052 · O-12, O-24, O-39 · BUG-45 (cùng triệu chứng `0NaN-aN-aN` nhưng khác chỗ sửa) |
| **Dữ liệu** | TD-03, bảng ngày lỗi trong [`test-data.md`](test-data.md) |

**Các bước**:
1. `POST` `body 44-1` với `"bookingdates":{"checkin":"abc","checkout":"2031-01-12"}`, `GET` lại
2. Lặp với `checkin` `""`, `"2031-02-30"` (checkout `2031-03-05`), `"2046-04-31"` (checkout `2046-05-05`), `"10/01/2031"`, `"2031-01-10T01:00:00+07:00"`; và `checkout` `"10000-01-01"`
3. Tạo `D` (`body 44-d`), `GET D` kiểm `firstname`
4. `curl -X PATCH $RB/booking/D "${J[@]}" -H "$AUTH" -d '{"bookingdates":{"checkin":"abc","checkout":"2031-01-12"}}'`, `GET D`
5. `PUT /booking/D` đủ trường với `"checkin":"2031-02-30","checkout":"2031-03-05"`, `GET D`.

**Mong đợi** (Q3 a, d):
- Mọi bước gửi ngày sai → **400**, không tạo booking, `D` giữ `2031-01-10` / `2031-01-12`
- Không bao giờ lưu giá trị khác ngày đã gửi.

**Thực tế**:
- Mọi request trả **200**.
- Lưu: `"abc"`, `""` → `0NaN-aN-aN`; `2031-02-30` → `2031-03-02`; `2046-04-31` → `2046-05-01`; `10/01/2031` → `2031-10-01`; `…+07:00` → `2031-01-09`; `10000-01-01` → `0000-01-01`.
- `PATCH` → `checkin` `0NaN-aN-aN`. 🆕 `PUT` → `checkin` `2031-03-02`, lastname mới được ghi.

**Lần chạy chính thức**:
- TC-013 (24 lỗi, 8 biến thể) mỗi biến thể `HTTP 400` → Received `200`, `không tạo booking` → id được tạo, `không lưu ngày hỏng / bị cuộn` → Received `0NaN-aN-aN` / `2031-10-01` / `2031-03-02` / `2046-05-01` / `0000-01-01`
- TC-014 (8 lỗi) → `200`, lưu `2031-01-09`, `2031-01-02`
- TC-052 (9 lỗi) `PATCH` 3 biến thể → `200`, booking đổi, có ngày hỏng.

**Evidence**:
- Tự động [TC-013](<evidence/bugs/[id_bug_44]_BUG-44/TC-013/README.md>) · [TC-014](<evidence/bugs/[id_bug_44]_BUG-44/TC-014/README.md>) · [TC-052](<evidence/bugs/[id_bug_44]_BUG-44/TC-052/README.md>)
- [tái hiện độc lập: 7 biến thể `POST` + `PATCH` + `PUT` 🆕](<evidence/bugs/[id_bug_44]_BUG-44/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Ngày được đưa qua `new Date(...)` rồi định dạng lại theo giờ địa phương máy chủ: chuỗi sai thành `Invalid Date` (`NaN`), ngày tràn bị cuộn, ngày có múi giờ đổi sang ngày khác.
- Cần kiểm định dạng `CCYY-MM-DD` và ngày có thật **trước** khi chuyển, lưu nguyên chuỗi.

**Test tự động**:
- TC-013 (`@full`), TC-014, TC-052, `test.fail()`, tag `@BUG-44`.
- Biến thể `PUT` 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại 3 TC + TC-015 (ngày biên `0001-01-01`, `9999-12-31`, năm nhuận: hồi quy).

---

<a id="bug-55"></a>
### BUG-55: [Dữ liệu booking] Trường chuỗi nhận giá trị rỗng, chỉ khoảng trắng, `null` hoặc sai kiểu (200)
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `PATCH /booking/:id`, 🆕 `PUT /booking/:id` · `firstname`, `lastname`, `additionalneeds` | Booking không tên, tên `null` hoặc ghi chú là số / object / boolean vẫn được lưu; `PATCH` xóa được tên của booking đang có |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST` tên rỗng / chỉ khoảng trắng (`"firstname": ""`, `"lastname": "   "`) → **400**, không tạo (Q1 c) | 200, tạo booking, lưu `""` (cả `"   "` cũng thành `""`: bị cắt, BUG-59) |
| 2 | `POST` `additionalneeds` khác chuỗi (`42`, `{"a":1}`, `false`) → **400**, không tạo (Q1 f) | 200, tạo booking, lưu **nguyên kiểu** `42`, `{"a":1}`, `false` |
| 3 | `PATCH` trường bắt buộc thành `null` / rỗng / khoảng trắng (`{"firstname":null}`, `{"lastname":""}`, `{"firstname":"   "}`) → **400**, giữ nguyên (Q1 c, d) | 200, lưu `null`, `""`, `"   "` (body trả về và `GET`) |
| 4 🆕 | `PATCH` `{"additionalneeds":42}` → **400**, giữ nguyên (Q1 f) | 200, lưu `42` (tái hiện độc lập 2/2, chưa có TC) |
| 5 🆕 | `PUT` đủ trường với `"lastname": ""` → **400**, giữ nguyên (Q1 c) | 200, lưu `""` (tái hiện độc lập 2/2, chưa có TC) |

| | |
|---|---|
| **Ticket** | `[id_bug_55]` |
| **Severity** | **Low**: chỉ gặp khi client gửi giá trị sai; không mất tiền / ngày, nhưng booking không tên hoặc trường sai kiểu làm client đọc dữ liệu dễ lỗi |
| **Priority** | **P2** (2026-12-03, trước là P3): booking không tên / sai kiểu là dữ liệu sai không liên quan tiền, không phải vệ sinh API; client kiểm dữ liệu trước khi gửi thì tránh được. Nên sửa cùng đợt kiểm trường của BUG-41 (cùng lớp kiểm trường) |
| **Liên quan** | AC-1, AC-4, AC-5 · Q1 (c, d, f) · knowledge-base SD-103 Q4 · TVP-018, TVP-064 · TC-003, TC-017, TC-053 · O-09, O-14, O-24, O-40 · BUG-41 (cùng lớp kiểm trường, khác điểm kiểm: ở đây nhận 200 chứ không 5xx), BUG-59 (cắt khoảng trắng) |
| **Dữ liệu** | TD-03, TD-12, TD-14 |

**Các bước**:
1. `curl -i -X POST $RB/booking "${J[@]}" -d "$(body $FN-55-rong | sed 's/"firstname":"[^"]*"/"firstname":""/')"` (firstname rỗng; lastname chứa `$FN` để tìm lại và dọn)
2. `POST` `body` với `"lastname":"   "`
3. `POST` `body 55-addl` với `"additionalneeds":42`, rồi `{"a":1}`, rồi `false`
4. Tạo `X` (`body $FN-55-x`), `GET X` kiểm tên
5. `curl -i -X PATCH $RB/booking/X "${J[@]}" -H "$AUTH" -d '{"firstname":null}'`, `GET X`; đặt lại tên bằng `PATCH` `{"firstname":"<FN>","lastname":"<FN>-55-x"}`
6. Lặp bước 5 với `{"lastname":""}`, `{"firstname":"   "}`, `{"additionalneeds":42}`
7. `PUT /booking/X` đủ trường với `"lastname":""` (`-H "$AUTH"`), `GET X`.

**Mong đợi** (Q1 c, d, f): bước 1 → 3 trả **400** và không tạo booking; bước 5 → 7 trả **400**, `X` giữ nguyên.

**Thực tế**:
- Mọi request **200**.
- Bước 1: lưu `firstname` `""`; bước 2: lưu `lastname` `""`; bước 3: lưu `additionalneeds` `42`, `{"a":1}`, `false` đúng kiểu đã gửi.
- Bước 5, 6: `GET X` thấy `firstname` `null`, `lastname` `""`, `firstname` `"   "`, `additionalneeds` `42`. 🆕 Bước 7: `lastname` `""`.

**Lần chạy chính thức**:
- TC-003 (8 lỗi) 4 kiểu `additionalneeds` (`42`, object, mảng, `false`) `HTTP 400` → Received `200`, booking được tạo
- TC-017 (8 lỗi) `firstname ''`, `lastname ''`, `lastname '   '`, `firstname '\t'` → `200`, booking được tạo
- TC-053 (6 lỗi) `PATCH` 3 biến thể → `200`, `GET` khác mốc (`null` / `""` / `"   "`).

**Evidence**:
- Tự động [TC-003](<evidence/bugs/[id_bug_55]_BUG-55/TC-003/README.md>) · [TC-017](<evidence/bugs/[id_bug_55]_BUG-55/TC-017/README.md>) · [TC-053](<evidence/bugs/[id_bug_55]_BUG-55/TC-053/README.md>)
- [tái hiện độc lập: 5 biến thể `POST` + 4 `PATCH` + `PUT` 🆕](<evidence/bugs/[id_bug_55]_BUG-55/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- `POST` / `PATCH` / `PUT` chỉ kiểm **có khóa** (không `undefined`), không kiểm kiểu chuỗi và độ dài sau khi cắt khoảng trắng
- `PATCH` gộp mọi giá trị gửi lên, kể cả `null`.

**Test tự động**:
- TC-003, TC-017, TC-053, `test.fail()`, tag `@BUG-55`.
- Biến thể `PATCH additionalneeds` và `PUT lastname ""` 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại 3 TC + TC-018 (chuỗi hợp lệ đa dạng, hồi quy).

---

<a id="bug-56"></a>
### BUG-56: [Dữ liệu booking] `checkout` trước hoặc bằng `checkin` vẫn được nhận (200)
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `PUT /booking/:id`, 🆕 `PATCH /booking/:id` · `bookingdates` | Booking trả phòng **trước** (hoặc cùng ngày) nhận phòng vẫn được lưu |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST` checkout trước checkin (`2031-01-12` → `2031-01-10`) → **400**, không tạo (Q3 b) | 200, tạo booking, lưu đúng 2 ngày đã gửi |
| 2 | `POST` checkout bằng checkin (`2031-01-10` → `2031-01-10`) → **400** (Q3 b: ít nhất 1 đêm) | 200, tạo booking |
| 3 | `PUT` trước / bằng (`2032-02-05` → `2032-02-01`, `2032-02-01` → `2032-02-01`) → **400**, giữ nguyên (Q3 b) | 200, booking bị thay (lastname mới, ngày sai) |
| 4 🆕 | `PATCH` `{"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"}}` → **400**, giữ nguyên (Q3 b) | 200, lưu ngày sai (tái hiện độc lập 2/2, chưa có TC) |
| đối chứng | `POST` `2031-01-10` → `2031-01-12` (2 đêm) → 200 (Q3 b) | 200, tạo booking (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_56]` |
| **Severity** | **Medium**: booking vô lý về nghiệp vụ (số đêm âm / bằng 0) được lưu; client tính tiền / lịch phòng theo 2 ngày sẽ sai |
| **Priority** | **P2**: client gửi ngày đúng thì không gặp; nên sửa trong đợt này vì dữ liệu sai lưu vĩnh viễn và ảnh hưởng lọc theo ngày (AC-3) |
| **Liên quan** | AC-1, AC-4, AC-5 · Q3 b · TVP-017 · TC-016, TC-046 · O-13 · BUG-44 (cùng `bookingdates`, khác điểm kiểm: định dạng một ngày) |
| **Dữ liệu** | TD-03, TD-11 |

**Các bước**:
1. `POST` `body 56-truoc` với `"bookingdates":{"checkin":"2031-01-12","checkout":"2031-01-10"}`, đọc phản hồi
2. Lặp với `2031-01-10` / `2031-01-10` (lastname `56-bang`)
3. Tạo `X` (`body 56-x`: `2031-01-10` → `2031-01-12`), `GET X` kiểm tên
4. `PUT /booking/X` đủ trường (`body 56-x-put-truoc`) với `"checkin":"2032-02-05","checkout":"2032-02-01"` (`-H "$AUTH"`), `GET X`
5. Lặp bước 4 với `2032-02-01` / `2032-02-01`
6. `curl -i -X PATCH $RB/booking/X "${J[@]}" -H "$AUTH" -d '{"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"}}'`, `GET X`.

**Mong đợi** (Q3 b): bước 1, 2 → **400**, không tạo; bước 4 → 6 → **400**, `X` giữ nguyên; bước 3 → 200.

**Thực tế**:
- Mọi request **200**.
- Bước 1, 2: tạo booking, lưu `{"checkin":"2031-01-12","checkout":"2031-01-10"}` và `{"checkin":"2031-01-10","checkout":"2031-01-10"}`.
- Bước 4, 5: `GET X` thấy lastname `56-x-put-truoc` / `56-x-put-bang` với ngày đã gửi. 🆕 Bước 6: `GET X` `{"checkin":"2031-01-20","checkout":"2031-01-15"}`.

**Lần chạy chính thức**:
- TC-016 (4 lỗi) trước / bằng: `HTTP 400` → Received `200`, booking được tạo
- TC-046 (4 lỗi) `PUT` trước / bằng: `400` → `200`, `GET` khác mốc (lastname `TC-046-moi`).

**Evidence**:
- Tự động [TC-016](<evidence/bugs/[id_bug_56]_BUG-56/TC-016/README.md>) · [TC-046](<evidence/bugs/[id_bug_56]_BUG-56/TC-046/README.md>)
- [tái hiện độc lập: `POST` + `PUT` + `PATCH` 🆕 + đối chứng](<evidence/bugs/[id_bug_56]_BUG-56/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Không có bước so sánh 2 ngày ở cả 3 method
- Thêm kiểm `checkout > checkin` sau khi kiểm định dạng ngày (BUG-44), áp cho kết quả **sau khi gộp** của `PATCH`.

**Test tự động**:
- TC-016, TC-046, `test.fail()`, tag `@BUG-56`.
- Biến thể `PATCH` 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại 2 TC + TC-015 (ngày biên hợp lệ, hồi quy).

---

<a id="bug-57"></a>
### BUG-57: [Dữ liệu booking] Giá âm được nhận (200) và lưu
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, 🆕 `PUT /booking/:id`, 🆕 `PATCH /booking/:id` · `totalprice` | Booking có tổng tiền âm vẫn được lưu |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST` `"totalprice": -1`, `-100` → **400**, không tạo (Q2 c) | 200, tạo booking, lưu `-1`, `-100` |
| 2 🆕 | `PUT` đủ trường với `"totalprice": -100` → **400**, giữ nguyên (Q2 c) | 200, lưu `-100` (tái hiện độc lập 2/2, chưa có TC) |
| 3 🆕 | `PATCH` `{"totalprice":-1}` → **400**, giữ nguyên (Q2 c) | 200, lưu `-1` (tái hiện độc lập 2/2, chưa có TC) |
| đối chứng | `POST` `"totalprice": 0` → 200, lưu `0` (Q2 c: 0 hợp lệ) | 200, lưu `0` (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_57]` |
| **Severity** | **Low**: chỉ gặp khi client gửi giá âm; giá trị lưu đúng như đã gửi (không bị đổi), dễ phát hiện khi đọc |
| **Priority** | **P1** (2026-12-03, trước là P3): giá âm là số tiền sai được lưu (tiêu chí P1: sai tiền; P2 chỉ dành cho dữ liệu sai không liên quan tiền). Severity Low giữ nguyên vì chỉ gặp khi client gửi giá âm. Nên sửa cùng BUG-43 (cùng trường `totalprice`, cùng chỗ kiểm giá) |
| **Liên quan** | AC-1, AC-4, AC-5 · Q2 c · TVP-012 · TC-011 · O-10 · BUG-43 (cùng trường, khác điểm kiểm: ép kiểu / số lẻ) |
| **Dữ liệu** | TD-03, TD-08 |

**Các bước**:
1. `POST` `body 57-am1` với `"totalprice":-1`; lặp với `-100` (lastname `57-am100`)
2. Tạo `X` (`body 57-x` với `"totalprice":0`), `GET X`
3. `PUT /booking/X` đủ trường (`body 57-x-put`) với `"totalprice":-100` (`-H "$AUTH"`), `GET X`
4. `curl -i -X PATCH $RB/booking/X "${J[@]}" -H "$AUTH" -d '{"totalprice":-1}'`, `GET X`.

**Mong đợi** (Q2 c): bước 1, 3, 4 → **400**, không tạo / không đổi; bước 2 → 200, giá `0`.

**Thực tế**:
- Bước 1: 200, tạo 2 booking, giá `-1`, `-100`.
- Bước 2: 200, giá `0` (đúng). 🆕 Bước 3: 200, `GET X` giá `-100`. 🆕 Bước 4: 200, `GET X` giá `-1`.

Lần chạy chính thức: TC-011 (4 lỗi) `-1`, `-100`: `HTTP 400` → Received `200`, `không tạo booking` → id được tạo.

**Evidence**: tự động [TC-011](<evidence/bugs/[id_bug_57]_BUG-57/TC-011/README.md>) · [tái hiện độc lập: `POST` + `PUT` / `PATCH` 🆕 + đối chứng `0`](<evidence/bugs/[id_bug_57]_BUG-57/manual/README.md>)

**Ghi chú cho dev** (dự đoán): không có kiểm `totalprice >= 0` ở cả 3 method.

**Test tự động**:
- TC-011, `test.fail()`, tag `@BUG-57`.
- Biến thể `PUT` / `PATCH` 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-011 + TC-010 (giá `0`, nguyên, lớn: hồi quy).

---

<a id="bug-58"></a>
### BUG-58: [Tạo booking] Thiếu / sai `Content-Type` hoặc body rỗng trả 500 thay vì 415 / 400
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking` (🆕 `PUT` / `PATCH /booking/:id`) · header `Content-Type` | Body không đọc được làm máy chủ báo **lỗi nội bộ 500**; ở `PATCH` thiếu `Content-Type` lại trả **200** mà không sửa gì |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST` **không có** `Content-Type`, body JSON → **415**, không tạo (Q9 b) | **500** `Internal Server Error` (`text/plain`); không tạo booking (đúng) |
| 2 | `POST` `Content-Type: text/plain`, body JSON → **415** (Q9 b) | **500** `Internal Server Error` |
| 3 | `POST` `Content-Type: application/xml`, body XML → **415** (Q9 b; `application/xml` cho body là cải tiến IMP-11) | **500** `Internal Server Error` |
| 4 | `POST` `Content-Type: application/json`, body rỗng (0 byte) → **400** (Q9 b) | **500** `Internal Server Error` |
| 5 🆕 | `PUT` **không có** `Content-Type`, body JSON đủ trường → **415**, giữ nguyên (Q9 b) | **400** `Bad Request`, booking giữ nguyên (không 5xx; chỉ sai mã) |
| 6 🆕 | `PATCH` **không có** `Content-Type`, body `{"lastname":…}` → **415**, giữ nguyên (Q9 b) | **200** JSON trả booking **không đổi**: client tưởng đã sửa xong nhưng không có gì được ghi |
| đối chứng | `POST` `application/json`, JSON hỏng `{"firstname":` → 400 (O-08) | **400** `Bad Request` (đúng); sau 5 request tìm theo tên: 0 booking (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_58]` |
| **Severity** | **Medium**: client nhận lỗi máy chủ thay vì lỗi định dạng, không biết sửa request; `PATCH` báo thành công mà không ghi (mất thao tác âm thầm) |
| **Priority** | **P2**: client gửi đúng `Content-Type` thì không gặp; nên sửa trong đợt này vì 5xx làm nhiễu giám sát lỗi máy chủ và `PATCH` 200 giả gây mất dữ liệu người dùng nhập. **Đã chốt (người dùng, 2026-11-29, theo đề xuất)**: biến thể 🆕 `PATCH` không `Content-Type` (200 mà không ghi) là biến thể của BUG-58, giữ **Medium / P2**, không nâng |
| **Liên quan** | AC-1, AC-4, AC-5, AC-8 · Q9 b · TVP-008, TVP-048 · TC-023 · O-08, O-17 · cùng kiểu BUG-41 (khác chỗ sửa: lớp đọc body chạy trước lớp kiểm trường) |
| **Dữ liệu** | TD-03, TD-16, TD-17, TD-19 |

**Các bước** (curl tự thêm `Content-Type: application/x-www-form-urlencoded` khi có `-d`: dùng `-H "Content-Type:"` để **bỏ** header):
1. `curl -i -X POST $RB/booking -H "Accept: application/json" -H "Content-Type:" -d "$(body 58-khong-ct)"`
2. `curl -i -X POST $RB/booking -H "Accept: application/json" -H "Content-Type: text/plain" -d "$(body 58-text-plain)"`
3. Như bước 2 với `-H "Content-Type: application/xml"` và body XML TD-19 (lastname `58-app-xml`)
4. `curl -i -X POST $RB/booking "${J[@]}" --data-binary ""`
5. Đối chứng: `curl -i -X POST $RB/booking "${J[@]}" --data-binary '{"firstname":'`
6. `curl -s "$RB/booking?firstname=$FN"`
7. Tạo `X` (`body 58-x`), `GET X` kiểm tên; `curl -i -X PUT $RB/booking/X -H "Accept: application/json" -H "Content-Type:" -H "$AUTH" -d "$(body 58-x-put)"`, `GET X`
8. `curl -i -X PATCH $RB/booking/X -H "Accept: application/json" -H "Content-Type:" -H "$AUTH" -d '{"lastname":"58-x-patch"}'`, `GET X`.

**Mong đợi** (Q9 b): bước 1 → 3, 7, 8 → **415**; bước 4 → **400**; không 5xx; bước 6 trả `[]`; `X` giữ lastname `58-x`.

**Thực tế**:
- Bước 1 → 4: **4/4** `HTTP 500`, `text/plain; charset=utf-8`, `Internal Server Error`.
- Bước 5: `400 Bad Request` (đúng).
- Bước 6: `[]` (không tạo: đúng). 🆕 Bước 7: `400 Bad Request`, `X` giữ nguyên. 🆕 Bước 8: `200 application/json` body là booking cũ (lastname `58-x`), `GET X` lastname `58-x`.

Lần chạy chính thức: TC-023 (8 lỗi) 4 biến thể: `HTTP 415` / `400` → Received `500`; `không 5xx` → Received `500`. Kiểm "không tạo booking" đạt.

**Evidence**:
- Tự động [TC-023](<evidence/bugs/[id_bug_58]_BUG-58/TC-023/README.md>)
- [tái hiện độc lập: 4 biến thể `POST` + `PUT` / `PATCH` 🆕 + 2 đối chứng (request gửi thô)](<evidence/bugs/[id_bug_58]_BUG-58/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- `POST` đọc `req.body.bookingdates…` khi bộ đọc body không chạy (không khớp `Content-Type`) nên `req.body` rỗng → `TypeError` → 500
- `PUT` có bước kiểm trường nên trả 400
- `PATCH` gộp body rỗng nên không đổi gì mà vẫn 200.
- Cần kiểm `Content-Type` (→ 415) và body rỗng (→ 400) **trước** khi xử lý, chung cho 3 method.

**Test tự động**:
- TC-023, `test.fail()`, tag `@BUG-58`.
- Biến thể `PUT` / `PATCH` 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-023 + TC-006, TC-024 (JSON hỏng, `Content-Type` không khớp body: hồi quy).

---

<a id="bug-59"></a>
### BUG-59: [Dữ liệu booking] Server cắt khoảng trắng đầu cuối của `firstname` / `lastname` khi lưu
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, 🆕 `PUT /booking/:id` · `firstname`, `lastname` | Tên gửi có khoảng trắng đầu cuối bị lưu thành tên khác (đã cắt); trái yêu cầu "lưu giống từng trường đã gửi" |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST` `"lastname": "  59-Pad  "` (10 ký tự) → lưu nguyên văn (AC-1, Q1 e) | Lưu **`"59-Pad"`** (6 ký tự) ở body trả về và `GET` |
| 2 | `POST` `"firstname": "  <tên>  "` → lưu nguyên văn (AC-1, Q1 e) | Lưu đã cắt `"<tên>"` |
| 3 🆕 | `PUT` đủ trường với `"lastname": "  59-put  "` → lưu nguyên văn (AC-4, Q1 e) | Lưu **`"59-put"`** (tái hiện độc lập 2/2, chưa có TC) |
| đối chứng | `additionalneeds` `"  Pad  "` (cùng request bước 1; AC-1); `PATCH` `{"lastname":"  59-patch  "}` (AC-4 / AC-5, Q1 e) | Lưu nguyên văn cả 2 (đúng): chỉ `POST` / `PUT` cắt, và chỉ 2 trường tên |

| | |
|---|---|
| **Ticket** | `[id_bug_59]` |
| **Severity** | **Low**: giá trị bị đổi nhẹ (khoảng trắng thừa), ít ảnh hưởng người dùng; nhưng client so sánh "gửi ↔ lưu" thấy khác, và `PATCH` không cắt nên cùng tên có 2 cách lưu |
| **Priority** | **P3**: sửa khi tiện; nên sửa cùng BUG-55 (cắt khoảng trắng chỉ để kiểm rỗng, Q1 e) |
| **Liên quan** | AC-1, AC-4 · Q1 e · TVP-019 · TC-019 · O-14 · BUG-55 (kiểm rỗng / khoảng trắng: khác điểm kiểm) |
| **Dữ liệu** | TD-03, TD-12 |

**Các bước**:
1. `curl -s -X POST $RB/booking "${J[@]}" -d "{\"firstname\":\"$FN\",\"lastname\":\"  59-Pad  \",\"totalprice\":150,\"depositpaid\":false,\"bookingdates\":{\"checkin\":\"2031-01-10\",\"checkout\":\"2031-01-12\"},\"additionalneeds\":\"  Pad  \"}"` → ghi id `X`, `GET X`
2. `POST` với `"firstname":"  $FN  "`, `"lastname":"$FN-59-fn"`, `GET` lại
3. `PUT /booking/X` đủ trường với `"lastname":"  59-put  "` (`-H "$AUTH"`), `GET X`
4. `curl -s -X PATCH $RB/booking/X "${J[@]}" -H "$AUTH" -d '{"lastname":"  59-patch  "}'`, `GET X`.

**Mong đợi** (AC-1, Q1 e): mọi tên lưu **nguyên văn** kể cả khoảng trắng đầu cuối.

**Thực tế**:
- Bước 1: lastname `"59-Pad"` (body và `GET`), additionalneeds `"  Pad  "` (đúng).
- Bước 2: firstname đã cắt. 🆕 Bước 3: lastname `"59-put"`.
- Bước 4: lastname `"  59-patch  "` (đúng: `PATCH` không cắt).

**Lần chạy chính thức**:
- TC-019 (2 lỗi) `lastname đúng '  TC-019-Pad  ' (14 ký tự)` → Received `"TC-019-Pad"` (body trả về và `GET`)
- `additionalneeds` giữ nguyên đạt trước cổng.

**Evidence**:
- Tự động [TC-019](<evidence/bugs/[id_bug_59]_BUG-59/TC-019/README.md>)
- [tái hiện độc lập: `POST` 2 trường + `PUT` 🆕 + 2 đối chứng](<evidence/bugs/[id_bug_59]_BUG-59/manual/README.md>) (bảng request ghi giá trị có khoảng trắng đầu cuối trong dấu nháy kép `"…"`; dòng `PATCH` "không còn lỗi" là **đối chứng đúng**, không phải bug đã sửa: `PATCH` vốn không cắt, như BUG-53)

**Ghi chú cho dev** (dự đoán):
- `POST` / `PUT` gọi `trim()` cho `firstname`, `lastname` trước khi lưu (có thể để kiểm rỗng); `PATCH` đi đường khác nên không cắt.
- Chỉ dùng chuỗi đã cắt để **kiểm** rỗng, lưu chuỗi gốc.

**Test tự động**:
- TC-019, `test.fail()`, tag `@BUG-59`.
- Biến thể `PUT` 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-019 + TC-017 (BUG-55: tên chỉ khoảng trắng phải 400), TC-018 (hồi quy).

---

## Chung: đường dẫn, quyền, định dạng (nhiều endpoint)

<a id="bug-51"></a>
### BUG-51: [Sửa booking] `bookingid` trong body `PUT` / `PATCH` chuyển booking sang id khác: trả 405, booking gốc mất, id đích có 2 bản ghi
| Ở đâu | Vấn đề |
|---|---|
| `PUT /booking/:id`, `PATCH /booking/:id` · body có khóa `"bookingid": <id khác>` · cần quyền | Client nhận **405** (tưởng không có gì đổi) nhưng booking X đã **biến mất** khỏi id của nó và dữ liệu mới nằm **chồng** lên id Y: id Y thành 2 bản ghi. Người có quyền có thể **chiếm / che id của booking người khác** |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `PUT /booking/X` body đủ trường + `"bookingid": Y` → **200**, bỏ qua `bookingid` như `POST` (O-15; AC-4) | **405** `Method Not Allowed` (`text/plain`) |
| 2 | Sau bước 1: X giữ id, có dữ liệu mới; Y **không đổi** (AC-4) | `GET X` **404**; `GET Y` trả dữ liệu mới của X (lastname mới, giá 150 thay vì 222); tìm theo lastname mới **và** lastname cũ của Y đều ra **Y** |
| 3 | Y là 1 booking: 1 lần `DELETE` là hết (AC-6) | Phải `DELETE` Y **2 lần** (2 lần `201`) mới `GET` Y trả 404: id Y có **2 bản ghi** |
| 4 | `PATCH /booking/X` `{"bookingid": Y, "lastname": …}` → **200**, chỉ đổi lastname của X (AC-5) | Giống bước 1 → 3: **405**, X **404**, Y mang lastname mới, Y có 2 bản ghi |
| đối chứng | `POST /booking` body có `"bookingid": Y` → 200, id mới, Y không đổi (O-15) | 200, id mới khác Y, Y giữ nguyên (đúng): chỉ `PUT` / `PATCH` sai |

| | |
|---|---|
| **Ticket** | `[id_bug_51]` |
| **Severity** | **High**: hỏng toàn vẹn dữ liệu (mất booking X, trùng bản ghi ở Y), phản hồi báo lỗi nên client không biết; với id của người khác thì che / ghi đè được booking của họ (khám phá đã lỡ tạo bản ghi trùng id 1, xem L17) |
| **Priority** | **P1**: một thuộc tính thừa trong body (vd client gửi lại nguyên object vừa đọc, có `bookingid`) đủ làm mất booking; ảnh hưởng dữ liệu người khác |
| **Liên quan** | AC-4, AC-5, AC-6 · Q12 · TVP-027, TVP-057 · TC-064 · O-15, O-16 · L17 · BUG-52 (cùng mã 405 sai nghĩa) |
| **Dữ liệu** | 2 booking **của chính mình** cho mỗi method: `X` (`body 51-put-x`), `Y` (`body 51-put-y` với `"totalprice":222,"additionalneeds":"Lunch"`) |

**Điều kiện trước riêng** (quy tắc L17, Q12, `known-issues.md` lưu ý 2):
- **chỉ** dùng 2 booking do mình vừa tạo
- **ngay trước** request có `bookingid`, `GET X` và `GET Y` phải đúng `firstname` + `lastname` mình đặt, và theo quy tắc chung ở trên (bắt đầu sau x1:35, xong trước x0:50 UTC; script không bắt đầu lượt nào trong x0:15 → x1:35)
- Sai thì **không gửi**.
- Tuyệt đối không gửi id của người khác.

**Các bước**:
1. Tạo `X` (`body 51-put-x`), `Y` (`body 51-put-y`, giá 222)
2. `GET X`, `GET Y`: kiểm đúng `firstname` `$FN` và lastname `51-put-x` / `51-put-y`
3. `curl -i -X PUT $RB/booking/X "${J[@]}" -H "$AUTH" -d "{\"bookingid\":Y,$(body 51-put-x-moi | cut -c2-)"` (body đủ trường + `"bookingid": Y`)
4. `curl -i $RB/booking/X -H "Accept: application/json"`; `curl -s $RB/booking/Y -H "Accept: application/json"`
5. `curl -s "$RB/booking?firstname=$FN&lastname=51-put-x-moi"` và `"…&lastname=51-put-y"`
6. Dọn Y: `GET Y` kiểm `firstname` → `DELETE Y`, **lặp** tới khi `GET Y` trả 404 (đếm số lần)
7. Lặp bước 1 → 6 với `PATCH` (`X`, `Y` lastname `51-patch-x` / `51-patch-y`), bước 3: `curl -i -X PATCH $RB/booking/X "${J[@]}" -H "$AUTH" -d '{"bookingid":Y,"lastname":"51-patch-x-moi"}'`.

**Mong đợi** (AC-4, AC-5, O-15):
- Bước 3 → **200**, body không có `bookingid`
- Bước 4: `X` 200 với lastname mới, `Y` giữ lastname `51-put-y`, giá 222
- Bước 5: lastname mới → chỉ `X`, lastname cũ của Y → chỉ `Y`
- Bước 6: 1 lần `DELETE`.

**Thực tế**:
- Bước 3: `405 Method Not Allowed`.
- Bước 4: `GET X` **404**; `GET Y` 200 lastname `51-put-x-moi`, giá **150**.
- Bước 5: cả 2 truy vấn trả **Y**.
- Bước 6: **2** lần `DELETE 201` mới hết.
- `PATCH`: giống hệt (405, X 404, Y lastname `51-patch-x-moi`, 2 lần xóa).
- Đối chứng `POST` với `"bookingid": Y`: 200, id mới, Y không đổi.

**Lần chạy chính thức**:
- TC-064 (12 lỗi) `PUT` và `PATCH`: `200` → Received `405`
- `body trả về là booking` → `false`
- `GET X 200 (X giữ id)` → `404`
- `GET X có dữ liệu mới` → khác
- `GET Y giống hệt mốc Y` → `false`
- `lọc tên mới của X → [X]` → id Y.
- Annotation dọn dẹp: mỗi id Y cần **2 lần xóa**.

**Evidence**: tự động [TC-064](<evidence/bugs/[id_bug_51]_BUG-51/TC-064/README.md>) · [tái hiện độc lập: `PUT` + `PATCH` + đối chứng `POST` + đếm số lần xóa](<evidence/bugs/[id_bug_51]_BUG-51/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- `PUT` / `PATCH` gộp body (kể cả `bookingid`) vào bản ghi rồi lưu theo `bookingid` trong body: bản ghi rời id X sang Y (thêm 1 bản ghi ở Y), sau đó tìm lại theo id X không thấy nên trả 405.
- Cần bỏ `bookingid` khỏi body (như `POST`) và lưu theo id trên đường dẫn.

**Test tự động**:
- TC-064, `test.fail()`, tag `@BUG-51`.
- Khi sửa: chạy lại TC-064 + TC-040, TC-047 (`PUT` / `PATCH` hợp lệ, hồi quy) và dọn mọi id Y bằng vòng `DELETE` tới 404.

---

<a id="bug-52"></a>
### BUG-52: [Sửa / xóa booking] Id không tồn tại hoặc đã xóa trả 405 `Method Not Allowed` thay vì 404
| Ở đâu | Vấn đề |
|---|---|
| `PUT /booking/:id`, `PATCH /booking/:id`, `DELETE /booking/:id` · id đã xóa / không tồn tại · quyền hợp lệ | Báo "phương thức không được hỗ trợ" thay vì "không tìm thấy": client hiểu sai (tưởng sai method, không phải booking đã mất) |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `DELETE` lần 2 booking đã xóa → **404** (Q5) | **405** `Method Not Allowed` (`text/plain`) |
| 2 | `PUT` booking đã xóa → **404** (Q5) | **405** |
| 3 | `PATCH` booking đã xóa → **404** (Q5) | **405** |
| 4 | Id chưa từng tồn tại (`999999999`, `0`, `-1`, `abc`) × 3 method → **404** (Q5) | **405** ở cả 12 request (lần chạy chính thức TC-065; không gửi lại ở bước này, L17) |
| đối chứng | `GET` id đã xóa → 404 (AC-2); sau 3 request booking không sống lại | `GET` **404** (đúng); tìm theo tên: 0 booking, `PUT` không tạo mới (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_52]` |
| **Severity** | **Low**: chỉ sai mã lỗi, dữ liệu không đổi, không tạo / sống lại booking |
| **Priority** | **P2** (2026-12-03, trước là P3): mã trạng thái sai mà client dựa vào (404 = booking không còn; 405 bị hiểu là lỗi lập trình phía client). Nên sửa cùng BUG-51 (cùng nhánh "không tìm thấy id" trả 405) |
| **Liên quan** | AC-2, AC-4, AC-5, AC-6 · Q5 · TVP-032, TVP-033 · TC-055, TC-065 · O-25, O-26 · IMP-13 (method không hỗ trợ nên là 405) |
| **Dữ liệu** | Booking `X` (`body 52-x`) do mình tạo rồi xóa |

**Các bước**:
1. Tạo `X` (`body 52-x`), `GET X` kiểm tên
2. `curl -i -X DELETE $RB/booking/X -H "$AUTH"` (201)
3. `curl -i $RB/booking/X -H "Accept: application/json"` (404)
4. `curl -i -X DELETE $RB/booking/X -H "$AUTH"`
5. `curl -i -X PUT $RB/booking/X "${J[@]}" -H "$AUTH" -d "$(body 52-x-put)"`
6. `curl -i -X PATCH $RB/booking/X "${J[@]}" -H "$AUTH" -d '{"totalprice":1}'`
7. `GET X`, `curl -s "$RB/booking?firstname=$FN"`. Trước bước 4, 5, 6: `GET X` phải 404 (id không bị người khác dùng sau khi dữ liệu đặt lại).

**Mong đợi** (Q5): bước 4 → 6 → **404**; bước 7: `GET X` 404, `[]`.

**Thực tế**:
- Bước 2: `201 Created`; bước 3: `404`.
- Bước 4 → 6: **3/3** `HTTP 405`, `text/plain; charset=utf-8`, `Method Not Allowed`.
- Bước 7: `GET X` 404, `[]` (đúng).

**Lần chạy chính thức**:
- TC-055 (3 lỗi) `DELETE` lần 2, `PUT`, `PATCH` sau khi xóa: `404 (không phải 405)` → Received `405`
- TC-065 (12 lỗi) `PUT` / `PATCH` / `DELETE` × `999999999`, `0`, `-1`, `abc` → Received `405`
- Kiểm "không 5xx" đạt trước cổng.

**Evidence**:
- Tự động [TC-055](<evidence/bugs/[id_bug_52]_BUG-52/TC-055/README.md>) · [TC-065](<evidence/bugs/[id_bug_52]_BUG-52/TC-065/README.md>)
- [tái hiện độc lập: 3 method trên id đã xóa + 2 đối chứng](<evidence/bugs/[id_bug_52]_BUG-52/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Nhánh "không tìm thấy booking" của `PUT` / `PATCH` / `DELETE` trả `405` (có lẽ dùng chung mã với lỗi khác)
- `GET` có nhánh 404 riêng.

**Test tự động**:
- TC-055, TC-065, `test.fail()`, tag `@BUG-52`.
- Khi sửa: chạy lại 2 TC + TC-054 (`DELETE` hợp lệ 201), TC-069 (method không hỗ trợ: hồi quy).

---

<a id="bug-54"></a>
### BUG-54: [Đường dẫn booking] Id sai định dạng được hiểu theo phần số đứng đầu: đọc, sửa, xóa được booking
| Ở đâu | Vấn đề |
|---|---|
| `GET` / `PUT` / `PATCH` / `DELETE /booking/:id` · id dạng `X.9`, `Xabc`, `00X`, `X.5` (X là id thật) | Đường dẫn không phải id hợp lệ vẫn trỏ tới booking X: client gõ nhầm id vẫn **sửa / xóa** được booking |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `GET /booking/X.9`, `Xabc`, `00X`, `X.5` → **404** (HITL #1; knowledge-base SD-102) | **200**, trả booking X (cả 4 dạng) |
| 2 | `PUT /booking/00X` → **404**, X không đổi (HITL #1; knowledge-base SD-102) | **200**, X bị thay (lastname mới, giá 275) |
| 3 | `PATCH /booking/Xabc` `{"totalprice":999}` → **404**, X không đổi (HITL #1; knowledge-base SD-102) | **200**, X giá **999** |
| 4 | `DELETE /booking/X.9` → **404**, X còn (HITL #1; knowledge-base SD-102) | **201**, X **bị xóa** (`GET X` 404) |
| đối chứng | `GET /booking/X` (id đúng) → 200 (AC-2); id chữ thuần `abc` → 404 (TC-027) | 200 (đúng); `abc` → 404 (đúng, lần chạy chính thức) |

| | |
|---|---|
| **Ticket** | `[id_bug_54]` |
| **Severity** | **Low**: thao tác ghi vẫn cần quyền; chỉ gặp khi đường dẫn sai định dạng |
| **Priority** | **P3**: client dựng URL từ id số thì không gặp; sửa khi tiện, nhưng nên làm trước khi mở API cho client ngoài (xóa nhầm do URL lỗi không phục hồi được) |
| **Liên quan** | AC-2, AC-4, AC-5, AC-6 · knowledge-base SD-102 (id sai định dạng → 404) · TVP-005 · TC-063 · O-06 · TC-027 (id không tồn tại, đúng) |
| **Dữ liệu** | Booking `X` (`body 54-x`) của mình; chỉ dạng id có phần số đứng đầu **là X** (không thử `0x…`, `Xe2`: có thể trỏ sang id khác, L17) |

**Các bước** (`X` là số id, vd id `1234` → `/booking/1234.9`):
1. Tạo `X` (`body 54-x`)
2. `curl -i $RB/booking/X.9 -H "Accept: application/json"`; lặp với `/booking/Xabc`, `/booking/00X`, `/booking/X.5`
3. `GET X` kiểm tên; `curl -i -X PUT $RB/booking/00X "${J[@]}" -H "$AUTH" -d "$(body 54-put-00x)"` (giá 275), `GET X`
4. `curl -i -X PATCH $RB/booking/Xabc "${J[@]}" -H "$AUTH" -d '{"totalprice":999}'`, `GET X`
5. `curl -i -X DELETE $RB/booking/X.9 -H "$AUTH"`, `GET X`.

**Mong đợi** (HITL #1; knowledge-base SD-102): mọi request bước 2 → 5 → **404**; `X` không đổi, không bị xóa.

**Thực tế**:
- Bước 2: **4/4** `200` kèm booking X.
- Bước 3: `200`, `GET X` lastname `54-put-00x`, giá 275.
- Bước 4: `200`, giá 999.
- Bước 5: `201 Created`, `GET X` 404.

**Lần chạy chính thức**:
- TC-063 (14 lỗi) `GET` 4 dạng: `404` → Received `200`, body là booking X
- `PUT /00X`, `PATCH /Xabc`: `404` → `200`, booking đổi
- `DELETE /X.9`: `404` → `201`, `GET X` 404.

**Evidence**: tự động [TC-063](<evidence/bugs/[id_bug_54]_BUG-54/TC-063/README.md>) · [tái hiện độc lập: 4 dạng `GET` + `PUT` / `PATCH` / `DELETE` + đối chứng](<evidence/bugs/[id_bug_54]_BUG-54/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Id được đọc bằng `parseInt` (lấy phần số đứng đầu, bỏ phần sau).
- Cần kiểm id là chuỗi chữ số nguyên dương (`^[1-9]\d*$`) rồi mới tìm.

**Test tự động**: TC-063, `test.fail()`, tag `@BUG-54`. Khi sửa: chạy lại TC-063 + TC-027 (id không tồn tại), TC-001 (đọc lại theo id đúng: hồi quy).

---

<a id="bug-60"></a>
### BUG-60: [Định dạng phản hồi] Không gửi `Accept` trả 418 / 500 thay vì 200 JSON, mà `POST` / `PUT` / `PATCH` vẫn ghi dữ liệu
| Ở đâu | Vấn đề |
|---|---|
| `GET /booking/:id`, `POST /booking`, `PUT` / `PATCH /booking/:id` · request **không có** header `Accept` | Client không gửi `Accept` (nhiều thư viện HTTP mặc định không gửi) nhận **418** `I'm a Teapot` / **500**, trong khi dữ liệu **đã được ghi**: client không biết id, thử lại sẽ tạo trùng |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `GET /booking/:id` không `Accept` → **200 JSON** như `Accept: */*` (Q13; RFC 9110 mục 12.5.1) | **418** `I'm a Teapot` (`text/plain`) |
| 2 | `POST /booking` không `Accept` → **200 JSON** có `bookingid`; báo lỗi thì không tạo (Q13) | **418**, booking **vẫn được tạo**; gửi 2 lần → tìm theo tên thấy **2** booking |
| 3 | `PUT /booking/:id` không `Accept` → **200 JSON**; báo lỗi thì không sửa (Q13) | **418**, booking **đã bị thay** (`GET` thấy lastname mới) |
| 4 | `PATCH /booking/:id` không `Accept` → **200 JSON**; báo lỗi thì không sửa (Q13) | **500** `Internal Server Error`, trường **đã được sửa** |
| đối chứng | `GET` `Accept: */*` → 200 JSON; `DELETE` không `Accept` → 201 và đã xóa; `GET /booking?firstname=…` không `Accept` → 200 JSON (Q13, Q6) | Đúng cả 3 (2 cái đầu: tái hiện độc lập; cái thứ 3: `known-issues.md` BUG-60) |

| | |
|---|---|
| **Ticket** | `[id_bug_60]` |
| **Severity** | **Medium** (HITL #3, Q13): tạo / sửa dữ liệu mà báo lỗi, client thử lại tạo booking trùng; không mất dữ liệu đã có |
| **Priority** | **P2**: client gửi `Accept` thì không gặp, nhưng client tự dựng request (vd `node:https`, socket) thường không gửi `Accept` mà vẫn hợp lệ theo RFC 9110; nên sửa cùng BUG-49 (cùng khâu chọn định dạng phản hồi) |
| **Liên quan** | AC-2, AC-4, AC-5, AC-8 · Q13 (HITL #3), Q9 a · RFC 9110 mục 12.5.1 · TVP-003 · TC-026 · review script-gen A2 · O-02 · cùng kiểu BUG-49 (expected khác: thiếu `Accept` → 200 JSON, không phải 406) |
| **Dữ liệu** | TD-03, TD-18 |

**Các bước** (curl luôn tự thêm `Accept: */*`: dùng `-H "Accept:"` để **bỏ** header):
1. Tạo `H` (`body 60-h`, header JSON)
2. `curl -i $RB/booking/H -H "Accept:"`
3. Đối chứng: `curl -i $RB/booking/H -H "Accept: */*"`
4. `curl -i -X POST $RB/booking -H "Accept:" -H "Content-Type: application/json" -d "$(body 60-post)"` (gửi **2 lần**), rồi `curl -s "$RB/booking?firstname=$FN&lastname=60-post"`
5. `GET H` kiểm tên; `curl -i -X PUT $RB/booking/H -H "Accept:" -H "Content-Type: application/json" -H "$AUTH" -d "$(body 60-h-put)"`, `GET H`
6. `curl -i -X PATCH $RB/booking/H -H "Accept:" -H "Content-Type: application/json" -H "$AUTH" -d '{"lastname":"60-h-patch"}'`, `GET H`
7. `curl -i -X DELETE $RB/booking/H -H "Accept:" -H "$AUTH"`, `GET H`
8. Dọn mọi id tìm thấy ở bước 4.

**Mong đợi** (Q13): bước 2, 4, 5, 6 → **200** `application/json` (bước 4 có `bookingid` mỗi lần); nếu có lỗi thì không ghi gì.

**Thực tế**:
- Bước 2: `418` `text/plain; charset=utf-8` `I'm a Teapot`.
- Bước 3: `200 application/json` (đúng).
- Bước 4: `418` cả 2 lần, tìm theo tên thấy **2** id.
- Bước 5: `418`, `GET H` lastname `60-h-put`.
- Bước 6: `500 Internal Server Error`, `GET H` lastname `60-h-patch`.
- Bước 7: `201 Created`, `GET H` 404 (đúng).

**Lần chạy chính thức**:
- TC-026 (7 lỗi) bước 1 `GET` không `Accept`: `200` → Received `418`, Content-Type → `text/plain; charset=utf-8`, body không phải booking; bước 3 `POST` không `Accept`: `200` → `418`, `text/plain`, không có booking, `trả bookingid` → `false` (booking ẩn tìm theo tên và đã dọn).
- Bước 2 `Accept: */*` đạt trước cổng.
- Biến thể `PUT` / `PATCH` (Q13) chỉ có ở tái hiện độc lập (2/2) và lần đo ở script-gen (1/1).

**Evidence**:
- Tự động [TC-026](<evidence/bugs/[id_bug_60]_BUG-60/TC-026/README.md>)
- [tái hiện độc lập: `GET` / `POST` (gửi 2 lần) / `PUT` / `PATCH` + 2 đối chứng (request gửi thô)](<evidence/bugs/[id_bug_60]_BUG-60/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Khâu chọn định dạng phản hồi (cùng chỗ BUG-49) coi "không có `Accept`" là định dạng không hỗ trợ (418) thay vì `*/*`, và chạy **sau** khi đã ghi.
- Cần: thiếu `Accept` = `*/*` (JSON); chọn định dạng trước khi ghi.

**Test tự động**:
- TC-026 (`GET` + `POST`), `test.fail()`, tag `@BUG-60`.
- Biến thể `PUT` / `PATCH` chưa có TC (HITL #3: chỉ ghi trong bug report, test ở Bài 11; chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-026 + TC-062 (BUG-49), TC-060 (`Accept: application/xml`, hồi quy).

---

<a id="bug-49"></a>
### BUG-49: [Định dạng phản hồi] `Accept` không hỗ trợ trả 418 / lỗi nội bộ nhưng vẫn tạo (và sửa) booking
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `GET /booking/:id`, 🆕 `PUT` / `PATCH /booking/:id` · header `Accept: text/plain` hoặc `application/x-www-form-urlencoded` | Client nhận lỗi (418 / 500 / lỗi nội bộ) nhưng dữ liệu **đã được ghi**; client không có id nên thử lại sẽ tạo trùng |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST` `Accept: text/plain` → **406**, không tạo booking (Q9 a) | **418** `I'm a Teapot`, **booking được tạo**; gửi lại lần 2 → thêm 1 booking (tìm theo tên thấy **2**) |
| 2 | `POST` `Accept: application/x-www-form-urlencoded` → **406**, không tạo (Q9 a) | **200** `text/html`, body `formurlencoded is not a function` (lỗi nội bộ lộ ra), **booking được tạo**; gửi lại → 2 booking |
| 3 | `GET /booking/:id` 2 header trên → **406**, không lộ lỗi nội bộ (Q9 a) | `text/plain` → **418**; urlencoded → **200** `formurlencoded is not a function` |
| 4 🆕 | `PUT /booking/:id` `Accept: text/plain` → **406**, không sửa (Q9 a) | **418** `I'm a Teapot` nhưng booking **đã bị thay** (`GET` thấy lastname mới) |
| 5 🆕 | `PATCH /booking/:id` `Accept: text/plain` → **406**, không sửa (Q9 a) | **500** `Internal Server Error` nhưng trường **đã được sửa** |
| đối chứng | `DELETE /booking/:id` `Accept: application/x-www-form-urlencoded`: mã trả về khớp việc đã làm (Q9 a) | `201 Created` và booking đã xóa (`GET` 404): `DELETE` không qua bước chọn định dạng, nhất quán |

| | |
|---|---|
| **Ticket** | `[id_bug_49]` |
| **Severity** | **Medium**: tạo / sửa dữ liệu mà báo lỗi: client không biết id, thử lại tạo booking trùng; lộ thông báo lỗi nội bộ |
| **Priority** | **P2**: chỉ gặp khi client gửi `Accept` không hỗ trợ; client gửi `application/json` / `application/xml` thì không gặp. Nên sửa cùng BUG-60 (không gửi `Accept`: cùng khâu chọn định dạng phản hồi) |
| **Liên quan** | AC-1, AC-8 · Q9 a · knowledge-base "tạo không thành công không để lại dữ liệu" · TVP-049, TVP-057 · TC-062 · O-19 · cùng kiểu BUG-60 (biến thể `PUT` / `PATCH` của BUG-60 có cùng triệu chứng "báo lỗi mà vẫn ghi", Q13) |
| **Dữ liệu** | TD-03 |

**Các bước**:
1. `curl -i -X POST $RB/booking -H "Content-Type: application/json" -H "Accept: text/plain" -d "$(body 49-tp)"` (gửi **2 lần**)
2. `curl -s "$RB/booking?firstname=$FN&lastname=49-tp"`
3. Lặp bước 1, 2 với `-H "Accept: application/x-www-form-urlencoded"` (lastname `49-ue`)
4. Tạo `H` (`body 49-h`, header JSON), `curl -i $RB/booking/H -H "Accept: text/plain"`, rồi `-H "Accept: application/x-www-form-urlencoded"`
5. `GET H` kiểm `firstname`; `curl -i -X PUT $RB/booking/H -H "Content-Type: application/json" -H "Accept: text/plain" -H "$AUTH" -d "$(body 49-h-put)"`, `GET H`
6. `curl -i -X PATCH $RB/booking/H -H "Content-Type: application/json" -H "Accept: text/plain" -H "$AUTH" -d '{"lastname":"49-h-patch"}'`, `GET H`
7. Dọn mọi id tìm thấy ở bước 2, 3 và `H`.

**Mong đợi** (Q9 a): bước 1, 3, 4, 5, 6 → **406**; bước 2 trả `[]`; `H` giữ lastname `49-h`; không có chữ `is not a function` trong phản hồi.

**Thực tế**:
- Bước 1: `418` `text/plain` `I'm a Teapot` (2 lần); bước 2: **2 id** (mỗi lần gửi tạo 1 booking).
- Bước 3: `200` `text/html; charset=utf-8` `formurlencoded is not a function` (2 lần), tìm thấy 2 id.
- Bước 4: `418` / `200 formurlencoded is not a function`. 🆕 Bước 5: `418`, `GET H` thấy lastname `49-h-put`. 🆕 Bước 6: `500 Internal Server Error`, `GET H` thấy lastname `49-h-patch`.

**Lần chạy chính thức**:
- TC-062 (9 lỗi) `406` → Received `418` / `200` ×4
- `tìm theo tên trả []` → Received 1 id ×2
- `body không lộ lỗi nội bộ` → Received `"is not a function"` ×2, `formurlencoded is not a function` ×1.

**Evidence**:
- Tự động [TC-062](<evidence/bugs/[id_bug_49]_BUG-49/TC-062/README.md>)
- [tái hiện độc lập: 4 biến thể + `PUT` / `PATCH` 🆕 + gửi lại 2 lần + đối chứng `DELETE`](<evidence/bugs/[id_bug_49]_BUG-49/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Bước định dạng phản hồi chạy **sau** khi đã ghi dữ liệu; thư viện định dạng không có bộ chuyển cho `text/plain` (418) và gọi hàm không tồn tại cho urlencoded.
- Cần chọn định dạng (và trả 406) **trước** khi ghi.

**Test tự động**:
- TC-062 (`POST` + `GET`), `test.fail()`, tag `@BUG-49`.
- Biến thể `PUT` / `PATCH` 🆕 chưa có TC (cùng đề xuất với biến thể `PUT` / `PATCH` của BUG-60: thêm ở Bài 11; chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-062 + TC-026 (BUG-60) + TC-060 (`Accept: application/xml`, hồi quy).

---

<a id="bug-50"></a>
### BUG-50: [Định dạng phản hồi] Phản hồi XML mang `Content-Type: text/html`
| Ở đâu | Vấn đề |
|---|---|
| `POST /booking`, `GET /booking/:id`, `PUT /booking/:id`, 🆕 `PATCH /booking/:id` · header `Accept: application/xml` | Nội dung là XML đúng nhưng header nói là HTML; client đọc theo header sẽ hiểu sai định dạng |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `POST`, `GET /:id`, `PUT` với `Accept: application/xml` → `Content-Type` **`application/xml`** hoặc **`text/xml`** (AC-8) | `Content-Type: text/html; charset=utf-8` ở cả 3 (body `<?xml version='1.0'?> <created-booking>…` / `<booking>…`) |
| 2 🆕 | `PATCH` với `Accept: application/xml` → `Content-Type` XML (AC-8) | `text/html; charset=utf-8` (tái hiện độc lập 2/2, chưa có TC) |
| đối chứng | `Accept: application/json` → `application/json` (AC-8) | `application/json; charset=utf-8` (đúng); nội dung XML và escape đúng (TC-028, TC-060 PASS) |

| | |
|---|---|
| **Ticket** | `[id_bug_50]` |
| **Severity** | **Low**: nội dung đúng, chỉ header sai; client tự đọc nội dung vẫn dùng được |
| **Priority** | **P3**: sửa khi tiện; client chặt chẽ (chọn bộ đọc theo `Content-Type`) sẽ lỗi |
| **Liên quan** | AC-8 · TVP-046 · TC-061 · O-18, O-41 |
| **Dữ liệu** | TD-03, TD-04 |

**Các bước**:
1. `curl -i -X POST $RB/booking -H "Content-Type: application/json" -H "Accept: application/xml" -d "$(body 50-x)"`, lấy `X` trong `<bookingid>`
2. `curl -i $RB/booking/X -H "Accept: application/xml"`
3. `GET X` (JSON) kiểm `firstname`; `curl -i -X PUT $RB/booking/X -H "Content-Type: application/json" -H "Accept: application/xml" -H "$AUTH" -d "$(body 50-x-put)"`
4. `curl -i -X PATCH $RB/booking/X -H "Content-Type: application/json" -H "Accept: application/xml" -H "$AUTH" -d '{"additionalneeds":"Dinner"}'`.

**Mong đợi** (AC-8): bước 1 → 4 có header `Content-Type: application/xml` (hoặc `text/xml`).

**Thực tế**:
- Cả 4 bước: `HTTP 200`, `Content-Type: text/html; charset=utf-8`, body XML hợp lệ (`<?xml version='1.0'?>`).
- Đối chứng `GET X` với `Accept: application/json` → `application/json; charset=utf-8`.
- `DELETE` không xét: luôn trả chuỗi cố định `Created` (`text/plain`), không có biểu diễn booking.

Lần chạy chính thức: TC-061 (3 lỗi) `Bước 1: POST`, `Bước 2: GET`, `Bước 3: PUT`: `Content-Type bắt đầu bằng application/xml hoặc text/xml` → Received `"text/html; charset=utf-8"`.

**Evidence**: tự động [TC-061](<evidence/bugs/[id_bug_50]_BUG-50/TC-061/README.md>) · [tái hiện độc lập: 4 method + đối chứng JSON](<evidence/bugs/[id_bug_50]_BUG-50/manual/README.md>)

**Ghi chú cho dev** (dự đoán): phản hồi XML được gửi bằng hàm gửi chuỗi mặc định (đặt `text/html`) thay vì đặt `Content-Type` XML.

**Test tự động**:
- TC-061 (`POST`, `GET`, `PUT`), `test.fail()`, tag `@BUG-50`.
- Biến thể `PATCH` 🆕 chưa có TC ([backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-061 + TC-028, TC-060 (nội dung XML, hồi quy).

---

## `GET /booking` (bộ lọc)

<a id="bug-46"></a>
### BUG-46: [Tìm booking] Lọc `checkout` bị đảo chiều: trả booking có `checkout` trước ngày lọc thay vì sau
| Ở đâu | Vấn đề |
|---|---|
| `GET /booking?checkout=CCYY-MM-DD` · không cần quyền | Lọc "trả phòng từ ngày D" lại trả các booking trả phòng **đến** ngày D, bỏ các booking sau D |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Booking `checkout` = D **có** trong `checkout=D-1` (D ≥ D-1, AC-3) | **Không có** |
| 2 | Booking `checkout` = D **không có** trong `checkout=D+1` (AC-3) | **Có** |
| đối chứng | Booking `checkout` = D có trong `checkout=D` (AC-3) | Có (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_46]` |
| **Severity** | **High**: kết quả tìm kiếm sai gần hết (trả phần bù của tập đúng, trừ đúng ngày D) |
| **Priority** | **P2** (2026-12-03, trước là P1): chức năng đọc trả sai nhưng không sai tiền, không hỏng / mất dữ liệu, không chặn tạo / sửa booking; có cách khác (lấy danh sách rồi tự lọc theo `checkout`). Severity High giữ nguyên vì client không phát hiện được (vẫn 200) |
| **Liên quan** | AC-3 · TVP-043 · TC-035 · O-32 · BUG-47 (cùng hàm lọc, điều kiện khác) |
| **Dữ liệu** | Booking `F`: `body 46-f` với `"checkin":"2048-07-10","checkout":"2048-07-15"` (D = `2048-07-15`) |

**Các bước**:
1. Tạo `F` (`POST`, header JSON)
2. `curl -s "$RB/booking?checkout=2048-07-14" -H "Accept: application/json"` và tìm `{"bookingid":F}` trong kết quả
3. Lặp với `checkout=2048-07-15`, `checkout=2048-07-16`.

**Mong đợi** (AC-3: `checkout` **lớn hơn hoặc bằng** ngày lọc): bước 2 **có** `F`; `2048-07-15` có `F`; `2048-07-16` **không có** `F`.

**Thực tế**:
- `2048-07-14`: **không có** `F`; `2048-07-15`: có `F`; `2048-07-16`: **có** `F` (2/2 lần).
- Danh sách trả về có hàng trăm phần tử (booking của người khác, không ghi lại).

**Lần chạy chính thức**:
- TC-035 (2 lỗi) `có Q2 (checkout D+1)` → Expected `true`, Received `false`
- `không có Q1 (checkout D-1)` → Expected `false`, Received `true` (D = `2047-08-20`).

**Evidence**: tự động [TC-035](<evidence/bugs/[id_bug_46]_BUG-46/TC-035/README.md>) · [tái hiện độc lập: 2 chiều + đối chứng](<evidence/bugs/[id_bug_46]_BUG-46/manual/README.md>)

**Ghi chú cho dev** (dự đoán): điều kiện so sánh của `checkout` viết ngược (`<=` thay vì `>=`).

**Test tự động**: TC-035, `test.fail()`, tag `@BUG-46`. Khi sửa: chạy lại TC-035 + TC-034, TC-036 (lọc kết hợp, hồi quy).

---

<a id="bug-47"></a>
### BUG-47: [Tìm booking] Lọc `checkin` bỏ sót booking có `checkin` bằng đúng ngày lọc
| Ở đâu | Vấn đề |
|---|---|
| `GET /booking?checkin=CCYY-MM-DD` · không cần quyền | Lọc "nhận phòng từ ngày D" không trả booking nhận phòng **đúng** ngày D |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Booking `checkin` = D **có** trong `checkin=D` (≥, AC-3) | **Không có** |
| đối chứng | Có trong `checkin=D-1`; không có trong `checkin=D+1` (AC-3) | Đúng cả 2 |

| | |
|---|---|
| **Ticket** | `[id_bug_47]` |
| **Severity** | **Medium**: chỉ sai ở đúng ngày biên, các ngày khác đúng |
| **Priority** | **P2**: tìm "khách nhận phòng hôm nay" sẽ thiếu đúng nhóm cần nhất; có cách khác (lọc từ D-1 rồi tự bỏ) |
| **Liên quan** | AC-3 · TVP-042 · TC-033 · O-31 · BUG-46 (cùng hàm lọc) |
| **Dữ liệu** | Booking `G`: `body 47-g` với `"checkin":"2048-09-15","checkout":"2048-09-20"` (D = `2048-09-15`) |

**Các bước**:
1. Tạo `G`
2. `curl -s "$RB/booking?checkin=2048-09-15" -H "Accept: application/json"`
3. Lặp với `checkin=2048-09-14`, `checkin=2048-09-16`.

**Mong đợi** (AC-3: `checkin` **lớn hơn hoặc bằng** ngày lọc): bước 2 **có** `G`; `2048-09-14` có `G`; `2048-09-16` không có `G`.

**Thực tế**: `2048-09-15`: `[]` (**không có** `G`); `2048-09-14`: có `G`; `2048-09-16`: không có `G` (2/2 lần).

Lần chạy chính thức: TC-033 (1 lỗi) `có P (checkin = D thỏa ≥)` → Expected `true`, Received `false` (`GET /booking?checkin=2047-05-20` trả `[]`).

**Evidence**: tự động [TC-033](<evidence/bugs/[id_bug_47]_BUG-47/TC-033/README.md>) · [tái hiện độc lập: ngày D + 2 đối chứng](<evidence/bugs/[id_bug_47]_BUG-47/manual/README.md>)

**Ghi chú cho dev** (dự đoán): điều kiện `checkin` dùng `>` thay vì `>=`. Sửa cùng BUG-46.

**Test tự động**: TC-033, `test.fail()`, tag `@BUG-47`. Khi sửa: chạy lại TC-033 + TC-032 (lọc `checkin` D-1 / D+1), TC-036 (hồi quy).

---

<a id="bug-48"></a>
### BUG-48: [Tìm booking] Tham số lọc không hợp lệ trả 500 hoặc bị bỏ qua và trả toàn bộ danh sách
| Ở đâu | Vấn đề |
|---|---|
| `GET /booking?<tham số lọc>` · không cần quyền | Tham số lọc sai làm máy chủ lỗi 500, hoặc bộ lọc **bị bỏ âm thầm**: client tưởng đã lọc nhưng nhận toàn bộ danh sách |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Ngày lọc sai (`checkin=abc`, `checkin=2040-13-45`, `checkout=abc`) → **400**, không 5xx (Q7 f) | **500** `Internal Server Error` |
| 2 | Lặp tham số `firstname=a&firstname=b` → **400** (Q7 f) | **500** `Internal Server Error` |
| 3 | Dạng object / mảng / toán tử (`firstname[$ne]=x`, `firstname[$eq]=<tên không tồn tại>`, `lastname[$gt]=zzzz`, `checkin[$gt]=2046-01-01`, `firstname[]=a`) → **400** hoặc 200 với `[]`, không trả toàn bộ, không 5xx (Q7 f: "400 (hoặc `[]`), không bao giờ trả toàn bộ, không 5xx"; người dùng chốt 2026-11-29) | **200**, mảng **≈ toàn bộ** danh sách (vd 846 phần tử khi `GET /booking` không lọc trả 825 ngay trước đó) |
| 4 | `checkin=08/03/2040` (DD/MM/YYYY) → **400** (Q7 f) | **200** (lúc khám phá hiểu là `2040-08-03`, O-34) |
| đối chứng | `firstname=<tên không tồn tại>` → 200 `[]` (Q7 a) | 200 `[]` (đúng): cùng tên dạng `[$eq]` lại trả toàn bộ |

| | |
|---|---|
| **Ticket** | `[id_bug_48]` |
| **Severity** | **Medium**: client nhận dữ liệu sai (toàn bộ thay vì đã lọc) hoặc 5xx; toán tử không được thực thi nên không phải NoSQL injection khai thác được |
| **Priority** | **P2**: chỉ gặp khi client gửi tham số sai dạng; nhưng client dựng URL từ thư viện (vd mảng → `a[]=`) có thể gặp mà không biết |
| **Liên quan** | AC-3 · Q7 f · TVP-045, TVP-060 · TC-037, TC-038 · O-30, O-34, O-38 · cùng kiểu BUG-41 (khác chỗ sửa: tham số lọc) |
| **Dữ liệu** | Không cần tạo booking; tên không tồn tại = `$FN-khong-ton-tai` |

**Các bước**:
1. `curl -s "$RB/booking?firstname=$FN-khong-ton-tai"` (đối chứng)
2. `curl -i "$RB/booking?checkin=abc"`; lặp với `checkin=2040-13-45`, `checkout=abc`, `firstname=$FN-a&firstname=$FN-b`, `checkin=08/03/2040`
3. `curl -s "$RB/booking" | grep -o bookingid | wc -l` (đếm toàn bộ)
4. `curl -s -g "$RB/booking?firstname[\$eq]=$FN-khong-ton-tai" | grep -o bookingid | wc -l`; lặp với `firstname[\$ne]=x`, `lastname[\$gt]=zzzz`, `checkin[\$gt]=2046-01-01` (`-g` để curl không hiểu `[ ]`).

**Mong đợi** (Q7 f: "400 (hoặc `[]`), không bao giờ trả toàn bộ, không 5xx"): bước 2 → **400**; bước 4 → **400** hoặc 200 với `[]`; không 5xx, không trả toàn bộ; bước 1 → `[]`.

**Thực tế**:
- Bước 1: `[]`.
- Bước 2: 4 tham số đầu → `500 Internal Server Error`; `08/03/2040` → `200`.
- Bước 4: `200`, số phần tử ≈ bước 3 (bằng hoặc lớn hơn vì người khác đang tạo booking).

**Lần chạy chính thức**:
- TC-037 (9 lỗi) `HTTP 400` → Received `500` (4 tham số), `200` (`08/03/2040`)
- TC-038 (14 lỗi) 7 tham số `HTTP 400` → Received `200`, `không 200 kèm mảng khác rỗng` → `200, 1263 … 1277 phần tử` (gồm cả `firstname[]=a`, `firstname[$regex]=.*`, `checkout[$lt]=…`).

**Evidence**:
- Tự động [TC-037](<evidence/bugs/[id_bug_48]_BUG-48/TC-037/README.md>) · [TC-038](<evidence/bugs/[id_bug_48]_BUG-48/TC-038/README.md>)
- [tái hiện độc lập: 9 tham số + đối chứng](<evidence/bugs/[id_bug_48]_BUG-48/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- Bộ đọc query string chuyển `a[$ne]=x` thành object; bộ lọc so sánh chuỗi với object nên bỏ qua điều kiện; ngày sai qua `new Date()` thành `Invalid Date` rồi lỗi khi so sánh.
- Cần kiểm kiểu từng tham số (chuỗi, ngày `CCYY-MM-DD`) trước khi lọc.

**Test tự động**:
- TC-037, TC-038 (TC-038 nhận 400 hoặc 200 `[]` cho từng biến thể), `test.fail()`, tag `@BUG-48`.
- Khi sửa: chạy lại 2 TC + TC-029 → TC-032, TC-034, TC-036 (lọc hợp lệ, hồi quy).

---

## `PUT /booking/:id`

<a id="bug-53"></a>
### BUG-53: [Thay booking] `PUT` bỏ trường `additionalneeds` thì giá trị cũ vẫn giữ (không thay toàn bộ)
| Ở đâu | Vấn đề |
|---|---|
| `PUT /booking/:id` · body không có khóa `additionalneeds` (JSON hoặc urlencoded) · cần quyền | "Thay toàn bộ" nhưng ghi chú cũ vẫn còn: client không xóa được `additionalneeds` bằng `PUT` bỏ trường |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | `PUT` JSON đủ trường bắt buộc, **bỏ** `additionalneeds` → không còn giá trị cũ (không có khóa, `null` hoặc `""`) (Q8, AC-4) | 200, các trường khác đổi (lastname mới) nhưng `additionalneeds` vẫn **`Breakfast`** (body trả về và `GET`) |
| 2 🆕 | `PUT` **urlencoded** bỏ `additionalneeds` → như dòng 1 (Q8, AC-4) | 200, `additionalneeds` vẫn **`Breakfast`** (tái hiện độc lập 2/2, chưa có TC) |
| ranh giới | `PUT` JSON `"additionalneeds": null` → xóa (Q8; Q1 f: `null` = không có) | 200, lưu `null` (đúng): chỉ khi **bỏ khóa** mới giữ giá trị cũ |
| đối chứng | `PATCH` `{"totalprice":200}` → giữ `additionalneeds` (AC-5) | Giữ `Breakfast` (đúng) |

| | |
|---|---|
| **Ticket** | `[id_bug_53]` |
| **Severity** | **Low**: chỉ trường tùy chọn; có cách khác (gửi `"additionalneeds": null` hoặc `""`) |
| **Priority** | **P2** (2026-12-03, trước là P3): dữ liệu cũ sót lại sau `PUT` là dữ liệu sai không liên quan tiền; có cách khác (gửi `null` hoặc `""`) |
| **Liên quan** | AC-4 · Q8 · TVP-026 · TC-042 · O-21 · TC-002 (`additionalneeds` tùy chọn khi tạo) |
| **Dữ liệu** | Booking `X` (`body 53-x`, `additionalneeds` `Breakfast`) |

**Các bước**:
1. Tạo `X` (`body 53-x`), `GET X` kiểm tên và `additionalneeds` `Breakfast`
2. `curl -i -X PUT $RB/booking/X "${J[@]}" -H "$AUTH" -d "$(body 53-put-bo | sed 's/,"additionalneeds":"Breakfast"//')"` (bỏ khóa), `GET X`
3. Đặt lại nếu đã đổi: `PATCH` `{"additionalneeds":"Breakfast"}`
4. `PUT` JSON `body 53-put-null` với `"additionalneeds":null`, `GET X`, đặt lại
5. `PUT` urlencoded `--data "firstname=$FN&lastname=53-put-ue&totalprice=150&depositpaid=false&bookingdates%5Bcheckin%5D=2031-01-10&bookingdates%5Bcheckout%5D=2031-01-12"` (`-H "Content-Type: application/x-www-form-urlencoded" -H "Accept: application/json" -H "$AUTH"`), `GET X`
6. Đối chứng: `PATCH` `{"totalprice":200}`, `GET X`.

**Mong đợi** (Q8, AC-4): bước 2, 4, 5 → 200, `GET X` không còn `Breakfast`; bước 6 giữ `Breakfast`.

**Thực tế**:
- Bước 2: 200, lastname `53-put-bo`, `additionalneeds` **`"Breakfast"`**.
- Bước 4: `null` (đúng). 🆕 Bước 5: lastname `53-put-ue`, `additionalneeds` **`"Breakfast"`**.
- Bước 6: `Breakfast`, giá 200 (đúng).

Lần chạy chính thức: TC-042 (2 lỗi) bước 3 (body trả về) và bước 4 (`GET`): `additionalneeds không có giá trị (không còn 'Breakfast')` → Expected `true`, Received `false`.

**Evidence**:
- Tự động [TC-042](<evidence/bugs/[id_bug_53]_BUG-53/TC-042/README.md>)
- [tái hiện độc lập: JSON + urlencoded 🆕 + ranh giới `null` + đối chứng `PATCH`](<evidence/bugs/[id_bug_53]_BUG-53/manual/README.md>) (README ghi dòng `null` là "không còn lỗi": đó là ranh giới đúng, không phải bug đã sửa)

**Ghi chú cho dev** (dự đoán):
- `PUT` gộp body vào bản ghi cũ (như `PATCH`) thay vì thay mới, nên khóa không gửi giữ giá trị cũ.
- Cần tạo bản ghi mới từ body (trường tùy chọn không gửi = không có).

**Test tự động**:
- TC-042, `test.fail()`, tag `@BUG-53`.
- Biến thể urlencoded 🆕 chưa có TC (ghi trong `known-issues.md`; hẹn TC ở Bài 11 nhưng chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7).
- Khi sửa: chạy lại TC-042 + TC-040 (`PUT` hợp lệ), TC-047 (`PATCH` giữ trường không gửi: hồi quy).

---


## `PATCH /booking/:id`

<a id="bug-45"></a>
### BUG-45: [Sửa một phần] `PATCH` một trường con của `bookingdates` làm trường con còn lại thành `0NaN-aN-aN`
| Ở đâu | Vấn đề |
|---|---|
| `PATCH /booking/:id` · body `{"bookingdates":{<chỉ 1 trường con>}}` · cần quyền | Sửa ngày nhận phòng thì ngày trả phòng bị hỏng (và ngược lại), dù `PATCH` phải giữ nguyên trường không gửi |

| # | ✅ Mong đợi (nguồn) | ❌ Hiện trạng |
|---|---|---|
| 1 | Chỉ gửi `checkin` → `checkin` mới, `checkout` **giữ nguyên** (AC-5) | `checkout` thành **`0NaN-aN-aN`** (body trả về và `GET`) |
| 2 | Chỉ gửi `checkout` (chiều ngược lại) → `checkin` **giữ nguyên** (AC-5) | `checkin` thành **`0NaN-aN-aN`** |
| đối chứng | Gửi đủ 2 trường con → lưu đúng 2 ngày (AC-5) | Đúng; `PATCH` một trường cấp 1 cũng chỉ đổi trường đó (TC-047 PASS) |

| | |
|---|---|
| **Ticket** | `[id_bug_45]` |
| **Severity** | **High**: vi phạm AC-5, hỏng dữ liệu ngày của booking đang có (200, không báo lỗi) |
| **Priority** | **P1**: "đổi ngày nhận phòng" là thao tác sửa thường gặp; dữ liệu bị hỏng không tự phục hồi |
| **Liên quan** | AC-5 · TVP-029 · TC-048 · O-23 · BUG-44 (cùng triệu chứng `0NaN-aN-aN` nhưng khác chỗ sửa: gộp dữ liệu của `PATCH`) |
| **Dữ liệu** | Booking `E`: `body 45-e` (`2031-01-10` → `2031-01-12`) |

**Các bước**:
1. Tạo `E`, `GET E` kiểm `firstname`
2. `curl -X PATCH $RB/booking/E "${J[@]}" -H "$AUTH" -d '{"bookingdates":{"checkin":"2031-01-11"}}'`, `GET E`
3. Đặt lại: `PATCH` `{"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"}}`
4. `PATCH` `{"bookingdates":{"checkout":"2031-01-20"}}`, `GET E`.

**Mong đợi** (AC-5): bước 2 → `{"checkin":"2031-01-11","checkout":"2031-01-12"}`; bước 4 → `{"checkin":"2031-01-10","checkout":"2031-01-20"}`.

**Thực tế**:
- Bước 2: 200, `{"checkin":"2031-01-11","checkout":"0NaN-aN-aN"}` (body và `GET`).
- Bước 3: đúng 2 ngày.
- Bước 4: 200, `{"checkin":"0NaN-aN-aN","checkout":"2031-01-20"}`.

**Lần chạy chính thức**:
- TC-048 (4 lỗi) `checkout giữ nguyên '2031-01-12'` → Received `"0NaN-aN-aN"` (body và `GET`)
- `checkin giữ nguyên '2031-01-10'` → Received `"0NaN-aN-aN"` (body và `GET`).

**Evidence**: tự động [TC-048](<evidence/bugs/[id_bug_45]_BUG-45/TC-048/README.md>) · [tái hiện độc lập: 2 chiều + đối chứng](<evidence/bugs/[id_bug_45]_BUG-45/manual/README.md>)

**Ghi chú cho dev** (dự đoán):
- `PATCH` gộp nông (thay cả object `bookingdates` bằng object gửi lên), trường con thiếu thành `undefined` rồi qua `new Date()` thành `NaN`.
- Cần gộp sâu cho `bookingdates`.

**Test tự động**: TC-048, `test.fail()`, tag `@BUG-45`. Khi sửa: chạy lại TC-048 + TC-047, TC-049 (`PATCH` hợp lệ, hồi quy).

---

## Câu hỏi mở (cho orchestrator / PO)
| # | Câu hỏi | Đề xuất |
|---|---|---|
| 1 | BUG-58 biến thể 🆕 `PATCH` không có `Content-Type` trả **200** với booking cũ mà **không ghi gì** (client tưởng đã sửa). Cùng lớp đọc body nên ghi là biến thể của BUG-58 (Medium); nhưng triệu chứng "báo thành công mà không ghi" nặng hơn 500 | Giữ trong BUG-58 (cùng chỗ sửa), severity Medium theo HITL; **Đã chốt (người dùng, 2026-11-29, theo đề xuất)**: giữ **Medium / P2**, không nâng priority |

Đã quyết (orchestrator, 2026-11-28): (1) mọi biến thể 🆕 ghi vào `known-issues.md` là biến thể của bug cũ, TC ở Bài 11 (chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7); (2) tên file tái hiện theo feature `tests/repro/restful-booker-booking-api.repro.ts`, đã sửa câu trong `triage.md` (RB-101 dùng file riêng theo tên feature).

## Không đưa vào bug report
| Mã / điểm | Lý do |
|---|---|
| `GET http://…/booking` trả dữ liệu qua HTTP thường (không chuyển hướng, không HSTS) | Không cấp số mới: là **biến thể của BUG-40** (RB-101, cùng chỗ sửa: hạ tầng / cấu hình máy chủ), phát hiện ở bước bug report RB-101 (2026-11-29, 2/2); ghi ở `known-issues.md` RB-101 và mục "Quy tắc biến thể và cấp số" của `known-issues.md` RB-102, TC ở Bài 11 (chưa làm: [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7) |
| `DELETE` trả 201 | Hợp đồng tài liệu (quy tắc chung RB-101 / RB-102, Q6); tiêu đề "Success 200" là lỗi tài liệu IMP-10 |
| `GET /booking` bỏ qua `Accept: application/xml` | Đúng (Q9 c): danh sách chỉ JSON; XML là cải tiến IMP-12 |
| JSON hỏng / `null` ở `POST` trả 400 | Đúng (O-08); lỗi lớp đọc body khác (thiếu / sai `Content-Type`, body rỗng) là BUG-58 |

## Phương pháp và bằng chứng
- **Viết theo 2 đợt**: đợt A **BUG-41 → BUG-50**, đợt B **BUG-51 → BUG-60** (cùng ngày, cùng cách làm); report xếp theo nhóm endpoint như `known-issues.md`.
- **Lần chạy**:
   - [`run-20261128-052139`](run-results/run-20261128-052139.json) (69 TC, project `api`, 35 test bug fail đúng assertion của bug, nội dung lỗi trong `error_details`, phản hồi thật trong `annotations`; phân loại: [`triage.md`](triage.md)).
   - **Evidence tự động** (`test:run` của feature API tự ghi): mỗi TC một README có bảng request / phản hồi (đã che token, mật khẩu), "Thời điểm" 2026-11-28T05:21:43Z → 05:28:04Z, cùng lần chạy trên.
   - API không có ảnh / video: bằng chứng là **request + phản hồi**.

- **Tái hiện độc lập** (HITL #3 quyết định 4, 2026-11-28; đợt A 12:15Z → 12:32Z, đợt B 12:46Z → 12:49Z):
   - Script riêng [`tests/repro/restful-booker-booking-api.repro.ts`](../../tests/repro/restful-booker-booking-api.repro.ts) (`npm run repro -- restful-booker-booking-api -g BUG-41`), **không** dùng client / spec của bộ test:
      - Request thô qua `APIRequestContext` mới cho mỗi lần chạy
      - Quyền ghi bằng `Authorization: Basic` (bộ test dùng `Cookie: token`), không gọi `POST /auth`
      - Dữ liệu riêng (`firstname` = `QA-RB102-REPRO-<mã>-<bug>r<lần>`).
   - Mỗi bug chạy **2 lần**, bảng kết quả + mọi request trong `evidence/bugs/<ticket>_<BUG>/manual/README.md`.
   - Riêng request **không có `Content-Type`** (BUG-58) / **không có `Accept`** (BUG-60): script viết tay request HTTP trên socket TLS (thư viện nào cũng tự thêm 2 header này), README ghi "gửi thô" kèm đủ mọi header đã gửi.
   - Đợt A: 466 request (gồm dọn dẹp), tạo 64 booking, xóa 64, còn sót 0.
   - Đợt B: 422 request (gồm dọn dẹp), tạo 52 booking, xóa 52, còn sót 0.
   - **Chạy lại 2026-11-29**: BUG-55, BUG-59 tái hiện lại lúc 03:25Z → 03:26Z (lần 1 bắt đầu 03:25:41Z / 03:26:05Z) để README ghi đúng khoảng trắng đầu cuối (script giữ nguyên chuỗi khoảng trắng thay vì gộp thành một); kết quả **giống hệt** lần 2026-11-28 (cùng số biến thể lỗi, cùng giá trị đo), dọn dẹp **0 booking sót**.
   - **Chạy lại 2026-11-29 04:07Z**: BUG-51, BUG-59 sau khi thêm kiểm chủ sở hữu trước mọi lần ghi (review-defects E1); README hiện là lần này (44 và 16 request mỗi lần).
   - Theo README hiện có, đợt B là **428 request** (52 booking); tải thực tế đã gửi lớn hơn vì chạy lại.
   - Các bước trong từng bug viết bằng `curl` để làm **bằng tay**; script gửi đúng các request đó.

- **Biến thể mới thấy khi tái hiện độc lập** (thử cùng thao tác ở endpoint / định dạng khác, bài học L10; đánh dấu 🆕, mỗi biến thể 2/2 lần):
   - Đợt A: BUG-44 ở `PUT`, BUG-49 ở `PUT` / `PATCH` (báo lỗi mà **vẫn ghi**), BUG-50 ở `PATCH`; đợt B: BUG-53 urlencoded, BUG-55 `PATCH additionalneeds` + `PUT lastname ""`, BUG-56 `PATCH`, BUG-57 `PUT` / `PATCH`, BUG-58 `PUT` (400) / `PATCH` (200 mà không ghi), BUG-59 `PUT`.
   - Theo quyết định của orchestrator (2026-11-28) đã ghi vào `known-issues.md` là **biến thể của bug cũ** (giữ số, severity không đổi), TC ở Bài 11 (chưa làm, chuyển sang [backlog sau đồ án](../../docs/audit-test-fail-l18.md#backlog-sau-đồ-án) mục 7), như biến thể `PUT` / `PATCH` của BUG-60 (HITL #3 mục 2).

## Ghi chú
- **Người báo**: MyHanhYuuki (QC) · **Ngày**: 2026-11-28 (BUG-55, BUG-59 chạy lại 2026-11-29) · **Trạng thái duyệt**: HITL #3 (2026-11-28, [`triage.md`](triage.md) mục "Kết quả HITL #3") chuyển **20 bug BUG-41 → BUG-60** sang bước bug report với mức đã chốt trong [`known-issues.md`](known-issues.md); BUG-60 xác nhận là bug, Medium ([`q-and-a.md`](q-and-a.md) Q13).
- Ticket chưa log lên hệ thống quản lý bug nên tạm ghi `[id_bug_n]` (xem `tests/data/bugs.ts`).
  - Không bug nào của RB-102 là biến thể của BUG-01 → BUG-36 (web SauceDemo, hệ thống khác).
  - Một biến thể đi theo hướng ngược lại: `GET http://…/booking` trả dữ liệu qua HTTP thường là **biến thể của BUG-40** (RB-101, chỗ sửa hạ tầng; xem mục "Không đưa vào bug report" và `known-issues.md` mục "Quy tắc biến thể và cấp số").

## Lịch sử thay đổi
- 2026-12-03: chấm lại priority theo [tiêu chí P1 / P2 / P3](../../docs/ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority) (review QC lead, quyết định B1 của chủ dự án). Severity không đổi.
  - BUG-46 P1 → **P2**: lọc sai nhưng không sai tiền, không hỏng dữ liệu; có cách khác (tự lọc phía client).
  - BUG-57 P3 → **P1**: giá âm được lưu là sai tiền.
  - BUG-52 P3 → **P2**: mã trạng thái sai (405 thay vì 404) mà client dựa vào.
  - BUG-53 P3 → **P2**: dữ liệu cũ sót lại sau `PUT` là dữ liệu sai, không phải vệ sinh API.
  - BUG-55 P3 → **P2**: booking không tên / sai kiểu là dữ liệu sai (cùng mức SD-103 BUG-34).
  - 15 bug report còn lại giữ priority; 5/20 khác cặp mặc định theo severity (BUG-46 High / P2, BUG-52, BUG-53, BUG-55 Low / P2, BUG-57 Low / P1).
