# Quy trình AI agent của dự án

Giải thích pipeline AI agent của dự án: các agent, điểm duyệt của người, luật vận hành và nơi lưu kết quả.

- **Cập nhật**: 2026-11-30
- **Nguồn chuẩn**: [`.claude/commands/qa-orchestrator.md`](../.claude/commands/qa-orchestrator.md) và [`.claude/agents/*.md`](../.claude/agents/); tài liệu này chỉ giải thích, khi lệch nhau thì luật gốc đúng
- **Bản HTML**: [ai-agent-workflow.html](ai-agent-workflow.html), sơ đồ tương tác (bấm vào từng khối để xem chi tiết), rút gọn từ tài liệu này, sửa cùng commit
- **Phạm vi**: 6 agent theo bước, qa-reviewer, `/qa-orchestrator`, 3 điểm HITL

## 1. Tóm tắt

Pipeline QA gồm **6 agent theo bước** (test-design, test-impl, script-gen, executor, healer, bug-reporter), **1 agent soát (qa-reviewer)** chạy sau mỗi bước và **1 lệnh điều phối** `/qa-orchestrator`; agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
Người duyệt chốt ở **3 điểm HITL** (human-in-the-loop: pipeline dừng chờ người quyết) và duyệt mọi commit / push.
Dự án phát triển tiếp từ repo v1 [learn-ai-automation-test](https://github.com/MyHanhYuuki/learn-ai-automation-test): giữ quy trình QA, chỉ thêm công cụ Playwright MCP cho các agent cần trình duyệt thật (chi tiết: [mcp.md](mcp.md)).

## 2. Sơ đồ luồng

Hình khối: chữ nhật = agent theo bước, bo tròn = qa-reviewer, hình thoi = người duyệt / rẽ nhánh, hình bình hành = file kết quả. Mỗi nút qa-reviewer gồm cổng máy kiểm `npm run check:docs -- <feature>` chạy trước (còn lỗi thì trả agent của bước đó sửa, chưa review).

```mermaid
flowchart TD
    REQ[/"requirement/requirement.md"/] --> TD["[1] test-design"]
    TD --> O1[/"spec-review.md, viewpoint.csv,<br/>q-and-a.md, known-issues.md, improvements.md"/]
    O1 --> R1(["check:docs, qa-reviewer"])
    R1 --> H1{"HITL #1<br/>trả lời câu hỏi"}
    H1 --> TI["[2] test-impl"]
    TI --> O2[/"test-cases.csv, test-data.md"/]
    O2 --> R2(["check:docs, qa-reviewer"])
    R2 --> H2{"HITL #2<br/>duyệt test case"}
    H2 -- "cần sửa" --> TI
    H2 -- "duyệt" --> SG["[3] script-gen<br/>--list, typecheck, lint: 0 error"]
    SG --> O3[/"tests/pages/, tests/specs/feature.spec.ts"/]
    O3 --> R3(["check:docs, qa-reviewer"])
    R3 --> EX["[4] executor<br/>lần chạy chính thức"]
    EX --> O4[/"run-results/*.json, triage.md, evidence/"/]
    O4 --> R4(["check:docs, qa-reviewer"])
    R4 --> Q{"Phân loại"}
    Q -- "script-issue" --> HE["[5] healer<br/>tối đa 2 vòng / TC"]
    HE -- "chạy lại các TC đã sửa" --> EX
    HE -- "quá 2 vòng" --> MF[/"needs-manual-fix"/]
    Q -- "flaky" --> FL[/"ghi nhận, không chặn"/]
    Q -- "real-bug" --> H3{"HITL #3<br/>duyệt bug + severity"}
    H3 -- "từ chối (báo nhầm)" --> HE
    H3 -- "duyệt" --> BR["[6] bug-reporter<br/>tái hiện độc lập"]
    BR --> O6[/"defects.md, evidence/bugs/*/manual/"/]
    Q -- "pass / chỉ flaky" --> RT
    O6 --> RT["[7] orchestrator<br/>npm run rtm"]
    RT --> O7[/"rtm.md, rtm-report.html"/]
    O7 --> R5(["check:docs, qa-reviewer<br/>review-defects.md"])
    R5 --> RF(["qa-reviewer: review cuối<br/>review-final.md"])
    RF --> P{"Người duyệt<br/>commit / push"}
    P --> CI["CI: GitHub Actions"]

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class TD,TI,SG,EX,HE,BR,RT agent
    class R1,R2,R3,R4,R5,RF review
    class H1,H2,H3,Q,P human
    class REQ,O1,O2,O3,O4,O6,O7,MF,FL file
```

Hiển thị được trên GitHub. Trong VS Code cần extension *Markdown Preview Mermaid Support*.

## 3. Bảng vai

| Bước | Agent | Vào | Ra | Kiểm trước khi giao | Trình duyệt (MCP) |
|---|---|---|---|---|---|
| 1 | test-design | requirement, `knowledge-base/q-and-a-archive.md` | spec-review, viewpoint.csv, q-and-a, known-issues, improvements | Mỗi AC có ≥ 1 viewpoint; `check:docs` | Có: khám phá web |
| 2 | test-impl | viewpoint, Q&A đã trả lời, known-issues | test-cases.csv, test-data.md | Mọi viewpoint trong phạm vi và mọi BUG-xx có TC; `check:docs` | Không |
| 3 | script-gen | test-cases.csv, test-data.md | Page Object, `tests/specs/<feature>.spec.ts` | `--list` khớp số TC tự động hóa; `npm run typecheck` + `npm run lint` 0 error; bug đã biết có phần đang đúng: cổng `gateThenFail` trước `test.fail()` (L18); không chạy test | Có: kiểm locator |
| 4 | executor | spec, phạm vi do orchestrator giao | `run-results/*.json`, `triage.md`, `evidence/` | `check:docs`; không sửa code | Không (chạy bằng `npm run test:run`) |
| 5 | healer | TC gắn nhãn script-issue | code đã sửa, `healing-log.md` | Chạy lại riêng TC vừa sửa; typecheck + lint 0 error | Có: chạy và debug test |
| 6 | bug-reporter | bug đã duyệt ở HITL #3 | `defects.md`, `evidence/bugs/*/manual/`, `tests/repro/<feature>.repro.ts` | Tái hiện ≥ 2 lần; typecheck + lint cho script repro; `check:docs` | Có: tái hiện |
| 7 | orchestrator | test case, lần chạy mới nhất, defects | `rtm.md`, `rtm-report.html` (`npm run rtm`) | Script tự cảnh báo khi lần chạy không đủ hoặc số TC lệch | Không |
| sau mỗi bước | qa-reviewer | đầu ra của bước + mọi tài liệu trước đó | `reviews/review-<bước>.md`, `review-final.md` | Chạy `check:docs` trước; chỉ báo cáo, không sửa file | Có: kiểm chứng |

**Healer chưa chạy lần nào**:
- Khâu này đã thiết kế sẵn nhưng chưa được kích hoạt.
- Qua 5 feature, `triage.md` cuối của cả 5 đều ghi 0 script-issue và `qa-runs/` có 0 file `healing-log.md` (Bài 6 bỏ qua vì không có test hỏng).
- Các lỗi code test từng gặp (vd SD-102 S1 → S4) được phát hiện ở review script-gen hoặc khi đọc lỗi, và sửa ngay trong bước chạy, ghi ở mục "Lỗi code test đã sửa" của [triage SD-102](../qa-runs/saucedemo-products-cart-screen/triage.md), không qua healer.

## 4. Điểm duyệt của người (HITL)

| Điểm | Người quyết gì | Kết quả ghi vào |
|---|---|---|
| HITL #1 | Trả lời câu hỏi mở về requirement (kèm review test-design) | cột Trả lời của `q-and-a.md`; câu dùng lại được thêm vào `knowledge-base/q-and-a-archive.md` |
| HITL #2 | Duyệt viewpoint + test case, hoặc góp ý để test-impl sửa | cột `status` của `test-cases.csv` |
| HITL #3 | Duyệt bug thật và severity; bug bị từ chối (báo nhầm) chuyển lại thành script-issue cho healer | danh sách bug chuyển cho bug-reporter |
| Commit / push | Duyệt danh sách commit sau review cuối | lịch sử git |

Phiếu HITL do orchestrator tóm tắt (gộp câu hỏi, thêm đề xuất) cũng phải qua qa-reviewer đối chiếu với `q-and-a.md` trước khi đưa người duyệt, để không sót câu hay đổi ý.

## 5. Luật vận hành

1. **Chỉ orchestrator gọi agent.** Agent không gọi nhau, chỉ đọc / ghi file, nên mọi bước đều xem lại được.
2. **Máy kiểm trước, người soát sau.**
   - `npm run check:docs -- <feature>` (CRLF, link hỏng, CSV lệch cột, ID lệch giữa các file, thông tin cá nhân) chạy trước mỗi lượt review; với code là `npm run typecheck` + `npm run lint` (luật lint: [Bài 11](learning/11-eslint-ci-va-hoan-thien.md)).
   - Lý do: lỗi cơ học từng lọt (RTM đọc 0/4 trạng thái bug vì CRLF, bài học L20 trong `qa-reviewer.md`), để máy bắt thì reviewer dành thời gian cho oracle, biến thể, severity.
3. **Chạy thử không ghi vào `qa-runs/`.** Chỉ executor (lần chạy chính thức) dùng `npm run test:run` / `test:evidence`; chạy thử, chạy với server giả, chạy của reviewer dùng `npx playwright test -g` và ghi ra thư mục nháp. Lý do: một lần chạy thử đã đè evidence thật chưa commit (L19). Máy chặn: `test:run`, `test:evidence`, `test:stability` từ chối chạy khi thiếu cờ `--official`.
4. **Tái hiện bug độc lập.** bug-reporter tái hiện bằng phiên trình duyệt mới và cách thao tác khác code test (`npm run repro`), để chắc lỗi nằm ở sản phẩm chứ không ở code test.
5. **Healer chỉ sửa test sai.** Không đụng real-bug, không sửa expected, không `test.skip` / `test.fixme`; debug thấy web làm sai thì trả lại `reclassify: real-bug`. Không thêm, dời, xóa `test.fail()` / `gateThenFail()` hay nhãn `CORRECT` (L18).
6. **Không tự đóng phát hiện review.** Không tái hiện được hay không làm được thì trao đổi lại với qa-reviewer, rồi báo người dùng 3 ý: khác ở đâu, chốt thế nào, phương án đề xuất. Lý do: một kết luận "không tái hiện được" vội vàng từng suýt bỏ sót bug thật (SD-102 B5).
7. **Vòng bắt buộc trước khi push.** Sửa theo review và điền bảng "Xử lý sau review"; còn phát hiện mức nghiêm trọng / lớn thì qa-reviewer kiểm lại lượt 2 (chỉ phần thay đổi), chỉ còn góp ý nhỏ thì orchestrator tự kiểm; sau đó người dùng duyệt commit / push.
8. **Mặc định chạy tuần tự từng feature** để không vượt hạn mức sử dụng (Bài 10 từng chạm hạn mức giữa chừng); chỉ chạy song song khi người dùng yêu cầu.
9. **Mở đầu file theo chuẩn.** Mọi file agent viết ra mở đầu bằng 1 câu mô tả + 3–6 dòng thông tin chính (≤ ~80 từ), chi tiết đặt ở mục riêng bên dưới ([chuẩn phần mở đầu](chuan-mo-dau-tai-lieu.md)); qa-reviewer kiểm điểm này.

## 6. Nơi lưu kết quả

- Mỗi feature một thư mục `qa-runs/<feature>/` (requirement, tài liệu phân tích, test case, `run-results/`, `triage.md`, `defects.md`, `rtm.md` + `rtm-report.html`, `evidence/`, `reviews/`); `.qa-state.json` giữ trạng thái chờ HITL và số vòng healer, không commit.
- Code test dùng chung trong `tests/`.
- Cây thư mục đầy đủ: [README, mục Project structure](../README.md#project-structure).
- Tiến độ từng bài: [tổng quan dự án, mục 7](tong-quan-du-an.md).

## 7. Sau pipeline: CI

CI (GitHub Actions, không phải AI, [playwright.yml](../.github/workflows/playwright.yml)) có 3 job:
- **PR**: job `test` chạy typecheck + lint rồi web `@smoke`; job `api-smoke` chạy API `@smoke` trên Restful Booker cục bộ (Docker trong runner, ảnh ghim theo digest). Cả hai lỗi là đỏ thật (không `continue-on-error`); cả hai là **check bắt buộc**: `main` bật branch protection (2026-11-30), đỏ thì không gộp được.
- **Push vào `main`** (và chạy tay): job `test` chạy typecheck + lint rồi toàn bộ test web.
- **`api-full`**: toàn bộ API, hằng tuần trên máy chủ công khai; chạy tay chọn `public` hoặc `local`.

Executor không sửa code: lint hay typecheck fail trên CI là lỗi của code test, trả về script-gen / healer.

## 8. So với agent có sẵn của Playwright

Từ bản 1.56, Playwright có 3 agent tạo bằng `npx playwright init-agents` ([tài liệu Test Agents](https://playwright.dev/docs/test-agents)): **planner** (khám phá web, viết kế hoạch test), **generator** (biến kế hoạch thành code), **healer** (chạy và sửa test hỏng). Dự án không dùng 3 agent này mà viết agent riêng, chỉ mượn công cụ MCP của Playwright.

| Pipeline của dự án | Agent Playwright tương ứng | Khác biệt |
|---|---|---|
| test-design (requirement, viewpoint, Q&A) | planner (một phần) | planner đi từ web đang chạy, không đọc requirement, không hỏi lại BA / PO |
| test-impl (test case có kỹ thuật, có duyệt) | planner (một phần) | Kế hoạch của planner không có EP / BVA, không có bước duyệt |
| script-gen | generator | Cùng việc, cùng công cụ trình duyệt |
| executor (chạy + phân loại flaky / script-issue / real-bug) | không có | Playwright không có bước phân loại |
| healer | healer | Theo tài liệu Playwright, healer trả về "a passing test, or a skipped test if the healer believes that functionality is broken", tức có thể skip test để che bug. Healer của dự án không được skip, chỉ sửa script-issue |
| qa-reviewer, 3 HITL, bug report, RTM | không có | Phần quy trình QA, Playwright không làm |

Tóm lại: agent của Playwright lo phần viết và sửa code test; pipeline của dự án bọc thêm quy trình QA ở trước (phân tích yêu cầu, thiết kế test case) và ở sau (phân loại lỗi, bug report, truy vết), có người duyệt ở giữa.

Playwright khuyên tạo lại định nghĩa agent mỗi khi nâng cấp. Dự án dùng agent tự viết, nên khi nâng Playwright phải đối chiếu lại danh sách công cụ MCP trong dòng `tools:` của từng agent.

**Ngoài thực tế** (cuối 2026): AI agent cho testing còn mới, chưa có chuẩn chung.
- Team nhỏ, cần nhanh bộ hồi quy cho web có sẵn: thường dùng thẳng agent có sẵn (Playwright, Copilot…).
- Team cần truy vết và người duyệt (outsource có khách yêu cầu viewpoint, RTM; tài chính, y tế): tự dựng pipeline nhiều agent theo quy trình của mình, như dự án này.
- Cái "chuẩn" nằm ở quy trình QA (ISTQB: phân tích → thiết kế → thực thi → báo cáo); AI làm từng bước nhanh hơn, không thay quy trình.

| Tình huống | Nên dùng |
|---|---|
| Có requirement, cần test case được duyệt, cần RTM | Pipeline như dự án này |
| Web có sẵn, chưa có tài liệu, cần nhanh bộ smoke / hồi quy | Agent có sẵn của Playwright |
| Bộ test cũ hay hỏng vì đổi giao diện | healer (của Playwright hoặc của dự án), có người xem lại trước khi merge |

Đánh đổi: pipeline của dự án tốn nhiều token, thời gian và file phải bảo trì hơn; đổi lại mọi test truy được về yêu cầu và có người chịu trách nhiệm duyệt.
