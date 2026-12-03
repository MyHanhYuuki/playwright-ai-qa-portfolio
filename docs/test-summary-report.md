# Test Summary Report

Summary of the test results of 5 features (SauceDemo web, Restful Booker API) from lessons 1–10, plus the CI state of lesson 11.

- **Prepared by**: MyHanhYuuki (QC) · 2026-12-01
- **Scope**: SauceDemo (3 features), Restful Booker (2 features)
- **Results**: 231 TC · Passed 142 · known-bug fail 89 · 0 unexpected / 0 flaky
- **Defects**: 64 reports, all Open (5 Critical · 18 High · 21 Medium · 20 Low; 23 P1 · 23 P2 · 18 P3)
- **Source**: each feature's `rtm.md`, `defects.md`, `test-cases.csv`, official `run-results/*.json`

## 1. Scope
| Feature (id) | System | In scope | Official run |
|---|---|---|---|
| Login (SD-101) | [SauceDemo](https://www.saucedemo.com) | Login form, validation messages, 6 demo accounts, access control | [run-20261125-192636](../qa-runs/saucedemo-login-screen/run-results/run-20261125-192636.json) |
| Products + detail + cart (SD-102) | SauceDemo | List, sort, images, product detail, add / remove, cart, menu, per-account behaviour | [run-20261126-163230](../qa-runs/saucedemo-products-cart-screen/run-results/run-20261126-163230.json) |
| Checkout (SD-103) | SauceDemo | Your Information form, Overview totals (120 carts), Complete, PDF receipt, flow / state | [run-20261126-143604](../qa-runs/saucedemo-checkout-screen/run-results/run-20261126-143604.json) |
| Auth API (RB-101) | [Restful Booker](https://restful-booker.herokuapp.com) | `POST /auth`, `GET /ping`: codes, headers, body formats, transport | [run-20261128-051405](../qa-runs/restful-booker-auth-api/run-results/run-20261128-051405.json) |
| Booking API (RB-102) | Restful Booker | `/booking` create, read, filter, update (`PUT` / `PATCH`), delete; stored data read back | [run-20261128-052139](../qa-runs/restful-booker-booking-api/run-results/run-20261128-052139.json) |

**Out of scope**: performance and in-depth security testing, mobile devices, Firefox / WebKit (observations only, no pass / fail).

**Planned, not done**: The Internet (herokuapp).

## 2. Environment
- Web: Chromium (Playwright 1.65.1, Desktop Chrome profile), public SauceDemo site. API: Playwright `APIRequestContext` (no browser); the official runs below used the public shared Restful Booker server.
- CI: GitHub Actions, `ubuntu-latest`, Node LTS; web job 1 worker with 2 retries; API project 1 worker, `retries: 0`.
- CI since lesson 11: PRs run type check + ESLint + web `@smoke` (16 tests) and API `@smoke` against a local Restful Booker container (image pinned by digest; required check: branch protection on `main` since 2026-11-30). Push to `main` / manual run: full web suite (133 tests). `api-full`: weekly on the public server; manual run targets `public` or `local`.

## 3. Results
| Feature | TC | Passed | Known bug (expected fail) | Unexpected fail / flaky | AC covered | AC met | Test conditions (viewpoints) in scope | Run time |
|---|---|---|---|---|---|---|---|---|
| Login | 33 | 31 | 2 | 0 / 0 | 7/7 | 5/7 | 20 | 27.3 s |
| Products + cart | 46 | 29 | 17 | 0 / 0 | 7/7 | 0/7 | 36 | 83.8 s |
| Checkout | 53 | 31 | 22 | 0 / 0 | 7/7 | 0/7 | 47 | 125.6 s |
| Auth API | 30 | 17 | 13 | 0 / 0 | 5/5 | 1/5 | 31 | 71.4 s |
| Booking API | 69 | 34 | 35 | 0 / 0 | 8/8 | 1/8 | 56 | 390.6 s |
| **Total** | **231** | **142** | **89** | **0 / 0** | **34/34** | **7/34** | **190** | |

"Known bug" = test marked `test.fail()` that failed on the bug's own assertion (errors checked one by one in each feature's `triage.md`). Checkout includes 1 semi-automated TC (PDF receipt read by eye, run by hand).

Run time = local official run: SauceDemo in parallel workers, API in 1 worker by design. On CI (1 worker) the full web suite took ~15 min.

Flaky: SauceDemo suites were re-run twice (66/66, 92/92, 106/106) with no flaky test; the API project runs with `retries: 0`, so a flaky result would show as a failure (none in the official runs).

## 4. Defects by severity and priority
| Feature | Critical | High | Medium | Low | P1 | P2 | P3 | Reports |
|---|---|---|---|---|---|---|---|---|
| [Login](../qa-runs/saucedemo-login-screen/defects.md) | 1 | 0 | 0 | 1 | 1 | 0 | 1 | 2 |
| [Products + cart](../qa-runs/saucedemo-products-cart-screen/defects.md) | 2 | 6 | 5 | 4 | 6 | 5 | 6 | 17 |
| [Checkout](../qa-runs/saucedemo-checkout-screen/defects.md) | 2 | 6 | 7 | 6 | 10 | 6 | 5 | 21 |
| [Auth API](../qa-runs/restful-booker-auth-api/defects.md) | 0 | 0 | 2 | 2 | 0 | 1 | 3 | 4 |
| [Booking API](../qa-runs/restful-booker-booking-api/defects.md) | 0 | 6 | 7 | 7 | 6 | 11 | 3 | 20 |
| **Total** | **5** | **18** | **21** | **20** | **23** | **23** | **18** | **64** |

64 reports = 57 distinct bugs (3 Critical, 16 High, 20 Medium, 18 Low; 19 P1, 22 P2, 16 P3) + 7 variants of earlier bugs found again in a later feature (2 Critical, 2 High, 1 Medium, 2 Low; 4 P1, 1 P2, 2 P3).

**Severity vs priority**: severity is the level approved at HITL #3, re-rated "as on a real system" only by owner decision: BUG-29 raised to Critical to match BUG-14 (2026-12-03); BUG-02 raised to Critical, BUG-40 kept at Medium (2026-12-04, QA decision delegated by the owner). Priority is the proposed urgency to fix, rated against written [P1 / P2 / P3 criteria](ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority), not derived from severity.
- Re-rated on 2026-12-03 after a QC-lead review: BUG-29 High → Critical; priority changed for 10 of 64 reports ([ai-log #24](ai-log.md)).
- Re-rated on 2026-12-04 with one rule (Critical = wrong money for every user on a main flow, or access to protected functions without credentials at trivial effort, no workaround); priority unchanged:
  - BUG-02 High → Critical in all 3 reports: one cookie line, any account, can place an order.
  - BUG-40 stays Medium: HTTPS works; abuse needs a network attacker and a client using `http://`.
- Priority differs from the default pair (Critical / High → P1, Medium → P2, Low → P3) in **13/64** reports, for example:
  - BUG-57 Low / P1: a negative price is stored; BUG-35 Medium / P1: a stale overview places a second paid order.
  - BUG-46 High / P2: wrong date filter, the client can filter itself; BUG-40 Medium / P3: no HTTPS redirect / HSTS, HTTPS itself works.

All are **Open**. 3 observations (BUG-03, BUG-04, BUG-17: slow demo account, stale message) are logged in `known-issues.md` only, not bug-reported (no AC or no TC for them).

**Notable defects**
- [BUG-14](../qa-runs/saucedemo-products-cart-screen/defects.md#bug-14) (Critical): `visual_user` sees wrong product prices that change on every page load.
- [BUG-29](../qa-runs/saucedemo-checkout-screen/defects.md#bug-29) (Critical): `problem_user` checkout doubles the item total; tax and total are computed from the wrong amount.
- [BUG-02](../qa-runs/saucedemo-checkout-screen/defects.md#bug-02) (Critical, security): a hand-made session cookie bypasses login and can place an order.
- [BUG-51](../qa-runs/restful-booker-booking-api/defects.md#bug-51) (High): `bookingid` in a `PUT` / `PATCH` body moves the booking: 405 returned, original lost, target id gets 2 records.
- [BUG-37](../qa-runs/restful-booker-auth-api/defects.md#bug-37) (Medium): a failed login returns `200 OK` instead of `401` / `400`.

## 5. Coverage
- **Requirements**: 34/34 acceptance criteria have at least one test case; 7/34 met (every linked TC passed). All 190 in-scope viewpoints have a TC.
- **Techniques**: equivalence partitioning, boundary values, decision tables, state transition; full combination sweep where the space is small (checkout totals: 63 cart combinations).
- **Independent reproduction**: products, checkout and booking bugs 2/2 by separate repro scripts; auth 1/1 (bad-login budget); login by hand.

## 6. Deviations and risks
| Item | Impact | Handling |
|---|---|---|
| Shared public API, data reset about every 10 minutes | Test data can vanish mid-run; risk of touching other users' data | Own run id on every booking, owner check before each write, 3-sign reset detection, ledger + teardown (0 leftovers); PR smoke uses a local container (0 requests to the shared server) |
| Request budget | Official RB-102 run: 962 requests + 15 teardown = 977 (first estimate ~864, revised after the trial run, see [ai-log #20](ai-log.md)) | Costly TCs tagged `@full`, excluded by default; `api-full` CI job weekly / manual only |
| Bad-login budget: 30 per UTC day | RB-101 official run used all 30; independent repro limited to 1/1 | Counter in OS temp file, tests refuse to send beyond 30 |
| CI time | Before lesson 11: web job 16 min 9 s on every PR (PR #1, 1 worker; old criterion "under 2 minutes") | Lesson 11: PRs run smoke only, full web suite on `main`. New criterion: PR smoke under 3 min, full web suite on `main` within 30 min. Measured on [PR #4](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169): whole run 65 s (`test` job 1 min 0 s, `api-smoke` 36 s on the local container) |
| Exit criteria ([test plan §7](ke-hoach-kiem-thu.md#7-tiêu-chí-bắt-đầu-kết-thúc-tạm-dừng)) | Test completion (process): **met**. Release readiness (product): **not met**, 3 Critical + 16 High distinct bugs open | Not release-ready (§8); details below |

**Exit criteria in detail**
- Test completion (process): **met**. 34/34 AC have a TC; PR run 65 s (PR #4); full web suite on `main` 133/133 as expected in 15.4 min ([run](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46436833169)).
- Release readiness (product): **not met**. 3 Critical + 16 High distinct bugs open (23 Critical / High reports), no risk acceptance recorded; 7/34 AC met.
- Every bug report is tracked by a known-bug test. Reproduced `PUT` / `PATCH` variants of 8 RB-102 bugs have no TC yet: [backlog](audit-test-fail-l18.md#backlog-sau-đồ-án).

## 7. Lessons learned (details in [docs/ai-log.md](ai-log.md))
- `test.fail()` hides *any* error, including the test's own bugs and regressions in the still-correct part: hard gate before `test.fail()`, read every error line (ai-log #10, lesson L18).
- An oracle must be able to fail: a check on a class that is always present passed "as expected" for the wrong reason (ai-log #14).
- Verify what was actually sent: `data: ''` became a 2-byte JSON string, not an empty body (ai-log #17).
- Silent document defects (CRLF made the RTM read 0/4 bug statuses) led to `npm run check:docs` before every review (ai-log #19).
- Measure, then trust: the first real run used 17 % more requests than estimated (1015 vs ~864), outside the ±15 % margin (ai-log #20).

## 8. Recommendation
- **System under test**: not release-ready. Fix the 23 proposed P1 reports first, including wrong prices / totals (BUG-14, BUG-29, BUG-25), orders placed from a stale overview (BUG-35), access control and cart leakage (BUG-02, BUG-07), silent booking data corruption or loss (BUG-42, BUG-43, BUG-44, BUG-45, BUG-51, BUG-57).
- **Test suite**: keep the 89 known-bug tests as regression guards (they turn red when a bug is fixed); apply the remaining 7 of the top-10 fixes from the [`test.fail()` audit](audit-test-fail-l18.md) (41 uses in the web suites, 22 high-risk at audit time, 0 errors masked in the latest runs; the 3 most important were fixed on 2026-11-30 with a shared gate helper, 18 high-risk left).

## Notes
- Project: Playwright AI QA Portfolio. ISTQB-style test summary report, one page; test results of lessons 1–10, CI state of lesson 11 (updated 2026-12-01; severity / priority re-rated 2026-12-03, BUG-02 / BUG-40 severity decided 2026-12-04).
- Numbers come from each feature's `rtm.md`, `defects.md`, `test-cases.csv` and official `run-results/*.json`; see [README](../README.md#results-at-a-glance).
