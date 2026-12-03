# Playwright AI QA Portfolio 🎭🤖

[![Playwright Tests](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

Web and API test automation (**Playwright + TypeScript**) built with **Claude Code AI agents under a human QA lead**.
The work follows a standard QA process: requirement review → test design → scripting → execution and triage → bug reports →
traceability. A human approves every gate (HITL) and a separate **qa-reviewer** agent audits every step.

**5 features · 231 test cases · 57 distinct bugs found (3 Critical, 16 High) · 34/34 acceptance criteria traced to tests.**

📄 **[Test summary report](docs/test-summary-report.md)** (one page) · 📋 [Project overview (Vietnamese)](docs/tong-quan-du-an.md) · [Test plan & kickoff (Vietnamese)](docs/ke-hoach-kiem-thu.md) · 🧠 [AI usage log](docs/ai-log.md)

## My role
- **Scope and acceptance criteria**: I set the scope and wrote the acceptance criteria of each feature.
- **Every HITL decision**: I approved or adjusted what the agents proposed and owned the final call: answers to requirement questions, test cases, bugs and severities, request budgets for the shared API.
- **How the decisions went**: most answers accepted the agent's proposal.
  - Q&A: **61 of 64** answered questions took the agent's proposal ("theo đề xuất", as proposed; an answer settled by a reviewer correction counts as a proposal); the other 3 (checkout Q10, Q11, Q13) were settled differently, e.g. Q13: the Overview must keep the cart order, where the agent had proposed no order rule ([checkout Q&A](qa-runs/saucedemo-checkout-screen/q-and-a.md)).
  - Against a reviewer proposal: double-click on Continue / Finish logged as [BUG-36](qa-runs/saucedemo-checkout-screen/known-issues.md) (Low, P3) where the qa-reviewer had proposed "not a bug".
  - After a QC-lead review (2026-12-03): [BUG-29](qa-runs/saucedemo-checkout-screen/defects.md#bug-29) raised to Critical (same level as BUG-14, wrong price), and priority re-rated against written [P1 / P2 / P3 criteria](docs/ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority), separate from severity: 10 of 64 reports changed ([AI log #24](docs/ai-log.md)).
  - Severity "on a real system" (2026-12-04, QA decision delegated by me): [BUG-02](qa-runs/saucedemo-login-screen/defects.md#bug-02-login-tự-tạo-cookie-là-vào-được-trang-bên-trong-không-cần-đăng-nhập) (cookie login bypass) raised to Critical in all 3 reports; [BUG-40](qa-runs/restful-booker-auth-api/defects.md#bug-40) (plain HTTP, no HSTS) kept at Medium, since HTTPS works and abuse needs a network attacker plus a client using `http://`.
  - Choices between options: CI time option B (keep 1 worker, raise the job timeout to 30 min), branch protection on `main`.
- **Review**: I reviewed AI output and pushed back. The agents drafted analysis, test cases, code and reports; their mistakes, caught by the qa-reviewer agent or by me, are logged in the [AI log](docs/ai-log.md) (24 entries).

## Highlights
| What | Why it matters | Proof |
|---|---|---|
| **Human-gated AI pipeline** | 6 agents + orchestrator, 3 human gates, an independent reviewer agent after every step (31 review files) | [pipeline](docs/ai-agent-workflow.md) · [qa-reviewer](.claude/agents/qa-reviewer.md) · [a final review](qa-runs/saucedemo-login-screen/reviews/review-final.md) |
| **Two-way traceability** | Acceptance criterion → test condition → test case → run result → bug, generated from the files, not typed by hand | [an RTM](qa-runs/restful-booker-booking-api/rtm.md) · [build-rtm.mjs](scripts/build-rtm.mjs) |
| **Oracles that can fail** | Expected results come from the requirement or approved Q&A, never from current behaviour. Known-bug tests hard-check the still-correct part before `test.fail()` (older web tests [audited](docs/audit-test-fail-l18.md): 41 uses, 22 high-risk at audit time, 18 left after the top-3 fix, rest in backlog) | [lesson 10](docs/learning/10-test-api.md) · [auth spec](tests/specs/restful-booker-auth-api.spec.ts) · [ai-log #10, #14](docs/ai-log.md) |
| **Bugs reproduced independently** | A separate script, not the test code, reproduces each bug (2/2 runs for products, checkout, booking API) | [tests/repro/](tests/repro/) · [repro evidence](qa-runs/saucedemo-checkout-screen/evidence/README.md) |
| **Safe on a shared public API** | Own data only, owner check before every write, teardown with 0 leftovers, request and bad-login budgets. PR smoke runs on a local Docker copy | [lesson 10](docs/learning/10-test-api.md) · [tests/api/](tests/api/) |
| **Evidence + machine checks** | Screenshots with a red box and a "what to look at" note; API request / response logs with secrets masked; `check:docs` runs 11 doc checks before review and in CI | [web evidence](qa-runs/saucedemo-checkout-screen/evidence/README.md) · [API evidence](qa-runs/restful-booker-booking-api/evidence/README.md) · [check-docs.mjs](scripts/check-docs.mjs) |
| **AI mistakes logged openly** | What the AI got wrong, who caught it, which rule was added | [docs/ai-log.md](docs/ai-log.md) |

## Results at a glance
Latest official run per feature. **Passed** = meets the expected result. **Known bug** = test marked `test.fail()` that failed on the
bug's own assertion (CI stays green; the test turns red when the bug is fixed). **AC met** = every linked test case passed (low on
purpose: the demo apps ship with bugs). **Test conditions** (we call them viewpoints) = what to test, derived from each AC; every
in-scope one has a test case. Unexpected failures: **0** in the latest official run of each feature.

| Feature | System | TC | Passed | Known bug | Bug reports (High+ / Med / Low) | AC covered | AC met | Test conditions |
|---|---|---|---|---|---|---|---|---|
| [Login](qa-runs/saucedemo-login-screen/rtm.md) | SauceDemo | 33 | 31 | 2 | [2](qa-runs/saucedemo-login-screen/defects.md) (1 / 0 / 1) | 7/7 | 5/7 | 20 |
| [Products + detail + cart](qa-runs/saucedemo-products-cart-screen/rtm.md) | SauceDemo | 46 | 29 | 17 | [17](qa-runs/saucedemo-products-cart-screen/defects.md) (8 / 5 / 4) | 7/7 | 0/7 | 36 |
| [Checkout](qa-runs/saucedemo-checkout-screen/rtm.md) | SauceDemo | 53 | 31 | 22 | [21](qa-runs/saucedemo-checkout-screen/defects.md) (8 / 7 / 6) | 7/7 | 0/7 | 47 |
| [Auth API](qa-runs/restful-booker-auth-api/rtm.md) | Restful Booker | 30 | 17 | 13 | [4](qa-runs/restful-booker-auth-api/defects.md) (0 / 2 / 2) | 5/5 | 1/5 | 31 |
| [Booking API](qa-runs/restful-booker-booking-api/rtm.md) | Restful Booker | 69 | 34 | 35 | [20](qa-runs/restful-booker-booking-api/defects.md) (6 / 7 / 7) | 8/8 | 1/8 | 56 |
| **Total** | | **231** | **142** | **89** | **64** (23 / 21 / 20) | **34/34** | **7/34** | **190** |

- High+ = High plus 5 Critical reports (BUG-14, BUG-29, and BUG-02 in login, products + cart, checkout). 64 reports = 57 distinct bugs + 7 variants of earlier bugs re-reported in a later feature
  (3 more observations, BUG-03, BUG-04, BUG-17, stay in `known-issues.md` only).
- Stability: SauceDemo suites re-run twice (66/66, 92/92, 106/106), no flaky test ([overview §12](docs/tong-quan-du-an.md)).
  API suites run with `retries: 0` on purpose, so a flaky result would show as a failure (none in the official runs).
- Sources: each feature's `rtm.md`, `defects.md` summary table, `test-cases.csv` (re-counted), `run-results/*.json`.

**Notable bugs found**
- [BUG-29](qa-runs/saucedemo-checkout-screen/defects.md#bug-29) (Critical): `problem_user` checkout doubles the item total; tax and total follow the wrong amount.
- [BUG-02](qa-runs/saucedemo-checkout-screen/defects.md#bug-02) (Critical, security): a hand-made session cookie skips login and can place an order.
- [BUG-51](qa-runs/restful-booker-booking-api/defects.md#bug-51) (High): `bookingid` in a `PUT` / `PATCH` body moves the booking; the original is lost.

## Tools & tech
| Area | Used |
|---|---|
| Test framework | Playwright Test 1.65, TypeScript 5.9 (`npm run typecheck`: Playwright does not type-check) |
| Static checks | ESLint with `eslint-plugin-playwright` + `typescript-eslint` ([eslint.config.mjs](eslint.config.mjs)): missing `await`, hard waits, `force`, `networkidle`, skipped / focused tests |
| Web (SauceDemo) | Page Object Model (8 page objects), custom fixtures, locators `getByRole` → `getByLabel` → `getByTestId`, web-first assertions, no fixed waits |
| API (Restful Booker) | Separate Playwright project `api` (no browser, `APIRequestContext`, 1 worker, `retries: 0`) + `api-teardown` project; own client in `tests/api/` |
| CI (GitHub Actions) | `test`: type check + ESLint, then web `@smoke` (16 tests) on PRs and the full web suite (133 tests) on push to `main` / manual run · `api-smoke`: PRs, a **required** check (branch protection on `main`: `test` + `api-smoke` must pass before merging), against a local Restful Booker container (image pinned by digest): 0 requests to the shared server · `api-full`: weekly on the public server; manual run targets `public` or `local`. PR time: [65 s on PR #4](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169) (target under 3 min; before: 16 min 9 s) |
| Docker | Local Restful Booker container for the PR API smoke job: image pinned by digest, readiness wait on `/ping`, no secrets passed |
| AI | Claude Code subagents (`.claude/agents/`), `/qa-orchestrator` command, Playwright's test MCP server `playwright-test` (agents check locators on the live site): [MCP in this project](docs/mcp.md) |
| Tooling | Node scripts, no shell (`run-tests`, `run-evidence`, `run-stability`, `build-rtm`, `check-docs`, own CSV parser): Windows-safe, see [ai-log #7](docs/ai-log.md) |
| Git / GitHub | Feature branch → PR → merge commit via `gh pr merge --merge` once the required checks pass (branch protection on `main`, admins included), Conventional Commits, noreply identity, privacy scan before every commit |
| QA artefacts | Markdown + Mermaid + CSV (opens in Excel) + self-contained HTML RTM |

Full inventory, with how each tool was applied and the evidence (Vietnamese): [overview §4](docs/tong-quan-du-an.md#4-công-nghệ-công-cụ-và-kết-quả-áp-dụng).

## QA process
```mermaid
flowchart TD
    REQ["Requirement"] --> TD["1 test-design: requirement review, explore live site"]
    TD --> QA["Q and A, known issues, test viewpoints"]
    QA --> R1["qa-reviewer"] --> H1{"HITL 1: human answers questions"}
    H1 --> TI["2 test-impl: test cases (EP, BVA, decision table, state transition)"]
    TI --> R2["qa-reviewer"] --> H2{"HITL 2: human approves test cases"}
    H2 --> SG["3 script-gen: POM tests, locators verified in a real browser"]
    SG --> R3["qa-reviewer"] --> EX["4 executor: run + triage"]
    EX -->|script issue| HL["5 healer: fix the test only, max 2 rounds"] --> EX
    EX -->|real bug| R4["qa-reviewer"] --> H3{"HITL 3: human approves bugs + severity"}
    H3 --> BR["6 bug-reporter: ISTQB report + independent repro script"]
    BR --> RTM["7 RTM: npm run rtm"] --> RF["qa-reviewer: defects + final review"]
```
Agents only talk through files in `qa-runs/<feature>/`; only the orchestrator calls agents. The healer may never touch a real bug or an
expected result. Details: [workflow (Markdown)](docs/ai-agent-workflow.md) · [interactive (HTML)](docs/ai-agent-workflow.html) · [orchestrator](.claude/commands/qa-orchestrator.md)

> Evolved from v1 [learn-ai-automation-test](https://github.com/MyHanhYuuki/learn-ai-automation-test):
> same QA process, agents upgraded with Playwright's test MCP server for real-browser locator checks and debugging.

## Architecture
```mermaid
flowchart LR
    subgraph tests["tests/"]
        SPEC["specs/*.spec.ts"] --> POM["pages/ (POM)"]
        SPEC --> API["api/ (Restful Booker client, ledger, teardown)"]
        SPEC --> FIX["fixtures/ (index.ts web, api.ts API)"]
        SPEC --> DATA["data/ (users, messages, bugs)"]
        FIX --> EVU["utils/evidence.ts, api/api-evidence.ts"]
        REPRO["repro/*.repro.ts (independent)"]
    end
    subgraph scripts["scripts/ (Node)"]
        RUN["run-tests / run-evidence / run-stability"]
        RTMB["build-rtm"]
        CHK["check-docs"]
    end
    RUN --> SPEC
    RUN --> OUT["qa-runs/feature: run-results, evidence"]
    REPRO --> OUT
    OUT --> RTMB --> RTMO["rtm.md + rtm-report.html"]
    CHK -.checks.-> OUT
    CHK -.checks.-> SPEC
    CI["GitHub Actions: test / api-smoke / api-full"] --> SPEC
    CI --> RBL["Restful Booker in Docker (PR smoke, optional api-full)"]
```

## Project structure
```
.claude/agents/          6 QA agents + qa-reviewer        .claude/commands/qa-orchestrator.md
.github/workflows/       playwright.yml (jobs test, api-full, api-smoke)
qa-runs/<feature>/       requirement, spec-review, viewpoint.csv, q-and-a, known-issues, test-cases.csv,
                         triage, defects, rtm.md + rtm-report.html, evidence/, run-results/, reviews/
tests/                   pages/ (POM) · specs/ · api/ · fixtures/ · data/ · utils/ (evidence, layout, pdf)
                         repro/ (independent bug reproduction) · seed.spec.ts (smoke + MCP seed)
scripts/                 run-tests · run-evidence · run-stability · build-rtm · check-docs · lib/csv
knowledge-base/          Q&A archive reused across features
docs/                    overview, workflow diagrams, AI log, glossary, test summary report, learning/
reviews/                 repo-level reviews (README, summary report)
playwright.config.ts     projects chromium / api / api-teardown    playwright.repro.config.ts  repro runs
eslint.config.mjs        ESLint rules for test code
```

## Run locally
```bash
npm ci
npx playwright install chromium
npm test                     # run all web tests (API project excluded; use test:api)
npm run test:smoke           # smoke check only (site is up)
npm run test:ui              # interactive UI mode (web project only)
npm run test:api             # Restful Booker API tests (public shared server: run only when needed; skips the costly @full group)
npm run test:api:smoke       # API smoke tests only
npm run test:run -- saucedemo-login-screen --official       # official run of one feature, save results to qa-runs/<feature>/run-results/ (without --official the script refuses: trial runs use npx playwright test -g …)
                                                 # (API features also skip the costly @full group; add --include-full to run it)
npm run test:evidence -- saucedemo-login-screen --official  # screenshots (red boxes + notes) + video per test case
npm run rtm -- saucedemo-login-screen            # build the traceability matrix (rtm.md + rtm-report.html)
npm run test:stability -- saucedemo-products-cart-screen --official  # run a feature N times (default 2), save a stability summary
npm run repro -- saucedemo-products-cart-screen         # independent bug reproduction (tests/repro/) → evidence/bugs/*/manual/
npm run repro -- restful-booker-booking-api             # same for API features: raw requests, own data, owner check before every write (see lesson 10)
npm run check:docs           # 11 mechanical doc checks (CRLF, links, CSV columns, TC / BUG ids, AC trace, bug status, privacy, cut table rows, forbidden word, body layout as warnings) on every feature + README / docs/; also a CI step; 0 ERROR before any review
npm run typecheck            # TypeScript type check (Playwright does not type-check)
npm run lint                 # ESLint on the test code
npm run report               # open HTML report
```
**API tests without touching the shared server**: run Restful Booker locally in Docker, then point the tests at it
(locally the plain `latest` tag; CI pins the image by digest):
```bash
docker run -d -p 3001:3001 mwinteringham/restfulbooker
RB_BASE_URL=http://localhost:3001 npm run test:api
```
Note: the daily bad-login budget (30 per UTC day, tests/data) is counted per machine regardless of the target server, so local runs use the same budget.
Optional environment variables (all have working defaults):

| Variable | Used by | Default |
|---|---|---|
| `BASE_URL`, `SAUCE_PASSWORD` | SauceDemo web tests | see [.env.example](.env.example) |
| `RB_BASE_URL` | Restful Booker API tests | `https://restful-booker.herokuapp.com` (CI PR smoke: `http://localhost:3001`) |
| `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` | Restful Booker API tests | the public demo account from the API docs (empty / unset = default; in CI set them as GitHub Secrets) |

Never commit real password values: put them in your local shell / `.env` or in GitHub Secrets.

## Systems under test
| App | Type | Scope | Status |
|---|---|---|---|
| [SauceDemo](https://www.saucedemo.com) | E-commerce UI | Login, products, product detail, cart, checkout (6 demo accounts incl. problem / error / visual users) | ✅ Done |
| [Restful Booker](https://restful-booker.herokuapp.com) | REST API (public, shared; local Docker copy for PR smoke) | Auth + ping, booking CRUD and filters | ✅ Done |
| [The Internet](https://the-internet.herokuapp.com) | UI edge cases | iframes, alerts, uploads, dynamic content | ⏳ Planned, not started |

## Learning notes (Vietnamese)
📖 Glossary: [docs/thuat-ngu.md](docs/thuat-ngu.md) · Test plan & kickoff: [docs/ke-hoach-kiem-thu.md](docs/ke-hoach-kiem-thu.md) · Automation guide (setup, POM, run flow, CI): [docs/huong-dan-automation.md](docs/huong-dan-automation.md) · MCP: [docs/mcp.md](docs/mcp.md)

Step-by-step notes written while building this project with an AI agent:
0. [Lời dặn trước khi bắt đầu](docs/learning/00-loi-dan-truoc-khi-bat-dau.md)
1. [Cấu trúc dự án Playwright](docs/learning/01-cau-truc-du-an.md)
2. [Phân tích yêu cầu (test-design) và HITL #1](docs/learning/02-phan-tich-yeu-cau.md)
3. [Thiết kế test case (test-impl) và HITL #2](docs/learning/03-thiet-ke-test-case.md)
4. [Viết code test (script-gen) theo Page Object Model](docs/learning/04-viet-code-test.md)
5. [Chạy test và phân loại kết quả (executor)](docs/learning/05-chay-test-va-phan-loai.md)
7. [Viết bug report và RTM](docs/learning/07-bug-report-va-rtm.md) (Bài 6 healer: bỏ qua lần này vì không có test hỏng)
8. [Test một tính năng nhiều màn hình (danh sách, chi tiết, giỏ hàng)](docs/learning/08-tinh-nang-nhieu-man-hinh.md)
9. [Test luồng thanh toán (form, tiền, trạng thái đơn, file biên nhận)](docs/learning/09-luong-thanh-toan.md)
10. [Test API Restful Booker (máy chủ công khai dùng chung, bug đã biết, tái hiện độc lập)](docs/learning/10-test-api.md)
11. [ESLint, CI nhanh cho PR và hoàn thiện dự án](docs/learning/11-eslint-ci-va-hoan-thien.md)

## Progress / roadmap
- [x] Lessons 1–10: project setup, AI agent pipeline, 3 SauceDemo features, 2 Restful Booker API features (lesson 6 healer: no broken test to heal)
- [x] Lesson 11: this README + [test summary report](docs/test-summary-report.md)
- [x] Lesson 11: local Restful Booker (Docker) in CI, fast PR smoke job + ESLint (PR #4: whole CI run 65 s, web smoke 16/16, API smoke on the local container 11/11)
- [x] Lesson 11: [audit of older `test.fail()` uses](docs/audit-test-fail-l18.md) against the hard-gate pattern (41 uses: 9 safe, 10 at risk, 22 high risk at audit time; currently 0 masked errors, top 3 fixed on 2026-11-30 with a shared gate helper and mutation-checked, so 18 high risk left; 7 of the top 10 in [backlog](docs/audit-test-fail-l18.md#backlog-sau-đồ-án))
- [x] Lesson 11: [lesson notes](docs/learning/11-eslint-ci-va-hoan-thien.md), [test plan & kickoff](docs/ke-hoach-kiem-thu.md), [MCP doc](docs/mcp.md), tools inventory ([overview §4](docs/tong-quan-du-an.md))
- [ ] Optional: publish the HTML report on GitHub Pages (not done)
- [ ] The Internet (herokuapp): planned
