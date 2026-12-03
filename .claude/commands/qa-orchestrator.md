# qa-orchestrator

Chạy QA pipeline đầy đủ cho một chức năng: 6 agent theo bước (test-design, test-impl, script-gen, executor, healer, bug-reporter) chạy tuần tự, **qa-reviewer soát lại sau mỗi bước**, có 3 điểm dừng HITL để người duyệt.

## Cách dùng
```
/qa-orchestrator <feature>            # vd: /qa-orchestrator saucedemo-login-screen
/qa-orchestrator <feature> --from=<bước>  # chạy tiếp từ bước: design|impl|script|execute|report
```
`<feature>` ứng với thư mục `qa-runs/<feature>/`. Thư mục này phải có `requirement/requirement.md`.

---

## Pipeline
```
requirement
  ↓
[1] test-design ──→ spec-review.md, viewpoint.csv, q-and-a.md, known-issues.md, improvements.md
  ↓
🔍 qa-reviewer ──→ reviews/review-test-design.md
  ↓
⏸ HITL #1: người trả lời câu hỏi (cột Trả lời trong q-and-a.md) + xem review
  ↓
[2] test-impl ────→ test-cases.csv, test-data.md
  ↓
🔍 qa-reviewer ──→ reviews/review-test-impl.md
  ↓
⏸ HITL #2: người duyệt viewpoint + test case
  ↓
[3] script-gen ───→ tests/pages/*, tests/specs/<feature>.spec.ts
  ↓
🔍 qa-reviewer ──→ reviews/review-script-gen.md
  ↓
[4] executor ─────→ run-results/<run_id>.json, triage.md
  ↓
🔍 qa-reviewer ──→ reviews/review-executor.md
  ↓
  ├─ script-issue → [5] healer → executor chạy lại subset (tối đa 2 vòng/TC)
  ├─ real-bug     → ⏸ HITL #3: người duyệt bug
  ├─ flaky        → ghi nhận, không chặn
  └─ all pass     → báo cáo
  ↓
[6] bug-reporter → defects.md + manual/      [7] RTM → rtm-report.html
  ↓
🔍 qa-reviewer ──→ reviews/review-defects.md, rồi review cuối reviews/review-final.md → người duyệt commit / push
```
Mỗi lượt qa-reviewer: chạy `npm run check:docs -- <feature>` trước (xem mục Review sau mỗi bước).

**Nguyên tắc**: chỉ orchestrator gọi agent. Agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
**Đổi file này hoặc `.claude/agents/*.md`**: cập nhật `docs/ai-agent-workflow.md` và `docs/ai-agent-workflow.html` trong cùng commit (review ai-agent-workflow E1, E2: hai bản từng lệch từ 2026-11-25).

---

## State: `qa-runs/<feature>/.qa-state.json`
Chỉ lưu những thứ **không suy ra được từ file kết quả** (file này không commit):
```json
{ "feature": "saucedemo-login-screen", "hitl_pending": null, "heal_counters": {}, "last_run_id": null, "last_error": null }
```
- `hitl_pending`: `"HITL #1"` | `"HITL #2"` | `"HITL #3"` | `null`
- `heal_counters`: `{ "TC-003": 1 }`

Trạng thái từng bước suy ra từ việc file kết quả đã tồn tại hay chưa (xem mục **Resume**).

---

## Bước 1: test-design
Gọi agent `test-design` với: `qa-runs/<feature>/requirement/`, `knowledge-base/q-and-a-archive.md`.
Kiểm tra: `spec-review.md` có nội dung, `viewpoint.csv` có ≥1 dòng, `q-and-a.md` tồn tại, mỗi AC có ≥1 viewpoint.

## 🔍 Review sau mỗi bước
**Trước khi gọi qa-reviewer**: chạy `npm run check:docs -- <feature>`; còn ❌ thì trả lại agent của bước đó sửa trước (máy kiểm trước, người soát sau; người dùng chốt 2026-11-29: để AI không lặp lỗi cơ học và mỗi lượt review đỡ tốn).
Sau **mỗi** bước test-design, test-impl, script-gen, executor: gọi agent `qa-reviewer` với tên bước.
- Kết luận 🔴 "Phải làm lại": gọi lại bước đó kèm `reviews/review-<bước>.md` (tối đa 1 lần), rồi review lại.
- Kết luận ⚠️ hoặc ✅: đưa `reviews/review-<bước>.md` vào thông báo HITL kế tiếp để người duyệt quyết định sửa gì.
- **Vòng bắt buộc trước khi push** (người dùng chốt 2026-11-25): qa-reviewer soát → sửa theo review, điền bảng "Xử lý sau review" → qa-reviewer **kiểm lại lượt 2** (thêm mục `## Kiểm lại lượt 2`) tới khi ✅ → trình người dùng danh sách commit → người dùng duyệt mới push. Áp dụng cho mọi thay đổi, kể cả việc nhỏ ngoài bước (script, tài liệu agent).
- **Mặc định chạy tuần tự từng feature** để đỡ tốn hạn mức (người dùng chốt 2026-11-27, sau khi Bài 10 chạm hạn mức chi tiêu giữa chừng). Chỉ chạy song song khi người dùng yêu cầu.
- **Agent chạy song song** (vd 2 feature cùng lúc): mỗi agent dùng **thư mục nháp riêng** (`<scratchpad>/<feature>-<bước>/`), số bug tạm riêng (`BUG-A*`, `BUG-B*`), chỉ sửa file của feature mình; orchestrator chốt các quyết định chung cho cả hai (Bài 10: agent RB-102 ghi đè script nháp của RB-101).
- **Chạy thử không được ghi vào `qa-runs/`** (người dùng chốt 2026-11-27, sau khi lần chạy thử với server giả của reviewer đè evidence thật của RB-101 TC-004). Chỉ **executor** (lần chạy chính thức) được dùng `npm run test:run`, `npm run test:evidence` hoặc `EVIDENCE=1`, vì các lệnh này ghi vào `qa-runs/<feature>/run-results/` và `evidence/`. Chạy thử, chạy bằng server giả (stub), chạy của reviewer: dùng `npx playwright test <spec> -g "<TC>" --reporter=json`, ghi kết quả ra thư mục nháp. Trước mỗi lần chạy có ghi vào `qa-runs/`: nếu `git status` thấy evidence / run-results **chưa commit**, sao lưu ra thư mục nháp trước.
- **Phiếu HITL do orchestrator tóm tắt** (gộp câu hỏi, rút gọn, thêm đề xuất) **cũng phải qua qa-reviewer** đối chiếu với `q-and-a.md` trước khi đưa người dùng: không sót câu / ý con, đề xuất khớp bản gốc, chỗ orchestrator tự thêm ý phải được nêu rõ (người dùng chốt 2026-11-26).
- **Soát đủ mà không tốn thừa** (người dùng chốt 2026-11-26):
  - Đưa sẵn cho qa-reviewer **kết quả chạy** (`run-results/*.json`, số liệu, lỗi đã đọc): reviewer chỉ chạy lại test nào nghi ngờ (`-g`), không chạy lại cả spec.
  - **Soát sâu theo rủi ro:** kỹ ở test có `test.fail()`, oracle, điểm đổi trang, phân loại bug; lướt ở test giao diện đơn giản đã pass ổn định.
  - **Lượt 2 chỉ soát phần thay đổi** (`git diff`) so với từng phát hiện, không soát lại từ đầu.
  - **Lượt 2 chỉ chạy khi lượt 1 còn phát hiện 🔴 (nghiêm trọng) hoặc 🟠 (lớn)** (người dùng chốt 2026-11-27). Chỉ có 🟡 (góp ý nhỏ) / ❓ thì orchestrator **tự kiểm** từng dòng bảng "Xử lý sau review" với code (đọc lại, chạy typecheck / test liên quan) rồi ghi `## Orchestrator tự kiểm` vào file review; vẫn trình người dùng trước khi push.
  - Sửa theo review: nếu agent đã viết còn ngữ cảnh gọn thì gọi lại nó; nếu ngữ cảnh đã phình (nhiều lượt, file lớn) thì **tạo agent mới, chỉ đưa đúng file + danh sách phát hiện** (rẻ hơn). Sửa máy móc theo danh sách rõ ràng dùng model Sonnet.
  - Feature rất lớn và cần gấp mới chia nhiều qa-reviewer song song theo màn hình (nhanh 2–3 lần, tốn token 1,5–2 lần).

### Khi không tái hiện được / không làm được một phát hiện của qa-reviewer
**Không tự đóng phát hiện.** Quay lại trao đổi với `qa-reviewer` (gửi đúng cách mình đã thử), hai bên chốt giải pháp (xem `qa-reviewer.md` mục 6b), rồi **báo lại người dùng** trước khi làm tiếp, gồm 3 ý:
1. **Không tái hiện được / không làm được ở điểm nào**: mình đã thử thế nào, khác phát hiện của reviewer ở đâu.
2. **Sau khi trao đổi, chốt thế nào**: kết luận của hai bên (phát hiện đúng / đúng một phần / sai) kèm bằng chứng, và sẽ làm gì.
3. **Phương án đề xuất**: 1–2 phương án, nêu phương án tối ưu (lợi / hại ngắn gọn) để người dùng dễ quyết.
Lý do: reviewer có nghiệp vụ test chuẩn; một kết luận "không tái hiện được" vội vàng có thể bỏ sót bug thật (SD-102 B5: chỉ nghe `console`, thực tế là `pageerror`).

Đặt `hitl_pending = "HITL #1"`.

## ⏸ HITL #1: trả lời câu hỏi
**Dừng pipeline**, thông báo:
```
⏸ HITL #1: test-design đã xong.
🔍 Review: [kết luận + số phát hiện trong reviews/review-test-design.md]
📋 Câu hỏi Open: [liệt kê từ q-and-a.md, kèm "Đề xuất"]
Trả lời trong chat (mình ghi vào cột Trả lời) hoặc tự sửa file, rồi gõ: "HITL #1 done"
```
Khi người dùng xác nhận: ghi câu trả lời vào cột **Trả lời** của `q-and-a.md`, đổi trạng thái thành `Answered`, cập nhật viewpoint/known-issues theo câu trả lời, thêm các câu có giá trị dùng lại vào `knowledge-base/q-and-a-archive.md`, đặt `hitl_pending = null`.

## Bước 2: test-impl
Gọi agent `test-impl` với: `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `spec-review.md`.
Kiểm tra: `test-cases.csv` có ≥1 TC, mọi TC có `linked_ac`, mọi viewpoint `scope=in` có ≥1 TC, mọi BUG-xx có TC.
Gọi `qa-reviewer` (test-impl).
Đặt `hitl_pending = "HITL #2"`.

## ⏸ HITL #2: duyệt test design
**Dừng pipeline**, thông báo:
```
⏸ HITL #2: test-impl đã xong.
📄 Cần duyệt: viewpoint.csv (X viewpoint), test-cases.csv (X TC: Y automatable)
   [bảng tóm tắt: TC id | title | technique | priority]
Gõ "HITL #2 approved" hoặc "HITL #2 feedback: <ý kiến>"
```
Nếu có feedback thì gọi lại `test-impl` kèm feedback. Nếu approved thì đổi `status` các TC thành `approved` và đặt `hitl_pending = null`.

## Bước 3: script-gen
Gọi agent `script-gen` với: `test-cases.csv`, `test-data.md`, `spec-review.md`, thư mục `tests/`.
Kiểm tra: `npx playwright test --list tests/specs/<feature>.spec.ts` chạy được, số test khớp số TC `automatable`; `npm run typecheck` + `npm run lint` 0 error (script-gen chỉ giao khi sạch, chưa sạch thì trả lại trước khi gọi qa-reviewer).
Gọi `qa-reviewer` (script-gen).

**Đổi quy ước giữa chừng** (vd thêm cột `screen`): liệt kê các file đã tạo bị ảnh hưởng, cập nhật chúng trước HITL tiếp theo.

## Bước 4: executor
Gọi agent `executor` (phạm vi: cả feature, `npm run test:run -- <feature> --official`; feature `-api` thêm `--include-full` để gồm cả tag `@full`, review N1 RB-102). Đọc `triage.md` (mục mới nhất), lưu `last_run_id`.
Không còn script-issue thì executor chụp evidence: `npm run test:evidence -- <feature> --official`.
Gọi `qa-reviewer` (executor) để soát phân loại, nhất là đối chiếu với `known-issues.md`.
- Có `script-issue` → **Vòng lặp healer**
- Có `real-bug` → **HITL #3**
- Tất cả pass hoặc chỉ flaky → **Bước 6/7**

## Vòng lặp healer
1. Với mỗi TC script-issue: nếu `heal_counters[tc] >= 2` thì đánh dấu `needs-manual-fix` và bỏ qua.
2. Gọi agent `healer` với danh sách TC và số vòng. Tăng `heal_counters[tc]`.
3. TC healer báo `reclassify: real-bug` → chuyển sang danh sách real-bug.
4. Gọi `executor` chạy lại subset các TC đã sửa (`npm run test:run -- <feature> --official -g "TC-001|TC-004" --triggered-by healer-round-N`) → đọc lại `triage.md` → lặp lại.

## ⏸ HITL #3: duyệt bug
**Dừng pipeline**, đặt `hitl_pending = "HITL #3"`:
```
⏸ HITL #3: executor đã phân loại xong.
🐛 Real bug cần duyệt: [TC id | tóm tắt | expected vs actual | severity]
Gõ "HITL #3 approved" | "HITL #3 approved: TC-001, TC-003" | "HITL #3 rejected: TC-002 <lý do>"
```
Bug bị từ chối (báo nhầm) thì chuyển lại thành script-issue để healer xử lý.

## Bước 6: bug report → `defects.md`
Gọi agent **`bug-reporter`** (`.claude/agents/bug-reporter.md`, chuẩn ISTQB / ISO/IEC/IEEE 29119-3) với danh sách bug đã duyệt và severity đã chốt ở HITL #3. Agent tự tái hiện từng bug trên trình duyệt sạch, thử biến thể, viết `defects.md` và `evidence/bugs/<ticket>_BUG-xx/manual/`. Mẫu tối thiểu mỗi bug:
```markdown
### BUG-01: [Chức năng] hành vi sai, ngắn gọn
- **Ticket**: `[id_bug_n]` (chưa log) · **Severity / Priority**: High / P2 (đề xuất, PO chốt), kèm lý do
- **Môi trường**: <baseURL>, Chromium, ngày · **Tần suất**: x/y lần
- **Liên quan**: AC-x · TVP-xxx · TC-xxx · Qx
- **Điều kiện trước**, **Các bước tái hiện** (đánh số, dữ liệu cụ thể)
- **Kết quả mong đợi** (trích AC / Q&A) · **Kết quả thực tế**
- **Evidence**: `evidence/bugs/[id_bug_n]_BUG-xx/TC-xxx/` (ảnh khoanh đỏ + video)
```
Đầu file có bảng tổng hợp: `| Bug | Ticket | TC | Tiêu đề | Severity | Priority | Trạng thái |`. Cuối file ghi các BUG-xx trong `known-issues.md` **không** đưa vào report, kèm lý do.
Tự làm lại các bước tái hiện trên trình duyệt sạch trước khi ghi. Thử cả **biến thể** (chiều ngược lại, dữ liệu khác, trang khác). Tái hiện độc lập bằng script riêng `tests/repro/<feature>.repro.ts` (dùng `tests/repro/repro-kit.ts`, chạy `npm run repro -- <feature>`): ảnh + README (thao tác, kết quả, số lần lặp) vào `evidence/bugs/<ticket>_BUG-xx/manual/`. Tái hiện bằng tay thật thì ghi rõ "bằng tay".
Có biến thể thì **mở rộng TC đang bắt bug** để kiểm tra mọi biến thể (`expect.soft`), không tạo TC mới, và chụp lại evidence cho mọi biến thể.
Test của bug đã duyệt giữ nguyên trạng thái **fail**: `test.fail(true, 'BUG-xx: …')` + tag `@BUG-xx` để CI xanh nhưng vẫn theo dõi bug (test báo khi bug được sửa). Test có phần đang đúng: cổng L18 trước khi khai báo bug (web: `gateThenFail()` + nhãn `CORRECT` trong `tests/utils/known-bug.ts`; API: mẫu 5 bước có `GATE`), không gọi `test.fail()` ở dòng đầu. Thêm `'BUG-xx': '[id_bug_n]'` vào `tests/data/bugs.ts`, ghi `BUG-xx` vào cột `notes` của TC (RTM đọc cột này), rồi chụp lại evidence: `npm run test:evidence -- <feature> --official -g "TC-xxx"`.

## Bước 7: RTM → `npm run rtm` → `rtm.md` + `rtm-report.html`
Ma trận: **AC → viewpoint → TC → kết quả lần chạy cuối → bug**.
Cột: `AC | TVP | TC | Title | Technique | Auto? | Result | Bug`.
Tổng hợp: % AC có TC, % AC đạt (mọi TC liên quan Passed; skip / flaky / chưa chạy thì **không** tính đạt), các AC chưa có TC (gap), số bug đang mở theo AC, số TC flaky / cần làm tay. Có cảnh báo khi lần chạy không full hoặc số TC lệch.
Tạo bằng `npm run rtm -- <feature>` (không làm tay, chỉ feature đang làm): `rtm.md` xem trên GitHub, `rtm-report.html` tự chứa, mở bằng trình duyệt.
Sau bước 6 + 7 gọi `qa-reviewer` với bước `defects` → `reviews/review-defects.md`.

Cuối cùng in tóm tắt: số TC, pass/fail, số bug, coverage. Gợi ý commit.

---

## Resume
- `hitl_pending != null` → đang chờ người duyệt HITL đó
- Có `spec-review.md` + `viewpoint.csv` → bước 1 xong
- `q-and-a.md` không còn câu blocking `Open` → HITL #1 xong
- Có `test-cases.csv` và các TC ở trạng thái `approved` → HITL #2 xong
- Có `tests/specs/<feature>.spec.ts` → bước 3 xong
- Có `triage.md` → bước 4 xong
- Có `defects.md` → bước 6 xong
- Có `rtm-report.html` → hoàn tất
