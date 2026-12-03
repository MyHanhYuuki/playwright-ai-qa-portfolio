# Bài 11: ESLint, CI nhanh cho PR và hoàn thiện dự án

Bài này hoàn thiện dự án: kiểm tĩnh code test bằng ESLint, CI nhanh cho PR, README tổng kết và rà soát `test.fail()`.

- **Bước pipeline**: sau pipeline (CI, tài liệu tổng kết)
- **Chức năng thực hành**: cả repo (5 feature SauceDemo + Restful Booker)
- **Kết quả**: [`eslint.config.mjs`](../../eslint.config.mjs) · [workflow CI](../../.github/workflows/playwright.yml) · [báo cáo tổng kết](../test-summary-report.md) · [audit `test.fail()`](../audit-test-fail-l18.md)
- **Review**: [`reviews/`](../../reviews/) (gốc repo)

## Nội dung bài
Bài này làm 6 việc: (1) thêm **ESLint** kiểm tĩnh code test, (2) **CI nhanh cho PR** (PR chạy smoke, `main` chạy đủ), (3) **Restful Booker cục bộ** bằng Docker trong CI, (4) viết lại **README** thành trang tổng kết dự án, (5) **rà soát `test.fail()`** theo bài học L18, (6) **chọn phiên bản gói** vừa "đủ cũ" vừa "đã vá lỗ hổng".

File kết quả: [`eslint.config.mjs`](../../eslint.config.mjs) · [workflow CI](../../.github/workflows/playwright.yml) · [README](../../README.md) · [báo cáo tổng kết](../test-summary-report.md) · [audit `test.fail()`](../audit-test-fail-l18.md) · [`scripts/run-tests.mjs`](../../scripts/run-tests.mjs) · [MCP trong dự án](../mcp.md).

## 🎯 Tại sao học
- Code test do AI viết rất nhanh và "trông đúng". Nhưng lỗi kiểu quên `await`, chờ cứng, `test.only` bỏ quên **không làm test đỏ ngay**: chúng làm test **xanh giả** hoặc chập chờn. Máy bắt được loại lỗi này trong vài giây, trước khi tốn một lượt review (một lượt qa-reviewer khoảng 150–350 nghìn token, [Bài 10 §6](10-test-api.md)).
- PR từng chạy **16 phút 9 giây** cho mỗi lần đẩy code (PR #1, [`tong-quan-du-an.md` §12](../tong-quan-du-an.md)). Phản hồi chậm thì người ta bắt đầu bỏ qua CI.
- Server API công khai dùng chung không nên nhận tải theo mỗi PR (đó là máy của người khác, Bài 10).
- Tài liệu tổng kết phải gọn, và mọi con số phải truy được về một file.
- Lời dặn 3 (Bài 0): hỏi sớm thì rẻ, phát hiện muộn thì đắt. Lint là bước **sớm nhất** có thể áp cho code test.

## 🏭 Ngoài thực tế
- Lint thường chạy ở **3 chỗ**: trong editor (gạch đỏ ngay khi gõ), trước commit (hook, vd husky + lint-staged), và trên CI (cổng chặn PR). Dự án này mới có **lệnh tay + CI**; hook trước commit **chưa làm**.
- Đội thật thường bật bộ luật "recommended" rồi tắt dần luật ồn. Dự án này đi ngược: **chỉ bật luật gắn với lỗi đã thật sự gặp**. Ưu điểm: luật nào cũng giải thích được, ít tiếng ồn, người đọc cảnh báo còn tin cảnh báo. Đánh đổi: có thể bỏ sót loại lỗi mình chưa gặp, nên phải xem lại bộ luật mỗi khi có bài học mới.
- Mô hình chạy test theo thời gian rất phổ biến: **PR chạy smoke** (nhanh, vài phút), **nhánh chính chạy đủ**, **lịch hằng tuần chạy phần nặng**. Đội lớn còn chia job song song (sharding); dự án này chưa cần.
- Môi trường test riêng (container dựng trong CI) là cách hay dùng để test API mà không phụ thuộc server dùng chung: lần chạy lặp lại được, không làm phiền ai.
- README là trang tổng kết của dự án: ghi rõ **người làm QA đã làm gì** (không phải AI làm gì), **cách nghĩ về rủi ro**, và **bằng chứng kiểm được**. Một con số nói quá làm mất tin cậy của cả README.

## 👨‍🏫 Làm mẫu → giải thích

### 1. ESLint: kiểm tra tĩnh cho code test

**ESLint** là công cụ **đọc mã nguồn mà không chạy nó**, so với một bộ **luật** (mỗi luật mô tả một mẫu code nguy hiểm), rồi báo vị trí vi phạm. Việc "đọc code mà không chạy" gọi là **kiểm tra tĩnh** (static analysis). Dự án dùng ESLint với 2 phần mở rộng: `typescript-eslint` (để ESLint hiểu TypeScript và biết kiểu dữ liệu) và `eslint-plugin-playwright` (luật riêng cho code Playwright).

#### 1.1. Ba lớp kiểm: lint, typecheck, chạy test

| | Lint (`npm run lint`) | Typecheck (`npm run typecheck`) | Chạy test |
|---|---|---|---|
| Làm gì | Đọc code, **không chạy**, so với luật (mẫu code nguy hiểm) | Đọc code, kiểm **kiểu dữ liệu**: biến có tồn tại không, hàm gọi đúng tham số không | Chạy thật trên trình duyệt / API |
| Bắt được | Quên `await`, `waitForTimeout`, `force: true`, `test.only`, `expect` không tự chờ | Biến chưa khai báo, sai tên hàm, sai kiểu tham số | Sai hành vi của sản phẩm và của test |
| Không bắt được | Logic sai, oracle sai, locator sai | Quên `await` (kiểu vẫn đúng), chờ cứng | Lỗi bị `test.fail()` che (L18) |
| Thời gian | Vài giây | Vài giây | Vài phút |
| Ví dụ trong dự án | Quên `await` trước `expect(locator).toBeVisible()`: luật `missing-playwright-await` báo, nếu không test **xanh giả** vì assertion chạy "trôi" | L5: biến chưa khai báo ở SD-102 TC-025, chỉ lộ lúc chạy | L18: lỗi ở phần đang đúng nằm trong test `test.fail()`, chỉ **review** mới bắt ([audit](../audit-test-fail-l18.md)) |

Điểm cần nhớ: **Playwright chạy TypeScript mà không kiểm kiểu** (comment trong workflow, bước Type check). Nên cần cả 2 lệnh tĩnh: typecheck lo phần "code có hợp lệ không", lint lo phần "code hợp lệ nhưng nguy hiểm".

#### 1.2. Vì sao cài, vì sao là bây giờ
- Code do AI sinh (agent script-gen) ngày càng nhiều: 5 spec, 231 test case. Review của người và của agent đều đắt; lỗi máy tìm được thì không nên để người tìm.
- **Lý do chính**: từ bài này PR chỉ chạy **16 test web `@smoke`** thay vì cả 133 test (mục 2). Một lỗi quên `await` ở test **không thuộc smoke** sẽ không còn bị lần chạy của PR bắt. Cần một cổng tĩnh phủ **mọi** file test trên PR: đó là lint (cùng typecheck).
- Nguyên tắc "máy kiểm trước, người soát sau" (qa-reviewer quy tắc 13) đã áp cho tài liệu bằng `npm run check:docs` ở Bài 10 (lúc đó 8 kiểm tra, nay 11: [`check-docs.mjs`](../../scripts/check-docs.mjs)). Lint là bản tương đương cho code.

#### 1.3. Dự án dùng thế nào
Nguồn: [`eslint.config.mjs`](../../eslint.config.mjs), `package.json`, `package-lock.json`, [workflow](../../.github/workflows/playwright.yml), `CLAUDE.md`, `.claude/agents/script-gen.md` bước 6.

- **Gói** (số trong `package-lock.json`): `eslint` 10.15.0, `typescript-eslint` 8.74.0, `eslint-plugin-playwright` 2.12.2. Cách chọn phiên bản: mục 6.
- **Phạm vi**: `tests/**/*.ts` và `playwright*.config.ts`. Bỏ qua `node_modules/`, `playwright-report/`, `test-results/`, `qa-runs/`, `blob-report/`. `scripts/*.mjs` có được ESLint đọc nhưng **không áp luật nào** (luật chỉ bật cho 2 nhóm file trên; giới hạn, mục 1.6).
- **Có kiểu**: `parserOptions.projectService: true` cho ESLint đọc `tsconfig.json`. Cần cho luật `no-floating-promises` (luật phải biết một hàm có trả về Promise hay không).
- **Không bật bộ "recommended"**: comment đầu file ghi rõ "nhiều luật phong cách không giúp tìm bug, chỉ thêm tiếng ồn". Chỉ bật **13 luật**, mỗi luật kèm lý do:

| # | Luật | Mức | Bắt lỗi gì | Liên hệ bài học / lời dặn |
|---|---|---|---|---|
| 1 | `playwright/missing-playwright-await` | error | Thiếu `await` trước action / `expect` của Playwright: lệnh chạy "trôi", test xanh giả hoặc lỗi nhảy sang test khác | Web-first assertion (Bài 4) |
| 2 | `@typescript-eslint/no-floating-promises` | error | Mọi Promise không được `await` / xử lý (rộng hơn luật 1, gồm cả hàm tự viết như Page Object) | Playwright Best Practices "Lint your tests" (mục 1.5) |
| 3 | `playwright/no-wait-for-timeout` | error | `waitForTimeout`: chờ cứng làm test chậm mà vẫn chập chờn | Lời dặn 5 (test chập chờn), Bài 4: chờ theo điều kiện |
| 4 | `playwright/no-networkidle` | error | Chờ `networkidle`: không đáng tin với trang có polling / analytics (Playwright khuyên bỏ) | `CLAUDE.md` quy ước viết test |
| 5 | `playwright/no-force-option` | error | `force: true` bỏ qua kiểm tra "người dùng có bấm được không": che bug thật | Test phải thao tác như người dùng thật: nút bị che hoặc bị khóa là bug cần thấy |
| 6 | `playwright/no-nth-methods` | **warn** | `nth()` / `first()` / `last()` bám thứ tự DOM, gãy khi giao diện đổi | Lời dặn 6 (locator ổn định), thứ tự ưu tiên locator (`CLAUDE.md`) |
| 7 | `playwright/no-skipped-test` | error (cho phép skip **có điều kiện**) | `test.skip` bị bỏ quên: số test giảm mà CI vẫn xanh | "Không dùng `skip` / `fixme` để che bug" |
| 8 | `playwright/no-focused-test` | error | `test.only` bị bỏ quên: CI chỉ chạy 1 test mà vẫn xanh | Như trên |
| 9 | `playwright/prefer-web-first-assertions` | error | `expect(await locator.isVisible()).toBe(true)` không tự chờ: dùng `await expect(locator).toBeVisible()` | Web-first assertion (Bài 4) |
| 10 | `playwright/no-element-handle` | error | `page.$` / `page.$$`: API cũ, không tự chờ | Như trên |
| 11 | `playwright/no-eval` | error | `page.$eval` / `$$eval`: API cũ, đi kèm element handle | Như trên |
| 12 | `playwright/no-wait-for-selector` | error | `waitForSelector`: dùng locator + `expect` | Như trên |
| 13 | `playwright/valid-expect` | error | `expect` gọi sai (thiếu matcher, sai số tham số): assertion không kiểm gì | Oracle phải fail được (Bài 10 §4) |

- **Vì sao `no-nth-methods` chỉ là warn**: script tái hiện (`tests/repro/`) và một số chỗ đo bố cục cần chọn theo thứ tự **có chủ đích** (vd "sản phẩm thứ 2 trong danh sách đã sắp xếp"). Để error thì phải tắt hàng loạt, mà tắt hàng loạt là thói quen xấu (xem ⚠️).
- **Chạy ở đâu**:
  - Lệnh tay: `npm run lint` (= `eslint .`), sau mỗi lần sửa code test, cùng `npm run typecheck` (`CLAUDE.md`, quy ước viết test).
  - Agent script-gen tự chạy sau khi viết code: yêu cầu **0 error** (`.claude/agents/script-gen.md` bước 6).
  - CI job `test`: bước **Lint** đứng sau Type check và **trước** bước chạy test, trên mọi PR và mọi push vào `main`. Lint có error thì job đỏ, không chạy test.
- **Tắt luật**: chỉ được tắt **từng dòng**, và **phải ghi lý do** sau `--`:
  ```ts
  // eslint-disable-next-line <luật> -- <lý do>
  ```
  Hai chỗ tắt thật trong dự án, cả hai là **false positive** (công cụ báo vi phạm nhưng code thật ra đúng):
  - [`restful-booker-booking-api.spec.ts`](../../tests/specs/restful-booker-booking-api.spec.ts) dòng 268, luật `playwright/valid-expect`: "wrapper Proxy: matcher được gọi ở dòng dưới". Luật đọc thấy `expect(...)` mà không thấy matcher ngay sau nên báo, trong khi matcher được gọi gián tiếp.
  - [`saucedemo-products-cart-screen.spec.ts`](../../tests/specs/saucedemo-products-cart-screen.spec.ts) dòng 473, luật `playwright/prefer-web-first-assertions`: "giá đọc lúc danh sách còn trên màn hình, đã chuyển trang nên không dùng `toHaveText` được". Giá trị đã đọc ra biến từ trang trước; trang đó không còn để chờ.

  Vì sao bắt ghi lý do: người review sau (người hoặc agent) cần biết đây là quyết định có cân nhắc, không phải "tắt cho qua". Lý do sai thì người review bác được.

#### 1.4. Kết quả
Chạy lại `npx eslint .` ngày 2026-11-30 (chỉ đọc code, không gửi request nào), 43 file:

| Kết quả | Số | Chi tiết |
|---|---|---|
| Error | **0** | Lần đầu cài: 0 lỗi thật, 2 false positive (đã tắt có lý do, mục 1.3) |
| Warning | **15** | Toàn bộ là `playwright/no-nth-methods`: 11 ở `tests/repro/` (checkout 9, products-cart 2), 3 ở `tests/specs/saucedemo-products-cart-screen.spec.ts`, 1 ở `tests/fixtures/index.ts` |

Đọc đúng con số:
- "0 lỗi thật" nghĩa là bộ test **hiện tại sạch với 13 luật này**. **Không** nghĩa là code test không có lỗi (lời dặn 4: test pass không có nghĩa là không có bug). Audit ở mục 5 tìm ra 32 test có rủi ro che lỗi mà lint không thấy được.
- Giá trị chính của lint là **chặn lỗi mới** của code AI về sau, nhất là ở test không thuộc smoke.
- Việc còn treo: 3 warning trong spec web nên xem có đổi sang locator theo vai trò / tên được không (backlog). 11 warning trong repro chấp nhận vì chọn theo thứ tự là có chủ đích.

#### 1.5. Ngoài thực tế: dự án Playwright có dùng ESLint không
- Tài liệu chính thức Playwright, trang Best Practices, mục **"Lint your tests"**: khuyên dùng TypeScript và ESLint để bắt lỗi sớm, cụ thể bật luật `@typescript-eslint/no-floating-promises` để không thiếu `await` trước lời gọi bất đồng bộ của Playwright, và chạy `tsc --noEmit` trên CI.
  - Nguồn: https://playwright.dev/docs/best-practices#lint-your-tests (đọc ngày 2026-11-30).
  - Dự án làm **đúng cả hai**: luật số 2 ở bảng trên, và `npm run typecheck` (= `tsc --noEmit`) trong CI.
- `eslint-plugin-playwright` là **plugin cộng đồng**, không phải của Microsoft. Lượt tải tuần 2026-11-22 → 2026-11-28: **7.955.907**; cùng tuần `@playwright/test`: **130.738.650**. Nguồn: https://api.npmjs.org/downloads/point/last-week/eslint-plugin-playwright và https://api.npmjs.org/downloads/point/last-week/@playwright/test (lấy ngày 2026-11-30).
  Diễn giải thận trọng: lượt tải gồm cả máy CI cài lại mỗi lần chạy, nên **không** suy ra "6 % dự án Playwright dùng plugin này". Chỉ nói được: plugin được dùng rộng rãi, vài triệu lượt tải mỗi tuần.
- `typescript-eslint`: **111.273.039** lượt tải cùng tuần (https://api.npmjs.org/downloads/point/last-week/typescript-eslint), là bộ chuẩn để lint TypeScript.

#### 1.6. Giới hạn của ESLint trong dự án
- Không bắt được oracle sai, locator chọn nhầm phần tử, lỗi bị `test.fail()` che (L15, L18): vẫn cần review.
- Không áp luật cho `scripts/*.mjs` (script chạy test, RTM, kiểm tài liệu): ESLint có đọc nhưng không bắt gì. Các script này chỉ được kiểm bằng cách chạy.
- Chưa có hook trước commit: quên chạy `npm run lint` thì phải đợi CI mới biết.
- Warning **không chặn** CI: 15 warning hiện tại không làm job đỏ. Muốn warning có tác dụng thì phải có người đọc (review).
- Job `api-full` có typecheck nhưng **không** có lint. Chấp nhận được vì job `test` đã lint cùng mã nguồn ở mọi PR và push.

### 2. CI nhanh cho PR: smoke trên PR, bộ đủ trên `main`
**Trước**:
- Mọi PR chạy cả 133 test web, 1 worker, cả job **16 phút 9 giây** (PR #1, 2026-11-26, [`tong-quan-du-an.md` §12](../tong-quan-du-an.md)).
- Tiêu chí cũ "CI dưới 2 phút" không còn thực tế.

**Sau** ([workflow](../../.github/workflows/playwright.yml)):

| Job | PR vào `main` | Push vào `main` | Chạy tay (`workflow_dispatch`) | Hằng tuần (thứ Hai 03:20 UTC) |
|---|---|---|---|---|
| `test` (web, project `chromium`) | Type check + Lint + **16 test `@smoke`** | Type check + Lint + **toàn bộ 133 test** | Như push | Không chạy |
| `api-smoke` | API `@smoke` trên Restful Booker **cục bộ** (mục 3), **check bắt buộc** (chặn gộp khi đỏ) | Không chạy | Không chạy | Không chạy |
| `api-full` | Không chạy | Không chạy | Toàn bộ API, chọn `rb_target`: `public` hoặc `local` | Toàn bộ API trên server **public** |

Số test lấy bằng `npx playwright test --project=chromium --grep @smoke --list` (16) và `--list` không lọc (133), ngày 2026-11-30: chỉ liệt kê, không chạy.

Chi tiết đáng chú ý:
- `concurrency` có `event_name` trong tên nhóm: một lần push vào `main` không hủy lần `api-full` (lịch tuần / chạy tay) đang chạy (review D1). Lần chạy cũ của **cùng nhánh, cùng loại sự kiện** thì bị hủy khi có commit mới.
- **Tiêu chí mới**:
   - PR dưới 3 phút; bộ đủ trên `main` trong giới hạn 30 phút ([`tong-quan-du-an.md` §10](../tong-quan-du-an.md)).
   - Trạng thái: **đạt** ở [PR #4](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169) (2026-11-30): cả lần chạy 65 giây; job `test` 1 phút 0 giây (lint + 16 test smoke chạy 11,1 giây), `api-smoke` 36 giây (container sẵn sàng sau 4 giây, 11/11 test).

**Rủi ro và cách bù**:
- Lỗi ở test ngoài smoke chỉ lộ **sau khi gộp** vào `main`.
- Bù bằng 3 lớp: (1) lint + typecheck phủ mọi file trên PR (mục 1), (2) bộ đủ chạy ngay khi push vào `main`, (3) PR lớn thì chạy tay `workflow_dispatch` trên nhánh trước khi gộp.

### 3. Restful Booker cục bộ bằng Docker trong CI
**Docker** là gì, nói đời thường: một "hộp" đóng gói sẵn ứng dụng cùng mọi thứ nó cần để chạy, chạy giống nhau ở mọi máy. Bản đóng gói gọi là **image** (ảnh); một lần chạy image gọi là **container**.

**Cách làm trong runner** (job `api-smoke`, và `api-full` khi `rb_target = local`):
```bash
docker run -d --name restful-booker -e PORT=3001 -p 3001:3001 "$RB_IMAGE"
for i in $(seq 1 60); do curl -sf -o /dev/null "$RB_LOCAL_URL/ping" && { echo "ready after $((i*2))s"; exit 0; }; sleep 2; done
docker logs restful-booker; exit 1
```
- Chờ `/ping` tối đa 60 lần × 2 giây. Đây là chờ **theo điều kiện** (server trả lời thì đi tiếp ngay), không chờ cứng một số giây cố định: cùng tinh thần với test web.
- Quá 2 phút mà chưa lên thì in `docker logs` rồi dừng: lỗi môi trường hiện rõ, không đổ thành "test fail".

**Ghim theo digest**:
- `RB_IMAGE: mwinteringham/restfulbooker@sha256:a87ae093…`.
- Image này chỉ có tag `latest`, mà tag có thể bị tác giả đẩy bản mới **bất cứ lúc nào**.
- **Digest** (`sha256:…`) là "dấu vân tay" của nội dung image: cùng digest thì chắc chắn cùng nội dung.
- Ghim digest nên lần chạy hôm nay và tháng sau dùng đúng một bản, kết quả so được với nhau.
- Trên máy cá nhân, README hướng dẫn `docker run … mwinteringham/restfulbooker` (bản `latest`) cho tiện; CI thì ghim.

**Vì sao làm**:
1. PR gửi **0 request** lên server dùng chung (lịch sự với chủ server, Bài 10).
2. Không có cửa sổ đặt lại dữ liệu (x0:50 → x1:30 UTC), không bị Heroku "ngủ": **dự kiến** ổn định. Lần đầu trên CI ([PR #4](https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio/actions/runs/46367364169)): container sẵn sàng sau 4 giây, 11/11 test xanh; cần thêm nhiều lần chạy mới kết luận ổn định.
3. Vì dự kiến ổn định nên bỏ `continue-on-error`: job lỗi là **đỏ thật**.
   - Trước đó job này chạy trên server public với `continue-on-error` (đỏ cũng báo xanh), vì đỏ có thể do server chứ không do code.
   - Muốn job đỏ **chặn được nút gộp** thì còn phải bật branch protection cho `main` và đặt `test`, `api-smoke` là check bắt buộc Người học quyết bật ngày 2026-11-30 sau lần CI xanh đầu tiên của PR #4: bắt buộc `test` + `api-smoke`, áp cả admin, không cho force push.
   - Hệ quả: không push thẳng lên `main` được nữa, gộp bằng `gh pr merge --merge` (nút gộp trên GitHub) thay cho `git merge --no-ff` trên máy.

**Giới hạn, nói thật**:
- Bản cục bộ có thể **khác** bản public (phiên bản, dữ liệu mẫu, bug). Bug đã biết tìm trên public cần xác nhận lại trên bản cục bộ trước khi kết luận. Tại ngày viết bài, kết quả chạy đã lưu (`run-results/` của RB-101, RB-102) đều là lần chạy trên public: việc đối chiếu 2 bản **chưa làm**.
- Vì vậy job `api-full` hằng tuần vẫn chạy trên **public** để theo dõi hệ thống thật.
- **Bí mật**: chạy `local` thì workflow **không** truyền secrets (`inputs.rb_target != 'local' && secrets.RB_ADMIN_USERNAME || ''`), test dùng tài khoản mặc định của image. Mật khẩu thật không bao giờ đi tới một server không cần nó.

### 4. README: trang tổng kết dự án
Nguồn: [`README.md`](../../README.md), [`reviews/review-readme-bai11.md`](../../reviews/review-readme-bai11.md).
- **Ngắn ở đầu, chi tiết để link**: số liệu chính, vai trò, điểm nổi bật ở đầu.
- **"My role"**: nói rõ người làm QA làm gì (trả lời câu hỏi yêu cầu, duyệt test case, chốt severity, quyết định ở 3 điểm HITL) và AI làm gì. Không nhận công của AI, cũng không giấu việc dùng AI.
- **Không nói quá**: mọi số trong bảng "Results at a glance" đếm lại được từ `rtm.md`, `defects.md`, CSV, JSON kết quả chạy. Việc chưa xong ghi "not done / planned". Chưa có lần CI xác nhận thì không ghi "met".
- README tiếng Anh, tài liệu khác tiếng Việt (`CLAUDE.md` ghi ngoại lệ này).

Quá trình review README (dòng đầu file review): **0 nghiêm trọng · 5 cần sửa · 14 góp ý · 2 câu hỏi**. Ba phát hiện tiêu biểu, đáng học:
- B1: câu mở đầu nói bộ test "produced by a pipeline of Claude Code AI agents", dễ bị hiểu là "AI làm hết". Sửa bằng mục "My role".
- B2: "0 flaky tests" là nói quá: project `api` chạy `retries: 0` nên Playwright **không bao giờ** đánh dấu flaky cho test API. Số 0 đó là "chưa đo", không phải "đo rồi, không có".
- B6: cột "AC met" thấp (vì web demo cố tình có bug) mà không giải thích thì trông như bộ test hỏng. Sửa bằng chú thích "thấp có chủ đích".

### 5. Rà soát `test.fail()` theo L18
Nguồn: [`docs/audit-test-fail-l18.md`](../audit-test-fail-l18.md).
- **Vì sao**: 3 spec web SauceDemo viết **trước** bài học L18, nên chưa có cổng cứng nào. Trong test `test.fail()`, lỗi ở phần **đang đúng hôm nay** cũng thành "fail như dự kiến", báo cáo vẫn xanh.
- **Cách làm**: đọc mã nguồn Playwright 1.65.1 trong `node_modules` để biết **chính xác** khi nào lỗi bị che (bảng §2 của audit). Ví dụ: hết giờ cả test **không** bị che nếu trước đó chưa có lỗi nào, nhưng **bị che** nếu đã có một lỗi `expect.soft`.
- **Kết quả**:
   - 41 lời gọi `test.fail()` thật.
   - Lưu ý: `grep "test.fail("` ra 51 dòng, trong đó 10 dòng là chú thích.
   - Đây là ví dụ đẹp cho thói quen **tự đếm lại**, đừng tin con số grep đầu tiên.
   - Phân loại lúc soát: **A an toàn 9 · B rủi ro che lỗi 10 · C rủi ro cao 22**; sau khi sửa top 3 còn **18** C.
   - Lần chạy dùng cho RTM hiện tại: 0 lỗi đang bị che.
   - Top 10 việc sửa: 3 việc quan trọng nhất đã làm ngày 2026-11-30 (`gateThenFail`, PR #7), 7 việc còn lại ở [backlog sau đồ án](../audit-test-fail-l18.md#backlog-sau-đồ-án).

- **Việc rẻ đã làm ngay**: thêm bộ dò `MASKED_CORRECT` vào [`scripts/run-tests.mjs`](../../scripts/run-tests.mjs). Sau mỗi lần `npm run test:run`, với mỗi test bug đã biết, script đọc lỗi; nếu **dòng đầu** của một lỗi (dòng đầu = tên assertion) chứa `dự kiến đúng`, `dương tính` hoặc `Điều kiện trước` thì cảnh báo "phần ĐANG ĐÚNG bị lỗi … xem như regression mới".
  - Vì sao chỉ đọc **dòng đầu**: phần dưới của lỗi trích các dòng code xung quanh, nên đọc cả đoạn thì bắt nhầm (đã xảy ra với SD-103 TC-052).
  - Kiểm lại trên **15 file kết quả đã lưu** (`run-*.json`, 210 lượt test bug đã biết), ngày 2026-11-30: **0** cảnh báo khi đọc dòng đầu; nếu đọc cả đoạn thì ra 2 cảnh báo, cả 2 là khớp nhầm ở SD-103 TC-052 (2 lần chạy `run-20261126-135457`, `run-20261126-143604`). Số 0 khớp với audit: hôm nay chưa có lỗi nào đang bị che.
  - Giới hạn: bộ dò chỉ nhận 3 cụm từ trên, hẹp hơn danh sách audit §6 đề xuất (`Blocked`, `mốc`, `đã quét đủ`, hết giờ của `expect` …). Assertion đặt tên khác thì không được dò. Đây là lưới an toàn tạm, không thay việc sửa test theo mẫu 5 bước.
- **Bài học**: rà soát là **đọc + phân loại rủi ro**, không sửa ngay. Sửa test phải đi lại pipeline (test-impl / script-gen / review) để có người soát.

### 6. Chọn phiên bản gói: "đủ cũ" và "đã vá lỗ hổng"
**Chuỗi cung ứng phần mềm** (supply chain) là mọi gói mình cài **và** mọi gói chúng kéo theo (dự án có 103 gói phụ thuộc theo `npm audit`, ngày 2026-11-30). Có hai rủi ro **ngược chiều**:
- Gói **quá mới**: bản vừa phát hành có thể là bản bị chiếm quyền tài khoản tác giả, hoặc có lỗi mà cộng đồng chưa kịp phát hiện.
- Gói **có lỗ hổng đã biết**: `npm audit` báo.

**Quy tắc dự án**: chọn bản đã phát hành **ít nhất 2 tuần**. Ngày phát hành lấy bằng `npm view <gói> time` (2026-11-30):

| Gói | Bản chọn | Phát hành | Tuổi lúc viết bài | Ghi chú |
|---|---|---|---|---|
| `eslint` | 10.15.0 | 2026-11-13 | 17 ngày | Đúng quy tắc |
| `eslint-plugin-playwright` | 2.12.2 | 2026-11-02 | 28 ngày | Đúng quy tắc |
| `typescript-eslint` | 8.74.0 | 2026-11-23 | 7 ngày | **Ngoại lệ có chủ đích** |

**Ngoại lệ `typescript-eslint`**:
- Bản đủ 2 tuần là 8.72.2 (2026-11-09), nhưng 8.72.2 kéo theo gói `minimatch` dính cảnh báo mức **moderate** của `npm audit` (báo 7 mục: `minimatch` và 6 gói của `typescript-eslint` phụ thuộc nó).
- Bản 8.74.0 đi với `minimatch` đã vá (lockfile hiện có `minimatch` 11.0.9).
- Kết quả: `npm audit` ngày 2026-11-30 báo **0 lỗ hổng**.
- (Mã advisory cụ thể của cảnh báo không được ghi lại lúc cài, nên bài không ghi.)

Cách ra quyết định khi hai quy tắc đụng nhau:

| Câu hỏi | Nghiêng về giữ quy tắc 2 tuần | Nghiêng về ngoại lệ (lấy bản vá) |
|---|---|---|
| Mức lỗ hổng | Thấp, không khai thác được trong cách dùng của mình | Moderate trở lên, hoặc chưa chắc có bị ảnh hưởng không |
| Gói chạy ở đâu | Chỉ là công cụ dev, không chạy lúc test, không đọc dữ liệu ngoài | Chạy trên CI với quyền đọc mã nguồn / secrets |
| Bản mới đã có ai báo lỗi chưa | Đã có issue lớn, bản rút lại | Không có báo lỗi, phát hành theo lịch đều (typescript-eslint: 8.72.0 → 8.74.0 là 5 bản trong 5 tuần, theo `npm view`) |
| Thay đổi lớn | Đổi phiên bản chính (major), cần sửa cấu hình | Chỉ đổi bản nhỏ (minor / patch) |

Ở đây: `typescript-eslint` chỉ là công cụ dev (nghiêng về giữ quy tắc), nhưng nó chạy trên CI ở mọi PR, lỗ hổng mức moderate, gói phát hành đều đặn, và chỉ đổi bản minor (8.72 → 8.74), nên chọn ngoại lệ. Quan trọng nhất: **ghi lại quyết định** (bài này là nơi ghi) để người sau không tưởng là quên quy tắc.

Thực hành khác của dự án:
- CI cài bằng `npm ci` (cài **đúng** `package-lock.json`, không tự nâng bản), lockfile được commit.
- GitHub Actions dùng tag chính (`actions/checkout@v7`…), **chưa ghim theo SHA** commit. Ghim SHA chặt hơn (cùng lý do với ghim digest Docker): việc có thể làm, **chưa làm**.

### 7. Những con số của bài
| Mục | Số | Nguồn |
|---|---|---|
| Luật lint | 13 (12 error, 1 warn) | `eslint.config.mjs` |
| Kết quả lint | 0 error · 15 warning (`no-nth-methods`: 11 repro, 3 spec web, 1 fixture) · 2 chỗ tắt có lý do | `npx eslint .`, 2026-11-30 |
| Thời gian job web của PR | Trước: 16 phút 9 giây. Sau: **65 giây** cả lần chạy của PR #4 (job `test` 1 phút 0 giây), mục tiêu dưới 3 phút | `tong-quan-du-an.md` §10, §12 |
| Test web trên PR / trên `main` | 16 `@smoke` / 133 | `npx playwright test --list`, 2026-11-30 |
| Request lên server Restful Booker dùng chung trên PR | 0 (chạy trên bản cục bộ) | Workflow, job `api-smoke` |
| Audit `test.fail()` | 41 lời gọi: A 9 · B 10 · C 22 lúc soát; còn 18 C sau khi sửa top 3 | `docs/audit-test-fail-l18.md` §4 |
| Bộ dò `MASKED_CORRECT` | 0 cảnh báo trên 15 file `run-*.json` đã lưu (210 lượt test bug đã biết) | `scripts/run-tests.mjs`, kiểm 2026-11-30 |
| Lỗ hổng theo `npm audit` | 0 | `npm audit`, 2026-11-30 |

## 👉 Bạn tự làm
Không bài nào cần gửi request lên server công khai.
1. Tạo một file nháp trong `tests/`, viết một test **thiếu `await`** trước `expect(locator).toBeVisible()`. Chạy `npm run lint`, đọc thông báo (luật nào báo, dòng nào), rồi xóa file.
2. Thêm tạm `test.only` vào một test, xem luật nào bắt. So với `forbidOnly: !!process.env.CI` trong `playwright.config.ts`: đây là **2 lớp bảo vệ khác nhau** (lint bắt lúc viết, `forbidOnly` bắt lúc chạy trên CI). Nhớ bỏ `test.only`.
3. Chọn 1 trong 3 warning `no-nth-methods` của `saucedemo-products-cart-screen.spec.ts`. Đề xuất locator theo vai trò / tên thay thế, hoặc viết lý do giữ.
4. Đọc workflow, tự vẽ lại bảng job × sự kiện ở mục 2. Bước Type check + Lint hiện đứng **sau** bước cài Chromium: đề xuất đưa lên trước để PR lỗi lint fail sớm hơn, và ước lượng tiết kiệm được bao lâu (nói rõ là ước lượng).
5. Chạy `npm view eslint time`, `npm view typescript-eslint time`, `npm view eslint-plugin-playwright time`, kiểm lại bảng ở mục 6 theo quy tắc 2 tuần.

## ⚠️ Lỗi hay gặp
| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Tắt luật không ghi lý do, hoặc `/* eslint-disable */` đầu file | Che lỗi thật ở cả file; người sau không biết vì sao | Chỉ `eslint-disable-next-line <luật> -- <lý do>`; reviewer soát lý do |
| Bật "recommended" rồi tắt hàng loạt vì ồn | Cảnh báo nhiều tới mức không ai đọc nữa | Chỉ bật luật gắn với lỗi thật; thêm luật khi có bài học mới |
| Nghĩ lint sạch là code đúng | Oracle sai, lỗi bị `test.fail()` che vẫn lọt (L15, L18) | Lint là lớp đầu; vẫn review và đọc kết quả chạy |
| Dùng luật có kiểu mà quên cấu hình `tsconfig` | `no-floating-promises` không chạy hoặc báo lỗi cấu hình | `parserOptions.projectService: true` |
| PR chỉ chạy smoke mà không có cổng tĩnh | Lỗi ở test ngoài smoke lộ sau khi gộp | Lint + typecheck trên mọi PR; bộ đủ trên `main` |
| Dùng image `latest` trong CI | Lần chạy khác nhau mà không biết vì sao | Ghim theo digest; nâng bản có chủ đích |
| Kết luận bug từ bản cục bộ mà không đối chiếu bản thật | Báo bug không có trên hệ thống thật, hoặc bỏ sót bug | Ghi rõ môi trường; đối chiếu trước khi kết luận |
| Cài bản vừa ra hôm qua vì "mới nhất", hoặc giữ bản có lỗ hổng vì "quy tắc 2 tuần" | Cả hai đều sai: tăng rủi ro chuỗi cung ứng | Quyết định theo rủi ro (bảng mục 6) và ghi lại |
| README ghi số không có nguồn, hoặc ghi "đạt" khi chưa đo | Mất uy tín cả README | Mỗi số có link; chưa đo thì ghi "chưa đo" |

## ✅ Checklist
- [ ] `npm run typecheck` và `npm run lint`: 0 error
- [ ] Mọi `eslint-disable` có `-- lý do`, lý do đứng vững (không phải "tắt cho qua")
- [ ] Warning mới trong `tests/specs/` đã được đổi locator hoặc giải thích
- [ ] CI của PR có Type check + Lint **trước** bước chạy test
- [ ] Image Docker trong CI ghim theo digest
- [ ] Chạy bản cục bộ thì không truyền secrets
- [ ] Thời gian PR dưới 3 phút: đã đo (có link lần chạy) hoặc ghi rõ "chưa đo"
- [ ] README: mỗi số có nguồn, có "My role", việc chưa xong ghi "planned"
- [ ] Quyết định phiên bản gói (nhất là ngoại lệ) đã ghi lại
- [ ] README và `tong-quan-du-an.md` §7, §12 đã cập nhật

## ❓ Câu hỏi liên quan

### Q1. Lint, typecheck và chạy test khác nhau thế nào; vì sao cần cả ba?
**Trả lời:**
- Lint đọc code không chạy, tìm **mẫu code nguy hiểm** (quên `await`, chờ cứng, `test.only`).
- Typecheck đọc code không chạy, tìm **sai kiểu** (biến chưa khai báo, sai tham số). Playwright không tự kiểm kiểu.
- Chạy test kiểm **hành vi thật** của sản phẩm và của test.
- Mỗi lớp có điểm mù: quên `await` qua được typecheck, oracle sai qua được cả lint lẫn typecheck. Hai lớp tĩnh chạy vài giây nên đặt trước, chặn lỗi rẻ trước khi tốn phút chạy test và token review.

### Q2. Vì sao không bật bộ "recommended"? Khi nào nên thêm luật mới?
**Trả lời:**
- Bộ recommended có nhiều luật phong cách, không giúp tìm bug mà tăng tiếng ồn; cảnh báo nhiều thì người ta thôi đọc.
- Chỉ bật luật gắn với lỗi đã gặp: dễ giải thích, ai cũng hiểu vì sao bị chặn.
- Thêm luật khi có bài học mới mà máy bắt được (một lỗi thật đã lọt review hoặc làm test xanh giả), kèm comment lý do trong `eslint.config.mjs`.
- Đánh đổi phải nói ra: có thể bỏ sót loại lỗi chưa gặp.

### Q3. Khi nào được tắt một luật lint, ghi thế nào?
**Trả lời:**
- Khi luật báo sai (false positive) hoặc code cố tình làm khác vì lý do có thật, vd matcher gọi gián tiếp qua Proxy, giá trị đọc từ trang đã rời đi.
- Chỉ tắt đúng một dòng: `// eslint-disable-next-line <luật> -- <lý do>`. Không tắt cả file, không tắt mọi luật.
- Lý do phải để người review đánh giá được; review bác lý do thì sửa code.

### Q4. PR chỉ chạy smoke thì có rủi ro gì, bù bằng gì?
**Trả lời:**
- Lỗi ở test ngoài smoke chỉ lộ sau khi gộp vào `main`.
- Bù: lint + typecheck phủ mọi file test trên PR; bộ đủ chạy ngay khi push vào `main`; PR lớn thì chạy tay bộ đủ trên nhánh trước khi gộp.
- Đổi lại: PR phản hồi nhanh nên người ta chịu đợi CI, thay vì bỏ qua một CI 16 phút.

### Q5. Vì sao ghim image Docker theo digest thay vì tag?
**Trả lời:**
- Tag (vd `latest`) là nhãn có thể chuyển sang bản mới bất kỳ lúc nào; digest là dấu vân tay của nội dung, cố định.
- Ghim digest thì lần chạy lặp lại được: kết quả đổi là do code đổi, không phải do môi trường lặng lẽ đổi.
- Nâng bản là việc có chủ đích: đổi digest trong một commit riêng, chạy lại, so kết quả.

### Q6. Test trên bản cục bộ thay cho server thật có hạn chế gì?
**Trả lời:**
- Bản cục bộ có thể khác bản thật về phiên bản, dữ liệu mẫu, cấu hình, và cả bug.
- Không thấy được vấn đề của hạ tầng thật: server ngủ, cửa sổ reset, mạng, tải của người khác.
- Cách dùng hợp lý: bản cục bộ cho PR (nhanh, ổn định, chặn được), bản thật chạy định kỳ để theo dõi; bug tìm ở một bên phải đối chiếu bên kia trước khi kết luận.

### Q7. Gói mới ra có bản vá lỗ hổng nhưng chưa đủ 2 tuần: bạn quyết định thế nào?
**Trả lời:**
- Cân rủi ro hai phía: mức lỗ hổng và mình có bị ảnh hưởng không, so với rủi ro của bản quá mới.
- Xem gói chạy ở đâu (công cụ dev hay mã chạy lúc test / production), bản mới đổi nhỏ hay đổi lớn, đã có ai báo lỗi bản mới chưa.
- Chọn rồi thì ghi lại quyết định và lý do; kiểm `npm audit` sau khi cài. Dự án này chọn `typescript-eslint` 8.74.0 (7 ngày tuổi) thay vì 8.72.2 vì bản cũ kéo theo `minimatch` có cảnh báo moderate.
