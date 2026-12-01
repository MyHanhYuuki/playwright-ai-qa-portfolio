# Review: `docs/ai-agent-workflow.md` (+ `docs/ai-agent-workflow.html`), Bài 11 (cấp repo)

Biên bản review cấp repo cho tài liệu quy trình AI agent (bản Markdown và bản HTML), Bài 11.

- **Ngày**: 2026-11-30 · **Reviewer**: qa-reviewer · **Nhánh**: `feat/bai11-hoan-thien`
- **Phạm vi**: `docs/ai-agent-workflow.md`, `docs/ai-agent-workflow.html`
- **Kết luận**: **Cần sửa** · 0 Critical · 7 Major · 15 Minor · 1 điểm nghi ngờ
- **Nguồn**: `.claude/commands/qa-orchestrator.md`, `.claude/agents/*.md`, `CLAUDE.md`, workflow CI · không gửi request

## Phạm vi và cách kiểm
- **Phạm vi**: `docs/ai-agent-workflow.md` (191 dòng) và bản tương tác `docs/ai-agent-workflow.html`. Hai góc nhìn: (1) độ chính xác so với luật thật của pipeline; (2) văn phong chuyên nghiệp.
- **Nguồn đối chiếu**: `.claude/commands/qa-orchestrator.md`; `.claude/agents/*.md` (7 file, dòng `tools:` và quy trình); `CLAUDE.md`; `README.md` (sơ đồ QA process); `.github/workflows/playwright.yml`; `.mcp.json`; `qa-runs/*/reviews/` (5 feature); `docs/tong-quan-du-an.md` §7; tài liệu Playwright Test Agents (bản nguồn `docs/src/test-agents-js.md` trong repo microsoft/playwright).
- **Cách kiểm** (không gửi request tới máy chủ đang test, không chạy test):
  - Đọc toàn bộ 2 file; so từng khẳng định với file luật tương ứng.
  - Đếm emoji bằng script nháp (Unicode `Extended_Pictographic`): `.md` **51** emoji, 16 loại (🔍 9, ⏸ 6, 👤 4, 📝 4, ✍ 4, ▶ 4, 🩺 4, 🐞 4, 🎯 3, ⚙ 2, ✅ 2, 🤖 1, 🔌 1, 📄 1, 🛒 1, 🔗 1); `.html` **0**.
  - `find qa-runs -name healing-log.md`: **0** file. `ls qa-runs/*/reviews/`: `review-final.md` có ở **5/5** feature.
  - `git log` hai file: lần sửa cuối **2026-11-25** (trước Bài 8 → 11).
  - Quét riêng tư: không có đường dẫn máy, email; chỉ link GitHub của `MyHanhYuuki`.

## Checklist (tài liệu giải thích quy trình)
| # | Tiêu chí | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Đúng với luật thật (`qa-orchestrator.md`, file agent) | Không đạt | A1, A2, A4, A5, B1–B4 |
| 2 | Đủ các bước / cổng hiện hành (check:docs, lint, review cuối, lượt 2, chạy thử) | Không đạt | B1–B4 |
| 3 | Nhất quán nội bộ và với README / HTML | Không đạt | A3, A4, C1–C4 |
| 4 | Rõ ràng, không trùng lặp | Không đạt | D2 |
| 5 | Văn phong chuyên nghiệp (ít icon) | Không đạt | D1 |
| 6 | Khẳng định có nguồn, không nói quá | Không đạt | A5, D3 |
| 7 | Riêng tư | Đạt | Quét: 0 đường dẫn máy, 0 email |
| 8 | Link tương đối mở được | Đạt | 2 link (`ai-agent-workflow.html`, repo v1) đúng |

## A. Phát hiện mới (sai so với thực tế)
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| A1 | Sơ đồ luồng chỉ có qa-reviewer sau test-design và test-impl; **không** có review sau script-gen, executor, defects, review cuối. Mâu thuẫn chính câu dòng 3 ("soát lại sau mỗi bước") và sơ đồ README (có R3, R4, RF) | `ai-agent-workflow.md` dòng 79–84, 88 (`A3 --> EX` không qua reviewer); `qa-orchestrator.md` mục "Review sau mỗi bước" và cuối Bước 7 (`review-defects.md`); README dòng 77–82 | 🟠 | Vẽ lại theo `qa-orchestrator.md`: reviewer sau [1], [2], [3], [4], sau [6]+[7] (defects), và review cuối; dùng chung một sơ đồ với README (một bản gốc, README tóm) |
| A2 | Mô tả CI đã cũ: "mỗi lần push tự chạy toàn bộ test" | dòng 68; workflow hiện có 3 job: `test` (PR: typecheck + lint + web `@smoke`; push `main` / chạy tay: toàn bộ web), `api-smoke` (PR, Docker cục bộ, chặn), `api-full` (hằng tuần + chạy tay) | 🟠 | Thay bằng 1 dòng đúng + link workflow; không lặp chi tiết (gốc ở README / tổng quan §4) |
| A3 | Bản HTML lệch nhiều hơn bản md: ghi "**5** AI agent"; nút MCP ghi "Chỉ **3** agent được dùng: test-design, script-gen và healer" (thực tế 5: thêm qa-reviewer, bug-reporter theo dòng `tools:`); không có nút qa-reviewer; CI "tự chạy toàn bộ test mỗi lần push". README và tổng quan §6 đều link tới bản này | `.html` (văn bản đã bỏ thẻ) dòng 76, 91, 151; `.claude/agents/qa-reviewer.md`, `bug-reporter.md` dòng 4 | 🟠 | Xem E1: cập nhật cùng lúc với md hoặc ghi rõ "bản rút gọn, cập nhật ngày …"; tối thiểu sửa 3 câu sai |
| A4 | Số agent không nhất quán: dòng 3 "6 AI agent", dòng 26 "5 AI AGENT" nhưng liệt kê 6 | dòng 3, 26–57 | 🟡 | "6 agent theo bước + 1 qa-reviewer + orchestrator" thống nhất mọi nơi (xem C4) |
| A5 | Healer được trình bày như khâu đang chạy, nhưng **chưa chạy lần nào** trong 5 feature (0 `healing-log.md`; Bài 6 bỏ qua theo README). Dễ bị hiểu là đã có kết quả tự sửa test | `find qa-runs -name healing-log.md` = 0; README dòng 186, 192 | 🟠 | Thêm 1 câu ở mô tả healer và bảng phân vai: "Thiết kế sẵn; đến Bài 11 chưa có script-issue nên chưa chạy" |

## B. Thiếu sót
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| B1 | Thiếu cổng "máy kiểm trước": `npm run check:docs -- <feature>` bắt buộc trước **mỗi** lượt review | `qa-orchestrator.md` mục Review, dòng đầu; `qa-reviewer.md` quy tắc 13 | 🟠 | Thêm vào sơ đồ (nút trước mỗi reviewer, hoặc chú thích chung) và mục Nguyên tắc |
| B2 | Thiếu `npm run typecheck` + `npm run lint` (0 error) ở bước script-gen; tài liệu chỉ nói `--list` cũng không có | `script-gen.md` bước 6; `CLAUDE.md` Quy ước viết test | 🟠 | Thêm vào mô tả script-gen và bảng phân vai (cột "Kiểm trước khi giao"); link Bài 11 |
| B3 | Thiếu review cuối (`review-final.md`, có ở 5/5 feature) và vòng bắt buộc trước khi push (lượt 2 chỉ khi còn 🔴 / 🟠, ngược lại orchestrator tự kiểm) | `qa-runs/*/reviews/review-final.md`; `qa-orchestrator.md` "Vòng bắt buộc trước khi push" | 🟡 | Thêm bước "Review cuối → người duyệt commit / push" ở cuối sơ đồ |
| B4 | Thiếu các luật vận hành đã chốt: chạy thử không ghi vào `qa-runs/` (chỉ executor chạy chính thức); mặc định chạy tuần tự từng feature; không tự đóng phát hiện review (trao đổi lại, báo người dùng 3 ý); phiếu HITL do orchestrator tóm tắt phải qua qa-reviewer | `qa-orchestrator.md` mục Review (các gạch đầu dòng ngày 2026-11-26 → 27) và mục "Khi không tái hiện được"; `qa-reviewer.md` 6b | 🟡 | Mục Nguyên tắc thêm 4 dòng, mỗi dòng 1 câu + lý do (sự cố đã xảy ra, link ai-log) |
| B5 | Thiếu nhánh HITL #3 từ chối: bug bị từ chối chuyển lại script-issue → healer | `qa-orchestrator.md` mục HITL #3 dòng cuối | 🟡 | Thêm cạnh `H3 -- "từ chối" --> HE` |
| B6 | Mục 4 (nơi lưu) thiếu `rtm.md`, `evidence/` (`all-cases/`, `bugs/*/manual/`), `.qa-state.json` (không commit); `tests/` thiếu `api/`, `repro/`, `utils/` | dòng 119–139; `CLAUDE.md` Cấu trúc; README Project structure | 🟡 | Bổ sung hoặc thay bằng link tới README "Project structure" (một bản gốc) |
| B7 | Không có ngày cập nhật, không nói file nào là luật gốc | đầu file | 🟡 | Dòng đầu: "Cập nhật lần cuối: …. Luật gốc: `qa-orchestrator.md`, `.claude/agents/*.md`; tài liệu này giải thích, khi lệch thì luật gốc đúng" |
| B8 | Phần công cụ gọi chung "Playwright MCP" mà không nói server thật (`playwright-test`, `npx playwright run-test-mcp-server`) và agent nào có quyền gì | dòng 65; `.mcp.json`; dòng `tools:` 7 agent | 🟡 | 1 câu + link `docs/mcp.md` (đang soạn ở Bài 11): 5 agent có công cụ trình duyệt, test-impl và executor không có (quyền tối thiểu) |

## C. Không nhất quán giữa các file
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| C1 | `rtm-report.html` gán cho bước [6] ở mục 4, nhưng bảng phân vai ghi bước 7 do orchestrator tạo | dòng 135 và 117; `qa-orchestrator.md` Bước 7 | 🟡 | Ghi `[7] orchestrator (npm run rtm)` cho `rtm.md` + `rtm-report.html` |
| C2 | Mục 5 "Lộ trình các bài" đã cũ (chỉ Bài 1 "xong"; Bài 2–10 đã xong, Bài 6 bỏ qua) và trùng với `tong-quan-du-an.md` §7 + README roadmap | dòng 141–155 | 🟡 | Bỏ mục này, thay bằng 1 dòng link tổng quan §7 (một nơi giữ tiến độ) |
| C3 | Cùng icon 🔍 cho hai vai khác nhau (test-design và qa-reviewer) | dòng 28, 59, 77, 79, 107–108 | 🟡 | Hết khi bỏ icon (D1); nhãn chữ `[1] test-design`, `qa-reviewer` |
| C4 | Nguồn luật cũng lệch: mô tả agent ghi "bước 1/5 … 5/5" (6 agent), `qa-orchestrator.md` dòng 3 ghi "5 agent chạy tuần tự" | `.claude/agents/test-design.md`, `test-impl.md`, `script-gen.md`, `executor.md`, `healer.md` dòng 3; `qa-orchestrator.md` dòng 3 | 🟡 | Ngoài phạm vi file này nhưng làm tài liệu sai theo: sửa "bước n/6" và "6 agent" trong cùng commit |

## D. Sai kỹ thuật / sai chuẩn trình bày
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| D1 | Quá nhiều icon: **51 emoji** (16 loại) trong 191 dòng, ở cây thư mục, nút sơ đồ Mermaid, ô bảng, lộ trình. Người học đánh giá "trông như AI sinh, thiếu chuyên nghiệp"; quy ước mới: tài liệu dự án không dùng emoji (chỉ tiêu đề khung bài học giữ emoji cố định) | đếm bằng script nháp (xem Cách kiểm) | 🟠 | Bỏ toàn bộ emoji. Thay bằng nhãn chữ: `[1]`…`[6]`, `HITL #n`, "Người duyệt", "CI". Trong Mermaid phân biệt vai bằng **hình khối** (hình thoi = điểm duyệt, hình bình hành = file) và `classDef` màu, không bằng emoji |
| D2 | Cấu trúc trùng lặp: mục 1 (cây) và mục 3 (bảng) nói cùng một thông tin vào / ra từng agent; cộng bản HTML là 3 chỗ phải sửa mỗi lần đổi | dòng 9–69 và 103–117 | 🟡 | Cấu trúc đề xuất: (1) Tóm tắt 3 câu + ngày cập nhật + luật gốc; (2) Sơ đồ luồng (một sơ đồ, đúng luật); (3) Bảng vai: Bước · Agent · Vào · Ra · Kiểm trước khi giao · Công cụ; (4) Điểm duyệt HITL: ai quyết gì; (5) Luật vận hành (mục B4) kèm lý do; (6) Nơi lưu (link README); (7) So với agent có sẵn của Playwright. Bỏ cây thư mục và lộ trình |
| D3 | Mục 7 nói về agent của Playwright không dẫn nguồn. Tài liệu chính thức có câu xác nhận đúng điểm dự án nêu: healer trả về "a passing test, or a skipped test if the healer believes that functionality is broken"; và khuyên tạo lại định nghĩa agent mỗi khi nâng Playwright | dòng 164–175; https://playwright.dev/docs/test-agents (mục Healer, Getting Started) | 🟡 | Thêm link + trích ngắn; thêm 1 dòng: "Dự án dùng agent tự viết, nên khi nâng Playwright phải đối chiếu lại danh sách công cụ MCP trong `tools:`" |

## E. Đề xuất quy trình
| # | Vấn đề | Bằng chứng | Mức | Đề xuất |
|---|---|---|---|---|
| E1 | Không có luật đồng bộ md ↔ html. HTML **không phải bản sao** (sơ đồ tương tác tự viết, nội dung riêng trong mảng JS) nên mọi thay đổi phải sửa tay 2 nơi; đã lệch từ 2026-11-25 | `git log` 2 file; A3 | 🟡 | Chọn 1: (a) giữ HTML, ghi đầu file "bản tương tác rút gọn, cập nhật …", sửa cùng commit với md (thêm vào checklist cuối bài); (b) bỏ HTML, chỉ giữ Mermaid trong md (GitHub hiển thị được). Đề xuất (b) nếu không có nhu cầu trình bày tương tác: một nguồn, không lệch |
| E2 | `CLAUDE.md` "Xong một bài" chỉ bắt cập nhật tổng quan §7, §12 và ai-log; không nhắc tài liệu pipeline khi đổi luật orchestrator / agent | `CLAUDE.md` mục Quy ước tài liệu | 🟡 | Thêm: "Đổi `qa-orchestrator.md` hoặc file agent thì cập nhật `docs/ai-agent-workflow.md` (và HTML nếu còn giữ) cùng commit" |

## ❓ Nghi ngờ cần kiểm
| # | Câu hỏi | Cách kiểm |
|---|---|---|
| ❓1 | Người học còn cần bản HTML tương tác không (giữ thì tốn công đồng bộ, E1) | Hỏi người học ở bước duyệt Bài 11 |

## Việc cần làm trước khi commit (xếp theo mức độ)
1. 🟠 A1 + B1 + B2: vẽ lại sơ đồ luồng theo `qa-orchestrator.md` (reviewer sau mọi bước, `check:docs` trước review, typecheck + lint ở script-gen), đồng bộ với sơ đồ README.
2. 🟠 D1: bỏ 51 emoji, dùng nhãn chữ và hình khối Mermaid.
3. 🟠 A2, A3, A5: sửa mô tả CI, sửa 3 câu sai của HTML (hoặc quyết E1), ghi trung thực healer chưa chạy.
4. 🟡 D2: tái cấu trúc (bỏ cây thư mục, bỏ lộ trình C2, một bảng vai).
5. 🟡 B3–B8, C1, C3, C4, D3, E2: bổ sung luật vận hành, review cuối, nhánh từ chối HITL #3, nơi lưu, ngày cập nhật, link `docs/mcp.md`, nguồn Playwright; sửa "5/5", "5 agent" trong file luật.

## Xử lý sau review
| # | Đã sửa thế nào | Trạng thái |
|---|---|---|
| A1 | Vẽ lại sơ đồ Mermaid theo `qa-orchestrator.md`: qa-reviewer sau [1], [2], [3], [4], sau [6] + [7] (`review-defects.md`) và review cuối (`review-final.md`) → người duyệt commit / push → CI. Đã render thử bằng mermaid 10.9.1: hiển thị đúng. Bản HTML thêm khối qa-reviewer (thanh dọc, nét chấm tới từng đầu ra) và khối review cuối. `qa-orchestrator.md` khối Pipeline thêm reviewer sau executor và sau defects / review cuối | ✅ |
| A2 | Mục 7 "Sau pipeline: CI" viết lại theo `playwright.yml`: PR = job `test` (typecheck + lint + web `@smoke`) + `api-smoke` (Restful Booker cục bộ, Docker, ảnh ghim digest), cả hai chặn; push `main` / chạy tay = toàn bộ web; `api-full` hằng tuần public, chạy tay `public` / `local`; link workflow. HTML khối cuối sửa cùng nội dung | ✅ |
| A3 | Theo ❓1 (orchestrator quyết giữ HTML): sửa "5 AI agent" → "6 agent theo bước + 1 agent soát"; khối MCP ghi 5 agent có quyền (thêm bug-reporter, qa-reviewer; test-impl, executor không có), server `playwright-test`, trỏ `docs/mcp.md`; thêm khối qa-reviewer; CI đúng như A2; thêm dòng hiển thị "Nguồn chuẩn: ai-agent-workflow.md · cập nhật 2026-11-30". Kiểm script dữ liệu HTML (22 khối, mọi `rel` trỏ đúng id) và chụp màn hình xem bố cục | ✅ |
| A4 | Thống nhất "6 agent theo bước + 1 qa-reviewer + orchestrator" ở md (mục 1), HTML (đầu trang) và nguồn luật (C4) | ✅ |
| A5 | Bảng vai thêm đoạn "Healer chưa chạy lần nào": 0 `healing-log.md`, triage cuối 5/5 feature ghi 0 script-issue, Bài 6 bỏ qua; lỗi code test từng gặp (SD-102 S1 → S4) sửa trong bước chạy, link triage. HTML khối healer ghi cùng ý | ✅ |
| B1 | Mỗi nút reviewer trong sơ đồ ghi "check:docs, qa-reviewer" + chú thích ngay trên sơ đồ; luật vận hành mục 5.2 kèm lý do (L20); cột "Kiểm trước khi giao" của bảng vai | ✅ |
| B2 | script-gen: nút sơ đồ "--list, typecheck, lint: 0 error", bảng vai cột "Kiểm trước khi giao", link Bài 11; `qa-orchestrator.md` Bước 3 thêm kiểm typecheck + lint 0 error trước khi gọi qa-reviewer | ✅ |
| B3 | Sơ đồ thêm review cuối → người duyệt commit / push; luật 5.7 "Vòng bắt buộc trước khi push" (lượt 2 chỉ khi còn mức nghiêm trọng / lớn, ngược lại orchestrator tự kiểm) | ✅ |
| B4 | Mục 5 Luật vận hành: chạy thử không ghi `qa-runs/` (L19), tái hiện độc lập, không tự đóng phát hiện (SD-102 B5), chạy tuần tự từng feature (Bài 10 chạm hạn mức), phiếu HITL qua qa-reviewer (mục 4) | ✅ |
| B5 | Sơ đồ md thêm cạnh `H3 -- "từ chối (báo nhầm)" --> HE`; HTML thêm cạnh cùng nhãn; bảng HITL ghi rõ | ✅ |
| B6 | Mục 6 Nơi lưu: liệt kê `rtm.md`, `evidence/`, `reviews/`, `.qa-state.json` (không commit); cây đầy đủ trỏ README "Project structure" (một bản gốc) | ✅ |
| B7 | Dòng đầu: "Cập nhật lần cuối: 2026-11-30", luật gốc là `qa-orchestrator.md` + `.claude/agents/*.md`, khi lệch thì luật gốc đúng | ✅ |
| B8 | Mục 1 và cột "Trình duyệt (MCP)" của bảng vai: 5 agent có công cụ trình duyệt, test-impl và executor không; link `docs/mcp.md`. Lưu ý: `docs/mcp.md` do agent khác soạn, lúc ghi bảng này **chưa có file**; link sẽ mở được khi file đó được thêm (cần kiểm lại trước commit) | ✅ (`docs/mcp.md` có từ PR #4, link mở được) |
| C1 | Bảng vai và sơ đồ: `rtm.md` + `rtm-report.html` thuộc bước [7] orchestrator (`npm run rtm`) | ✅ |
| C2 | Bỏ mục "Lộ trình các bài", thay bằng 1 link tổng quan mục 7 (mục 6 Nơi lưu) | ✅ |
| C3 | Bỏ hết icon; vai phân biệt bằng nhãn chữ và hình khối | ✅ |
| C4 | `.claude/agents/`: test-design 1/6, test-impl 2/6, script-gen 3/6, executor 4/6, healer 5/6, bug-reporter 6/6 (description và câu mở đầu); `qa-orchestrator.md` dòng 3: "6 agent theo bước (…)" | ✅ |
| D1 | md: 51 → **0** emoji (đếm lại bằng `\p{Extended_Pictographic}`); HTML vẫn 0. Sơ đồ Mermaid dùng hình khối (chữ nhật = agent, bo tròn = qa-reviewer, thoi = người duyệt / rẽ nhánh, bình hành = file) + `classDef` màu có `color` để đọc được ở nền tối | ✅ |
| D2 | Tái cấu trúc theo đề xuất: 1 Tóm tắt · 2 Sơ đồ luồng · 3 Bảng vai (Bước · Agent · Vào · Ra · Kiểm trước khi giao · Trình duyệt) · 4 HITL · 5 Luật vận hành · 6 Nơi lưu · 7 CI · 8 So với agent Playwright. Bỏ cây thư mục và lộ trình | ✅ |
| D3 | Mục 8 thêm link https://playwright.dev/docs/test-agents, trích nguyên văn câu về healer ("a passing test, or a skipped test …"), thêm dòng đối chiếu `tools:` khi nâng Playwright | ✅ |
| E1 | Chọn (a) giữ HTML (theo ❓1): dòng "Nguồn chuẩn … cập nhật 2026-11-30" trong HTML, md ghi "sửa cùng commit"; `qa-orchestrator.md` thêm luật "đổi file này hoặc file agent thì cập nhật md + HTML cùng commit" | ✅ |
| E2 | Luật đồng bộ đã ghi vào `qa-orchestrator.md` (nơi agent đọc). Dòng tương ứng trong `CLAUDE.md` mục Quy ước tài liệu orchestrator đã thêm 2026-11-30 (dòng ngay sau "Tài liệu tiếng Việt…") | ✅ |
| ❓1 | Orchestrator quyết: **giữ** `ai-agent-workflow.html` làm bản trực quan, sửa sai cho khớp md, ghi nguồn chuẩn + ngày (xem A3, E1) | ✅ Đã quyết |
| Thêm | Nhắc lint ở nơi agent làm việc (hướng dẫn Bài 11 mục A.4): healer bước 5 (typecheck + lint trước `test_run`) + ranh giới "không `eslint-disable` / `force` để sửa cho qua"; bug-reporter tự kiểm (script repro: typecheck + lint); executor quy tắc (lỗi lint / typecheck là script-issue, trả script-gen / healer); qa-reviewer checklist code test (0 error, mỗi `eslint-disable-next-line` có `-- <lý do>` đứng vững); orchestrator Bước 3. `CLAUDE.md`, `script-gen.md` đã có, không lặp | ✅ |
