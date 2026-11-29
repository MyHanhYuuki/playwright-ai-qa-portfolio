# Playwright AI QA Portfolio 🎭🤖

[![Playwright Tests](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

End-to-end & API test automation with **Playwright + TypeScript**, driven by an **AI agent QA pipeline**
built on Claude Code subagents + **Playwright MCP** (agents work on a real browser).

📋 **Start here:** [Project overview & test plan (Vietnamese)](docs/tong-quan-du-an.md): goals, tools, systems under test, scope, roadmap, deliverables.

## AI agent QA pipeline
```
requirement → [1] test-design → ⏸ HITL#1 → [2] test-impl → ⏸ HITL#2
            → [3] script-gen → [4] executor ─┬─ script-issue → [5] healer → re-run (max 2 rounds)
                                             ├─ real-bug → ⏸ HITL#3 → [6] bug-reporter → defects.md
                                             └─ pass → rtm-report.html (traceability matrix)
```
| Agent | Role | Playwright MCP |
|---|---|---|
| `test-design` | Review requirement, explore the site, build test viewpoints | browser exploration |
| `test-impl` | Design test cases (EP, BVA, decision table, state transition) + test data | – |
| `script-gen` | Generate Page Object Model tests, locators verified on the live site | browser + generator log |
| `executor` | Run tests, triage failures: flaky / script-issue / real-bug | – |
| `healer` | Fix script issues only (never hides real bugs), max 2 rounds | test debug + locator tools |
| `bug-reporter` | After bug approval: independent reproduction (separate repro script), variants, bug reports per ISTQB / ISO/IEC/IEEE 29119-3 | real-browser reproduction |
| `qa-reviewer` | QC-lead review (ISTQB) after every step, before each human checkpoint | verification on the live site |

Run the whole pipeline in Claude Code: `/qa-orchestrator <feature>`
📊 Diagrams: [workflow (Markdown)](docs/ai-agent-workflow.md) · [interactive (HTML)](docs/ai-agent-workflow.html)

> Evolved from v1 [learn-ai-automation-test](https://github.com/MyHanhYuuki/learn-ai-automation-test):
> same QA process, agents upgraded with Playwright MCP for real-browser locator checks and debugging.

## Systems under test
| App | Type | Scope |
|---|---|---|
| [SauceDemo](https://www.saucedemo.com) | E-commerce UI | Login, inventory, cart, checkout |
| [Restful Booker](https://restful-booker.herokuapp.com) | REST API | Auth, CRUD bookings |
| [The Internet](https://the-internet.herokuapp.com) | UI edge cases | iframes, alerts, uploads, dynamic content |

## Run locally
```bash
npm ci
npx playwright install chromium
npm test                     # run all web tests (API project excluded; use test:api)
npm run test:smoke           # smoke check only (site is up)
npm run test:ui              # interactive UI mode (web project only)
npm run test:api             # Restful Booker API tests (public shared server: run only when needed; skips the costly @full group)
npm run test:run -- saucedemo-login-screen       # run one feature, save results to qa-runs/<feature>/run-results/
                                                 # (API features also skip the costly @full group; add --include-full to run it)
npm run test:evidence -- saucedemo-login-screen  # screenshots (red boxes + notes) + video per test case
npm run rtm -- saucedemo-login-screen            # build the traceability matrix (rtm.md + rtm-report.html)
npm run test:stability -- saucedemo-products-cart-screen  # run a feature N times (default 2), save a stability summary
npm run repro -- saucedemo-products-cart-screen         # independent bug reproduction (tests/repro/) → evidence/bugs/*/manual/
npm run repro -- restful-booker-booking-api             # same for API features: raw requests, own data, owner check before every write (see lesson 10)
npm run check:docs           # mechanical doc checks (CRLF, links, CSV columns, TC / BUG ids, bug status, privacy); 0 ERROR before any review
npm run typecheck            # TypeScript type check (Playwright does not type-check)
npm run report               # open HTML report
```
Optional environment variables (all have working defaults):

| Variable | Used by | Default |
|---|---|---|
| `BASE_URL`, `SAUCE_PASSWORD` | SauceDemo web tests | see [.env.example](.env.example) |
| `RB_BASE_URL` | Restful Booker API tests | `https://restful-booker.herokuapp.com` |
| `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` | Restful Booker API tests | the public demo account from the API docs (empty / unset = default; in CI set them as GitHub Secrets) |

Never commit real password values: put them in your local shell / `.env` or in GitHub Secrets.

## Project structure
```
.claude/agents/      6 QA agents + qa-reviewer   .claude/commands/   /qa-orchestrator
qa-runs/<feature>/   requirement, viewpoints, test cases, triage, defects, RTM
tests/               pages/ (POM) · specs/ · api/ (Restful Booker client) · data/ · fixtures/ · utils/ (evidence) · repro/ (bug reproduction)
scripts/             run-tests · run-evidence · run-stability · build-rtm · check-docs (Node, no shell)
knowledge-base/                  Q&A archive reused across features
docs/                workflow diagrams, learning notes
```

## AI usage log
How AI was used and **controlled**: what it did, where it was wrong, how it was verified: [docs/ai-log.md](docs/ai-log.md)

## Learning notes (Vietnamese)
📖 Glossary: [docs/thuat-ngu.md](docs/thuat-ngu.md)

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

## Progress
- [x] Project setup (Playwright 1.65, Chromium, Playwright MCP)
- [x] AI agent QA pipeline (6 agents incl. bug-reporter + reviewer + orchestrator + 3 HITL)
- [x] SauceDemo Login: full pipeline run ([bug reports](qa-runs/saucedemo-login-screen/defects.md) · [RTM](qa-runs/saucedemo-login-screen/rtm.md))
- [x] SauceDemo Products + Product detail + Cart: 46 TC, 17 bugs ([bug reports](qa-runs/saucedemo-products-cart-screen/defects.md) · [RTM](qa-runs/saucedemo-products-cart-screen/rtm.md))
- [x] SauceDemo Checkout (Your Information → Overview → Complete, PDF receipt): 53 TC, 21 bugs ([bug reports](qa-runs/saucedemo-checkout-screen/defects.md) · [RTM](qa-runs/saucedemo-checkout-screen/rtm.md) · [lesson 9](docs/learning/09-luong-thanh-toan.md))
- [x] Bug reports for the special accounts (problem_user, error_user, visual_user…)
- [x] API tests (Restful Booker, shared public server): 99 TC, 24 bugs BUG-37 → BUG-60 (auth 30 TC / 4 bugs, booking 69 TC / 20 bugs) ([auth bug reports](qa-runs/restful-booker-auth-api/defects.md) · [booking bug reports](qa-runs/restful-booker-booking-api/defects.md) · RTM [auth](qa-runs/restful-booker-auth-api/rtm.md) · [booking](qa-runs/restful-booker-booking-api/rtm.md) · [lesson 10](docs/learning/10-test-api.md))
- [ ] CI + published report
