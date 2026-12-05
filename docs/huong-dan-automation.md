# Hướng dẫn automation của dự án

Cách bộ test Playwright + TypeScript của dự án được dựng, được chạy và được mở rộng: công cụ, cấu trúc, Page Object, fixture, luồng chạy, CI, cách viết test mới.

- **Phạm vi**: `tests/`, `scripts/`, `playwright.config.ts`, `.github/workflows/playwright.yml`
- **Hệ thống**: SauceDemo (web, project `chromium`) · Restful Booker (API, project `api`)
- **Nguồn chuẩn**: code trong repo; lệnh theo [`CLAUDE.md`](../CLAUDE.md)
- **Liên quan**: [Bài 1](learning/01-cau-truc-du-an.md) · [Bài 4](learning/04-viet-code-test.md) · [MCP](mcp.md) · [quy trình AI agent](ai-agent-workflow.md)
- **Cập nhật**: 2026-12-03

## 1. Cần cài gì

| Công cụ | Dùng để làm gì | Lệnh cài / kiểm |
|---|---|---|
| Node.js 24 | Chạy Playwright, TypeScript, các script `scripts/*.mjs`. CI ghim major 24; tối thiểu 20.12 vì config gọi `process.loadEnvFile()` | `node -v` |
| Git | Lấy code, làm việc theo nhánh, mở PR | `git --version` |
| Thư viện của dự án | `@playwright/test` 1.65.1, `typescript`, `eslint` + `eslint-plugin-playwright`, `typescript-eslint` (ghim trong `package-lock.json`) | `npm ci` |
| Chromium của Playwright | Trình duyệt duy nhất dự án dùng (project `chromium`) | `npx playwright install chromium` (Linux: thêm `--with-deps`) |
| VS Code + extension "Playwright Test for VSCode" (tùy chọn) | Chạy / debug từng test, chọn locator trên trang, xem trace | Cài từ Marketplace, mở tab Testing |
| Docker (tùy chọn) | Chạy Restful Booker cục bộ, test API mà không gửi request lên máy chủ công khai | `docker --version` (lệnh chạy ở dưới) |
| Claude Code + MCP server `playwright-test` (tùy chọn) | AI agent mở trình duyệt thật để khám phá trang, kiểm locator, tái hiện bug | Khai báo sẵn trong [`.mcp.json`](../.mcp.json); đồng ý bật khi được hỏi, gõ `/mcp` để kiểm |
| GitHub CLI (tùy chọn) | Xem kết quả CI, mở / gộp PR từ dòng lệnh | `gh --version`, `gh pr checks` |

MCP server `playwright-test` chạy bằng chính `@playwright/test` (`npx playwright run-test-mcp-server`), không cần cài thêm gói.

- Nó cung cấp công cụ `browser_*` (snapshot, click, nhập) và công cụ riêng cho test (`planner_setup_page`, `generator_setup_page`, `test_run`…).
- Mỗi agent chỉ được cấp công cụ đúng việc của mình (quyền tối thiểu).
- `.mcp.json` dùng `cmd /c`, chỉ chạy trên Windows; macOS / Linux đổi `command` thành `npx`. Chi tiết: [mcp.md](mcp.md).

### Thiết lập lần đầu

1. `git clone` repo, mở thư mục gốc.
2. `npm ci` (cài đúng phiên bản trong `package-lock.json`).
3. `npx playwright install chromium`.
4. (Tùy chọn) tạo `.env` từ `.env.example`; không có `.env` thì dùng giá trị công khai mặc định trong `tests/data/`.
5. Kiểm nhanh: `npm run typecheck`, `npm run lint`, rồi `npm run test:smoke` (web `@smoke`, có `tests/seed.spec.ts`).
6. (Tùy chọn) Restful Booker cục bộ, rồi chạy test API trỏ vào đó:

```bash
docker run -d --name restful-booker -e PORT=3001 -p 3001:3001 mwinteringham/restfulbooker
RB_BASE_URL=http://localhost:3001 npm run test:api:smoke
```

### Biến môi trường

| Biến | Tác dụng | Đọc ở đâu |
|---|---|---|
| `BASE_URL` | Đổi địa chỉ web (mặc định `https://www.saucedemo.com`) | `playwright.config.ts`, `playwright.repro.config.ts` |
| `SAUCE_PASSWORD` | Mật khẩu tài khoản SauceDemo (mặc định là mật khẩu demo công khai) | `tests/data/users.ts` |
| `RB_BASE_URL`, `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` | Địa chỉ và tài khoản admin Restful Booker; để trống = giá trị công khai của tài liệu API | `tests/data/restful-booker.ts`, `tests/data/users.ts` |
| `EVIDENCE`, `EVIDENCE_KEEP_VIDEOS`, `EVIDENCE_ALL_VIDEOS` | Bật chụp evidence; giữ video cũ; quay video cả test pass | `tests/utils/evidence.ts`, `playwright.config.ts` |
| `CPU_THROTTLE` | Làm chậm CPU của trang n lần (do `--cpu` của `test:stability` đặt) | fixture `page` trong `tests/fixtures/index.ts` |
| `RB_BAD_LOGIN_RESET` | `1` = người dùng đồng ý vượt ngân sách 30 lần đăng nhập sai / ngày | `tests/api/rb-run.ts` |
| `QA_OFFICIAL_RUN` | `1` = tương đương cờ `--official` | `scripts/run-*.mjs` |
| `CI` | Do GitHub Actions đặt: `retries: 2`, 1 worker, cấm `test.only`, reporter `github` | `playwright.config.ts` |

## 2. Cấu trúc thư mục

### Ba cách tổ chức repo automation hay gặp

| Cách | Hình dạng | Hợp khi | Điểm yếu |
|---|---|---|---|
| Theo lớp (layer) | `pages/`, `specs/`, `data/`, `fixtures/`, `utils/` | Nhiều tính năng dùng chung page object và dữ liệu | Thư mục `specs/` lớn dần, phải đặt tên file tốt |
| Theo tính năng (feature) | `login/{page,spec,data}`, `checkout/{…}` | Nhóm lớn, mỗi đội giữ một tính năng | Header, menu, tài khoản bị lặp hoặc phải tách module chung |
| Theo loại test | `e2e/`, `api/`, `visual/`, `perf/` | Mỗi loại có cấu hình, lịch chạy riêng | Cùng một tính năng nằm rải ở nhiều nơi |

Dự án chọn **theo lớp**, rồi tách loại test bằng **tên file**:

- Các màn hình SauceDemo dùng chung header, menu, giỏ hàng (`AppPage`), tài khoản (`users.ts`), thông báo (`messages.ts`): chia theo lớp tránh lặp.
- Web và API khác nhau ở cấu hình chạy (trình duyệt, retries, worker), nên tách bằng project trong một `playwright.config.ts`: `*-api.spec.ts` vào project `api`, còn lại vào `chromium`.
- **Tên feature dùng chung** cho `tests/specs/<feature>.spec.ts` và `qa-runs/<feature>/`: script, evidence, RTM tự tìm đúng thư mục theo tên spec.

### Cây `tests/` và `scripts/`

```
tests/
├── pages/                     Page Object, mỗi màn hình SauceDemo một class (mục 3)
├── fixtures/
│   ├── index.ts               fixture web: page, evidence, loginPage, loginAs, otherSession…
│   └── api.ts                 fixture API: api (RbApi), không mở trình duyệt
├── data/                      dữ liệu test: users, messages, products, checkout, restful-booker, bugs
├── utils/                     evidence, known-bug (gateThenFail), layout, pdf
├── api/                       lớp client Restful Booker: rb-client, rb-run, api-evidence, teardown
├── specs/                     1 file = 1 feature, 1 test = 1 TC
├── repro/                     tái hiện bug độc lập (repro-kit.ts + <feature>.repro.ts)
└── seed.spec.ts               seed cho MCP + smoke "web còn sống"
scripts/
├── run-tests.mjs              lần chạy chính thức 1 feature → qa-runs/<feature>/run-results/run-*.json
├── run-evidence.mjs           chạy với EVIDENCE=1, dựng evidence/README.md
├── run-stability.mjs          chạy lặp N lần (--repeat-each), tùy chọn --cpu
├── build-rtm.mjs              RTM: AC → viewpoint → TC → kết quả → bug
├── check-docs.mjs             11 kiểm tra máy cho tài liệu (link, CSV, TC / BUG id, riêng tư…)
└── lib/csv.mjs                đọc CSV dùng chung
```

Cấu hình ở gốc repo:

| File | Vai trò |
|---|---|
| [`playwright.config.ts`](../playwright.config.ts) | 3 project, retries, reporter, `baseURL`, `testIdAttribute: 'data-test'`, video khi `EVIDENCE` |
| [`playwright.repro.config.ts`](../playwright.repro.config.ts) | Cấu hình riêng cho `npm run repro` (chỉ `tests/repro/*.repro.ts`) |
| [`tsconfig.json`](../tsconfig.json) | `strict`, `noEmit`: chỉ dùng để `npm run typecheck` |
| [`eslint.config.mjs`](../eslint.config.mjs) | Luật lint cho code test (mục 9) |
| [`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml) | CI (mục 7) |

Giải thích từng file cấu hình ở mức nhập môn: [Bài 1](learning/01-cau-truc-du-an.md).

## 3. Page Object Model trong dự án

Page Object là một class đại diện cho một màn hình: khai báo locator **một lần** và gói thao tác thành method (`login()`, `openCart()`).

- Spec chỉ gọi method và viết assertion; UI đổi thì sửa một chỗ.
- Page Object **không chứa `expect`** (không file nào trong `tests/pages/` import `expect`): kiểm tra là việc của spec.
- Ví dụ trước / sau khi dùng POM: [Bài 4 §2](learning/04-viet-code-test.md).

### Các class

```mermaid
classDiagram
    class LoginPage {
        +goto()
        +fill(username, password)
        +login(username, password)
        +loginWithEnter(username, password)
    }
    class AppPage {
        +title
        +cartLink
        +cartBadge
        +menuButton
        +openCart()
        +openMenuItem(item)
        +closeMenu()
        +logout()
        +resetAppState()
        +setCartStorage(raw)
        +transformOf(locator)
    }
    AppPage <|-- InventoryPage
    AppPage <|-- ProductDetailPage
    AppPage <|-- CartPage
    AppPage <|-- CheckoutInfoPage
    AppPage <|-- CheckoutOverviewPage
    AppPage <|-- CheckoutCompletePage
```

| Class | Màn hình | Method chính | Sau khi đổi trang thì chờ |
|---|---|---|---|
| `LoginPage` | `/` | `goto`, `fill`, `login`, `loginWithEnter` | (hàm `login()` của fixture chờ danh sách sản phẩm) |
| `AppPage` (lớp cha) | Header + menu của mọi trang sau đăng nhập | `openCart`, `openMenuItem`, `closeMenu`, `logout`, `resetAppState`, `setCartStorage`, `transformOf` | `openCart` → `cart-list`; `logout` → `login-button` |
| `InventoryPage` | `/inventory.html` | `goto`, `item(p)`, `cartButton`, `addButton`, `removeButton`, `nameLink`, `imageLink`, `image`, `sortBy` | (không đổi trang) |
| `ProductDetailPage` | `/inventory-item.html?id=` | `goto(id)`, `backToProducts` | `inventory-list` |
| `CartPage` | `/cart.html` | `goto`, `line(p)`, `removeButton`, `continueShopping`, `checkout` | `inventory-list`; `checkout` → ô `firstName` |
| `CheckoutInfoPage` | `/checkout-step-one.html` | `goto`, `fill`, `submit`, `continueToOverview`, `cancel`, `errorIconOf`, `openCart` (ghi đè) | `finish`; `cancel` / `openCart` → nút `checkout` |
| `CheckoutOverviewPage` | `/checkout-step-two.html` | `goto`, `line`, `nameLink`, `openProduct`, `finish`, `cancel(timeout)`, `openCart` (ghi đè) | `complete-header`; `inventory-list`; nút `checkout` |
| `CheckoutCompletePage` | `/checkout-complete.html` | `goto`, `backHome(timeout)`, `downloadPdf`, `imageWidth` | `inventory-list` |

Ghi chú:

- `AppPage` gom phần chung, 6 class con dùng lại bằng `extends`. `LoginPage` đứng riêng vì trang đăng nhập không có header.
- Method nhận `Product` (vd `item(p)`, `line(p)`) tìm dòng theo **tên hiển thị**, không theo vị trí.
- `timeout` tùy chọn ở `cancel` / `backHome`: `performance_glitch_user` cần khoảng 5 giây (biến thể BUG-03).

### Quy tắc "chờ phần tử chỉ trang đích mới có"

SauceDemo đổi trang phía client: URL đổi trước, trang cũ còn trên màn hình một lúc.

- Mỗi method đổi trang tự `waitFor()` một phần tử **chỉ trang đích có**, không chỉ chờ URL.
- Phần tử có ở nhiều trang thì không dùng làm dấu hiệu: `inventory-item` có ở danh sách, trang chi tiết và giỏ.
- Vì vậy `CheckoutOverviewPage` **ghi đè** `openCart()`: `cart-list` (dấu hiệu của lớp cha) đã có sẵn trên trang Tổng quan (bài học L3), nên phải chờ nút `checkout` của trang giỏ. `CheckoutInfoPage` ghi đè theo cùng cách.
- `logout()` chờ `login-button`: thiếu bước chờ này, test TC-043 fail 5/10 lần khi giả lập CPU chậm, có chờ thì 0/10 (ghi chú trong `AppPage.ts`).

### Thứ tự ưu tiên locator

**Locator** là cách code chỉ ra một phần tử trên trang (nút, ô nhập, dòng chữ) để thao tác hoặc kiểm tra. Playwright không tìm phần tử lúc khai báo mà lúc dùng (`click`, `expect`), và **tự chờ** tới khi phần tử xuất hiện, bấm được; locator khớp nhiều phần tử thì báo lỗi "strict mode violation" để không bấm nhầm.

| Ưu tiên | Locator | Ví dụ trong dự án |
|---|---|---|
| 1 | `getByRole` | `getByRole('button', { name: 'Login' })` |
| 2 | `getByLabel` / `getByPlaceholder` | `getByPlaceholder('Username')` (trang không có `<label>`) |
| 3 | `getByTestId` (thuộc tính `data-test`) | `getByTestId('shopping-cart-badge')` |
| 4 | CSS | `locator('.error_icon')` (icon trang trí, không có role / test id) |
| Cấm | XPath, `.nth()` cố định | Lint cảnh báo `playwright/no-nth-methods` |

## 4. Fixtures, dữ liệu, tiện ích, lớp API

Fixture là phần chuẩn bị (và dọn dẹp) mà Playwright tự tạo khi test **khai báo tên** trong tham số, vd `async ({ loginAs, cartPage }) => …`.

### Fixture web: `tests/fixtures/index.ts`

| Fixture | Cung cấp gì |
|---|---|
| `page` (ghi đè) | Trang của test; nếu `CPU_THROTTLE` > 1 thì làm chậm CPU qua CDP |
| `evidence` (auto) | Đối tượng `Evidence` của test; sau test gọi `finish()` lưu video + README (chỉ khi `EVIDENCE=1`) |
| `loginPage` | `LoginPage` đã mở |
| `loggedInPage` | `InventoryPage` đã đăng nhập bằng `standard_user` |
| `loginAs(user)` | Hàm: đăng nhập trên trang của test bằng tài khoản bất kỳ, trả `InventoryPage` |
| `otherSession(user)` | Hàm: mở một phiên trình duyệt **thứ hai** độc lập (vd làm mốc so bố cục), tự đóng sau test |
| `productDetailPage`, `cartPage`, `infoPage`, `overviewPage`, `completePage` | Page Object chưa mở trang (test tự điều hướng) |

File còn export hàm `login(page, user)`, kiểu `User` và `isLoginScreen` (so `pathname === '/'`).

### Fixture API: `tests/fixtures/api.ts`

| Fixture | Cung cấp gì |
|---|---|
| `api` (auto) | `RbApi` của test với `APIRequestContext` riêng. Sau test: dọn booking đã tạo, ghi annotation `requests` / `cleanup`, ghi evidence API, `dispose()` |
| `rbMaxDeletes` (option) | Số lần DELETE tối đa mỗi id khi dọn (mặc định 1; BUG-51 cần 5) |

Spec API import từ `../fixtures/api`, **không** từ `../fixtures`: fixture `evidence` của web là auto và dùng `page`, import nhầm sẽ mở trình duyệt.

### Dữ liệu: `tests/data/`

| File | Nội dung |
|---|---|
| `users.ts` | 6 tài khoản SauceDemo (`users.standard`, `users.problem`…) + `rbAdmin`; mật khẩu đọc từ biến môi trường |
| `messages.ts` | Thông báo nguyên văn theo nhóm: `MSG`, `MSG_SHOP`, `MSG_CHECKOUT`, `MSG_RB_AUTH`, `MSG_RB_BOOKING`, `protectedPages` |
| `products.ts` | 6 sản phẩm (`products.backpack`…), `priceText`, `sortOrders` |
| `checkout.ts` | Dữ liệu thanh toán: `info`, `missingCombos`, giỏ mẫu, `expectedTotals`, dữ liệu biên lai PDF |
| `restful-booker.ts` | `RB_BASE_URL`, `RB_RUN` (tên lần chạy), `RB_BAD_LOGIN_BUDGET`, dựng booking `rb101Booking` / `rb102Booking` |
| `bugs.ts` | `BUG_TICKETS`: `BUG-xx` → mã ticket, dùng để đặt tên thư mục evidence |

Danh mục dữ liệu theo TD-xx của từng feature nằm ở `qa-runs/<feature>/test-data.md`.

### Tiện ích: `tests/utils/`

| File | Export chính | Dùng để |
|---|---|---|
| `evidence.ts` | `Evidence` (`shot`, `finish`), `EVIDENCE_ENABLED` | Ảnh từng bước có khoanh đỏ + ghi chú, video cho test bug / test lệch kết quả, ghi vào `qa-runs/<feature>/evidence/` |
| `known-bug.ts` | `CORRECT`, `gateThenFail` | Mẫu bug đã biết cho web (mục 8, bài học L18) |
| `layout.ts` | `ready`, `box`, `expectNear`, `expectSamePlace`, `expectHeaderLike`, `TOLERANCE_PX` | So vị trí phần tử với mốc `standard_user` đo cùng lần chạy, sai số 5 px; không so ảnh từng pixel |
| `pdf.ts` | `pdfTexts`, `inOrder`, `productLines`, `readReceipt` | Đọc chữ trong biên lai PDF mà không cần thư viện PDF |

### Lớp client API: `tests/api/`

| File | Thành phần | Vai trò |
|---|---|---|
| `rb-client.ts` | `RbApi`: `send`, `sendRaw`, `sendHidden`, `login`, `freshToken`, `createBooking`, `track`, `getBooking`, `step`, `mask`, `derived` | Gửi request, đếm request, ghi lại từng lần gọi, **che token / mật khẩu**, theo dõi booking do test tạo |
| `rb-run.ts` | `RunState`, `EnvError`, `ResetSuspect`, `withResetGuard`, `cleanupTracked`, `guardToken`, `guardOwnBooking` | Sổ lần chạy (ledger), ngân sách đăng nhập sai, nhận biết máy chủ reset, dọn dẹp có kiểm chủ sở hữu |
| `api-evidence.ts` | `writeApiEvidence` | README evidence mỗi TC: các bước + tóm tắt request / response đã che |
| `restful-booker.teardown.ts` | test của project `api-teardown` | Quét sổ lần chạy, xóa booking sót, fail nếu còn sót |

Cơ chế giữ an toàn trên máy chủ dùng chung (chi tiết: [Bài 10](learning/10-test-api.md)):

- **Dữ liệu riêng**: mọi booking mang tên lần chạy (`QA-RB101-<thời gian>`), ghi vào sổ **trước** khi gửi request.
- **Kiểm chủ trước khi xóa**: GET trước, chỉ DELETE khi tên khớp chính xác (sau reset, id có thể thuộc người khác).
- **Ngân sách**: tối đa 30 lần đăng nhập sai mỗi ngày UTC, đếm trong file tạm của hệ điều hành; lần thứ 31 bị từ chối.
- **Lỗi môi trường tách khỏi bug**: HTTP 503 hoặc lỗi mạng ném `EnvError`; máy chủ reset giữa chừng được `withResetGuard` kiểm 3 dấu hiệu rồi làm lại 1 lần.
- **Không retry**: project `api` đặt `retries: 0`, 1 worker, chạy tuần tự.

### Công cụ test API

Dự án **không dùng Postman hay REST Assured**: test API viết bằng **chính Playwright**, cùng bộ công cụ với test web.

| Công cụ | Dùng để làm gì | Ở đâu |
|---|---|---|
| Playwright `APIRequestContext` | Gửi request HTTP (GET, POST, PUT, PATCH, DELETE), đọc mã trả về, header, body; không mở trình duyệt | `playwright.request.newContext({ baseURL })` trong `tests/fixtures/api.ts` |
| Client tự viết `RbApi` | Bọc `APIRequestContext`: đếm request, che token / mật khẩu khi ghi evidence, hàm sẵn `createBooking`, `getBooking`, `freshToken`… | `tests/api/rb-client.ts` |
| Sổ lần chạy + teardown | Ghi mọi booking mình tạo; cuối lần chạy chỉ xóa đúng booking của mình (kiểm chủ trước khi xóa) | `tests/api/rb-run.ts`, `tests/api/restful-booker.teardown.ts` |
| Project `api` riêng | Tách khỏi web: không trình duyệt, 1 worker, `retries: 0` để không gửi lặp request lên máy chủ chung | `playwright.config.ts` |
| Socket TLS của Node | Gửi request **thô** khi cần thử "thiếu header": mọi thư viện HTTP tự thêm `Accept` / `Content-Type` (BUG-58, BUG-60) | `tests/repro/restful-booker-booking-api.repro.ts` |
| `curl` | Bước tái hiện **bằng tay** trong bug report, dev chạy lại được mà không cần dự án | `qa-runs/restful-booker-*-api/defects.md` |
| Docker | Restful Booker cục bộ cho smoke API trên CI, 0 request lên máy chủ công khai | `.github/workflows/playwright.yml` |

**Vì sao dùng Playwright mà không dùng Postman:**

- **Một bộ công cụ cho cả web và API**: cùng ngôn ngữ TypeScript, cùng cách viết `expect`, cùng báo cáo, cùng CI.
- **Code nằm trong repo**: review được, chạy tự động trên CI, gắn với test case và RTM như phần web.
- **Kiểm sâu hơn "trả đúng mã"**: sau mỗi lần ghi (POST / PUT…), test gọi GET **đọc lại** để chắc dữ liệu thật sự được lưu đúng. Kiểu kiểm "trả 200 mà lưu sai" này bắt được nhiều bug, vd BUG-42: `depositpaid = false` mà lưu thành `true`.

**Ngoài thực tế**: Postman thường dùng để **khám phá API bằng tay**; test tự động chạy trên CI hay viết bằng code (Playwright, REST Assured cho Java, pytest + requests cho Python). Dự án này đi theo hướng viết bằng code.

## 5. Các lớp gọi nhau thế nào

### Web

```mermaid
sequenceDiagram
    participant S as Spec (tests/specs)
    participant F as Fixture (fixtures/index.ts)
    participant P as Page Object (tests/pages)
    participant PW as Playwright Page
    participant B as Chromium
    S->>F: khai báo loginAs, cartPage, evidence
    F->>P: new LoginPage(page), login()
    P->>PW: getByPlaceholder().fill(), getByRole().click()
    PW->>B: thao tác trên DOM
    F-->>S: InventoryPage (đã thấy danh sách)
    S->>P: inventory.openCart()
    P->>PW: click + waitFor(cart-list)
    S->>PW: await expect(locator).toBeVisible()
    S->>F: evidence.shot(tên, highlight, note)
    F->>F: sau test: evidence.finish() lưu video + README
```

### API

```mermaid
sequenceDiagram
    participant S as Spec (*-api.spec.ts)
    participant F as Fixture api (fixtures/api.ts)
    participant C as RbApi (api/rb-client.ts)
    participant R as RunState (api/rb-run.ts)
    participant X as APIRequestContext
    participant SV as Restful Booker
    F->>X: playwright.request.newContext(baseURL)
    F->>C: new RbApi(ctx, run, TC id)
    S->>C: api.createBooking(body)
    C->>R: ghi sổ lần chạy (trước request)
    C->>X: fetch(url, failOnStatusCode false)
    X->>SV: HTTP request
    SV-->>C: status, headers, body
    C->>C: che token, đếm request, ghi CallRecord
    S->>S: expect / expect.soft trên ApiResult
    F->>C: cleanupTracked (GET, kiểm chủ, DELETE)
    F->>F: writeApiEvidence, ctx.dispose()
    Note over R,SV: sau cả project: api-teardown quét sổ, xóa booking sót
```

## 6. Luồng chạy: từ lệnh tới kết quả

```mermaid
flowchart TD
    A["npm run test:run -- feature --official"] --> B["scripts/run-tests.mjs"]
    B --> C{"có --official<br/>hoặc QA_OFFICIAL_RUN=1?"}
    C -- không --> X["dừng, exit 2<br/>gợi ý lệnh chạy thử"]
    C -- có --> D["chọn project theo tên feature<br/>-api → api, còn lại → chromium<br/>API: thêm --grep-invert @full"]
    D --> E["Playwright CLI: test spec<br/>--reporter=line,json,html"]
    E --> F["playwright.config.ts<br/>đặt RB_RUN_AT, nạp .env, projects"]
    F --> G["workers chạy từng test<br/>fixture → page object → trình duyệt / API"]
    G --> H["api-teardown<br/>chỉ khi project api"]
    G --> I["raw JSON → tóm tắt<br/>qa-runs/feature/run-results/run-*.json"]
    H --> I
    I --> J["cảnh báo: lỗi giống code test,<br/>phần CORRECT bị lỗi trong test bug"]
    J --> K["executor: triage.md → HITL #3 → defects.md"]
    K --> L["npm run rtm -- feature<br/>rtm.md + rtm-report.html"]
```

### Spec, script và ai chạy test

| | File spec (`tests/specs/`) | Script (`scripts/*.mjs`) |
|---|---|---|
| Trả lời | **Kiểm cái gì**: web có đúng như test case không | **Chạy và tổng hợp thế nào**: chạy, lưu kết quả, dựng RTM, kiểm tài liệu |
| Nội dung | Mỗi dòng `test-cases.csv` thành một `test()`: bước → thao tác qua Page Object, kết quả mong đợi → `expect` | Gọi Playwright, đọc JSON kết quả, ghi `qa-runs/` |
| Ai viết | Agent **script-gen** (kèm Page Object); **healer** chỉ sửa khi code test sai | Dựng dần qua các bài (orchestrator), qa-reviewer soát; không phải việc của agent nào trong pipeline |
| Phạm vi | 1 file / feature | Dùng chung mọi feature |

Tên agent "script-gen" theo nghĩa "test script" = code test, tức là nó viết **file spec**, không viết thư mục `scripts/`. Script tái hiện bug `tests/repro/*.repro.ts` do agent **bug-reporter** viết.

Một test case thành một `test()` như thế nào (ví dụ SD-101 TC-003):

| Cột trong `test-cases.csv` | Trong spec |
|---|---|
| `tc_id` + `title` | Tên test, **bắt đầu bằng TC id** (`TC-003 standard_user đăng nhập thành công`) để RTM nối kết quả về đúng TC |
| `linked_ac`, `tags` | Tag `@AC-2`, `@smoke`: lọc test cần chạy, truy vết về AC |
| `preconditions` | Fixture: `loginPage` tự mở sẵn trang đăng nhập |
| `steps` | Thao tác qua Page Object: `loginPage.fill(...)`, `loginPage.loginButton.click()` |
| `expected_result` | `expect(page).toHaveURL(/inventory/)`, `expect(title).toHaveText('Products')` |
| `test_data_ref` | Dữ liệu từ `tests/data/` (`const { standard } = users`), không gõ cứng trong test |
| `notes` "Bug đã biết BUG-xx" | Tag `@BUG-xx` + mẫu bug đã biết (`gateThenFail`, mục 8) |

Phần code phải tự lo mà test case viết tay không cần:

- chờ đúng lúc (chờ phần tử của trang đích, không chờ cứng);
- locator nằm trong Page Object, không rải trong test;
- test độc lập, tự chuẩn bị dữ liệu;
- oracle phải fail được khi web sai;
- `evidence.shot()` ở bước quan trọng;
- gộp biến thể của một TC bằng `expect.soft`.

Test case `manual` / `semi-auto` (vd SD-103 TC-035 đọc PDF bằng mắt) chỉ tự động hóa phần làm được. Tóm lại: **test case là "cần kiểm cái gì", spec là "kiểm bằng máy như thế nào"**.

Ví von để nhớ vai trò:

| Vai | Trong dự án |
|---|---|
| Đề thi | File spec: các câu hỏi "web có làm đúng việc này không" |
| Thí sinh | Trang web (SauceDemo) hoặc API (Restful Booker): bên bị kiểm tra |
| Giám khảo hỏi và chấm từng câu | **Playwright Test Runner**: mở trình duyệt / gửi request, làm từng bước, so `expect` ra đạt / không đạt |
| Ban tổ chức | Script trong `scripts/`: xếp lịch, gọi giám khảo, thu kết quả, ghi sổ, lập RTM |

Người **trực tiếp chạy** test luôn là **Playwright Test Runner**. Nó đọc `playwright.config.ts` (project nào, chờ bao lâu, chạy lại mấy lần, bao nhiêu worker), chạy từng `test()` trong spec, gọi Page Object để thao tác, rồi trả kết quả. Script và executor chỉ **đứng ngoài**: chuẩn bị, ra lệnh, nhận kết quả, ghi sổ. Người **ra lệnh** chạy thì tùy lúc:

| Ra lệnh | Khi nào | Lệnh |
|---|---|---|
| Agent executor | Lần chạy chính thức một feature, rồi phân loại kết quả | `npm run test:run -- <feature> --official` |
| CI (GitHub Actions) | Mỗi PR (smoke), push vào `main` (đủ bộ web), hằng tuần (API) | `npx playwright test --project=…` |
| Người | Xem / gỡ lỗi trên máy | `npm test`, `npx playwright test -g "TC-003"`, `npm run test:ui` |
| Agent healer | Chạy lại đúng test vừa sửa | Công cụ MCP `test_run` |

**File seed** `tests/seed.spec.ts` có 2 vai: (1) điểm xuất phát cho agent dùng MCP (`planner_setup_page` / `generator_setup_page` mở trình duyệt đúng trang, đúng cấu hình); (2) smoke "web còn sống": mở trang, thấy form đăng nhập. Seed đỏ nghĩa là lỗi **môi trường**, không phải bug sản phẩm: xem test này đầu tiên khi cả loạt test đỏ.

### Các loại lần chạy

| Loại | Lệnh | Ghi vào đâu | Khi nào |
|---|---|---|---|
| Chạy thử | `npx playwright test tests/specs/<feature>.spec.ts -g "TC-001"` | `test-results/`, `playwright-report/` (không commit) | Đang viết / sửa test |
| Chính thức | `npm run test:run -- <feature> --official` | `qa-runs/<feature>/run-results/run-*.json` | Lần chạy để phân loại kết quả và làm RTM |
| Evidence | `npm run test:evidence -- <feature> --official` | `qa-runs/<feature>/evidence/` (ảnh, video, README) | Cần bằng chứng cho test case / bug |
| Ổn định | `npm run test:stability -- <feature> 5 --cpu 4 --official` | `run-results/stability-*.json` (chỉ số đếm) | Nghi test chập chờn, kiểm lỗi chờ thiếu trên máy chậm |
| Tái hiện | `npm run repro -- <feature> -g BUG-07` | `evidence/bugs/<ticket>_<BUG>/manual/` | Bug report cần tái hiện độc lập, không dùng code của bộ test |
| Nhanh hằng ngày | `npm test`, `npm run test:smoke`, `npm run test:api:smoke` | `playwright-report/` | Kiểm nhanh trước khi đẩy code |

Ghi chú:

- `test:run`, `test:evidence`, `test:stability` **bắt buộc `--official`** (hoặc `QA_OFFICIAL_RUN=1`); thiếu cờ thì script dừng. Lý do: một lần chạy thử từng ghi đè evidence thật chưa commit (bài học L19).
- `test:evidence -- <feature> --index-only` chỉ dựng lại mục lục evidence, không chạy test, không cần `--official`.
- Lệnh trần `npx playwright test` chạy **cả** `chromium` lẫn `api`: luôn thêm `--project=`.
- Feature API: `test:run` là lần duy nhất chạy nhóm `@bad-login`; `test:evidence` / `test:stability` bỏ `@bad-login` và `@full` trừ khi thêm `--include-bad-login` / `--include-full`.

### Ba project trong `playwright.config.ts`

| Thiết lập | `chromium` | `api` | `api-teardown` |
|---|---|---|---|
| File | mọi spec trừ `*-api.spec.ts` và `tests/api/` | `**/*-api.spec.ts` | `tests/api/*.teardown.ts` |
| Trình duyệt | Desktop Chrome | không | không |
| Retries | 0 ở máy, 2 trên CI | 0 | 0 |
| Worker | song song (`fullyParallel`), 1 trên CI | 1, tuần tự | 1 |
| Timeout | mặc định | 60 giây | mặc định |
| Trace / video / ảnh | trace khi retry lần đầu, ảnh khi fail, video khi `EVIDENCE` | tắt | tắt |

Đọc kết quả `run-*.json`:

- `status`: điều thật sự xảy ra (`passed`, `failed`, `timedOut`).
- `expected_status: "failed"`: test bug đã biết (`test.fail()`).
- `outcome`: phán quyết của Playwright (`expected`, `unexpected`, `flaky`).
- Dòng tóm tắt in "Passed theo TC" và "Failed theo TC" đã tính bug đã biết là Failed. Cách phân loại: [Bài 5](learning/05-chay-test-va-phan-loai.md).

## 7. CI

```mermaid
flowchart LR
    PR["pull_request vào main"] --> T1["test: typecheck, lint, check:docs,<br/>web @smoke"]
    PR --> A1["api-smoke: Restful Booker trong Docker,<br/>API @smoke"]
    PUSH["push vào main"] --> T2["test: typecheck, lint, check:docs,<br/>toàn bộ web"]
    MAN["chạy tay workflow_dispatch"] --> T2
    MAN --> AF["api-full: public hoặc local,<br/>toàn bộ API"]
    SCH["schedule: thứ Hai 03:20 UTC"] --> AF
```

| Job | Khi nào | Làm gì | Bắt buộc để gộp PR |
|---|---|---|---|
| `test` | PR, push `main`, chạy tay (không chạy theo lịch) | `npm ci` → cache Chromium → typecheck → lint → check:docs → web `@smoke` (PR) hoặc toàn bộ web | Có |
| `api-smoke` | PR | Chạy Restful Booker cục bộ trong Docker (ảnh ghim theo digest, chờ `/ping`), rồi API `@smoke` | Có |
| `api-full` | Hằng tuần + chạy tay (chọn `rb_target` public / local) | Toàn bộ project `api`, gồm `@full` và `@bad-login` | Không |

Điểm giúp CI nhanh và an toàn:

- **Cache** npm và Chromium (khóa theo phiên bản Playwright); cache trúng thì chỉ cài thư viện hệ thống.
- PR chỉ chạy `@smoke`; job API trên PR gửi **0 request** lên máy chủ công khai.
- `concurrency` hủy lần chạy cũ của cùng nhánh khi có commit mới.
- `permissions: contents: read`; action ghim theo SHA; báo cáo HTML lưu thành artifact.
- Branch protection của `main`: `test` + `api-smoke` phải xanh. Số đo một lần chạy PR: README (Lesson 11, PR #4).

## 8. Viết một test mới từ đầu

Checklist theo thứ tự:

1. Có test case đã duyệt trong `qa-runs/<feature>/test-cases.csv` (TC id, AC, tags, cột `notes` có `BUG-xx` ở câu đầu nếu là bug đã biết).
2. Kiểm locator trên trang thật (VS Code "Pick locator", hoặc MCP `browser_snapshot`) theo thứ tự ưu tiên ở mục 3.
3. Màn hình mới thì thêm Page Object trong `tests/pages/`, kế thừa `AppPage` nếu trang có header; method đổi trang phải chờ phần tử chỉ trang đích có.
4. Thêm dữ liệu vào `tests/data/` có sẵn (`users.ts`, `messages.ts`…), không tạo file trùng; bug mới thêm vào `BUG_TICKETS` trong `bugs.ts`.
5. Viết spec `tests/specs/<feature>.spec.ts`:
   - tên test bắt đầu bằng TC id, tag `@AC-x` + tag màn hình (+ `@smoke`, `@BUG-xx`);
   - `test.describe('Màn hình n: …')` cho từng màn hình, `'Chung: …'` cho test qua nhiều màn hình;
   - mỗi test độc lập (tự đăng nhập, tự tạo dữ liệu).
6. Gọi `evidence.shot()` ở các bước cần bằng chứng.
7. Bug đã biết: dùng mẫu `gateThenFail` (web) hoặc mẫu 5 bước có `GATE` / `hardGate()` (API).
8. `npm run typecheck` và `npm run lint`.
9. Chạy thử: `npx playwright test tests/specs/<feature>.spec.ts -g "TC-0xx"`; với test web chập chờn thêm `--repeat-each=5`.
10. Lần chạy chính thức: `npm run test:run -- <feature> --official`, rồi `npm run rtm -- <feature>` và `npm run check:docs -- <feature>`.

Khung một test web thường:

```ts
import { test, expect } from '../fixtures';
import { users } from '../data/users';
import { products } from '../data/products';

test.describe('Màn hình 1: Danh sách sản phẩm', () => {
  test('TC-0xx thêm sản phẩm rồi mở giỏ', { tag: ['@AC-2', '@list'] }, async ({ loginAs, cartPage, evidence }) => {
    const inventory = await loginAs(users.standard);
    await inventory.addButton(products.backpack).click();
    await expect(inventory.cartBadge).toHaveText('1');
    await inventory.openCart(); // tự chờ cart-list
    await expect(cartPage.line(products.backpack)).toBeVisible();
    await evidence.shot('Giỏ có 1 sản phẩm', { highlight: cartPage.line(products.backpack), note: 'Có Sauce Labs Backpack' });
  });
});
```

Khung một test bug đã biết (web, bài học L18):

```ts
import { test, expect } from '../fixtures';
import { users } from '../data/users';
import { products } from '../data/products';
import { CORRECT, gateThenFail } from '../utils/known-bug';

// BUG-61: số tiếp theo trong repo, ví dụ minh họa
test('TC-0yy …', { tag: ['@AC-3', '@BUG-61'] }, async ({ loginAs }) => {
  const inventory = await loginAs(users.problem);                     // điều kiện trước: expect cứng nếu cần
  await expect.soft(inventory.title, `Tiêu đề ${CORRECT}`).toHaveText('Products'); // phần đang đúng
  await inventory.addButton(products.backpack).click();
  await expect.soft(inventory.cartBadge, 'BUG-61: số trên giỏ').toHaveText('1');  // phần bug
  gateThenFail('BUG-61: …');                                          // cổng: phần CORRECT xanh rồi mới test.fail()
});
```

Vì sao phải có cổng:

- `test.fail()` biến **mọi** lỗi trong test thành "đúng như dự kiến", kể cả locator sai hay phần đang đúng bị hỏng.
- `gateThenFail()` kiểm "không assertion nào có `CORRECT` bị lỗi" bằng `expect` cứng, chỉ khi qua mới gọi `test.fail()`. Hỏng phần đúng thì test đỏ thật.
- `run-tests.mjs` còn cảnh báo khi lỗi của test bug giống lỗi code test (`TypeError`, timeout, `strict mode violation`…). Rà soát đầy đủ: [audit-test-fail-l18.md](audit-test-fail-l18.md).

## 9. Quy ước và lỗi hay gặp

| Lỗi | Hậu quả | Cách tránh |
|---|---|---|
| Locator theo CSS dài, XPath, `.nth(2)` | Gãy khi giao diện đổi, bấm nhầm phần tử | `getByRole` → `getByPlaceholder` → `getByTestId` → CSS; lọc theo tên (`item(p)`) |
| Chỉ chờ URL sau khi đổi trang | Thao tác trên trang cũ, test chập chờn trên máy chậm | Page Object chờ phần tử chỉ trang đích có; thử lại bằng `--cpu 4` |
| `waitForTimeout`, `networkidle` | Chậm mà vẫn chập chờn | Web-first assertion `await expect(locator).toBeVisible()` (lint chặn) |
| Thiếu `await` | Test xanh giả, lỗi nhảy sang test khác | Lint `missing-playwright-await`, `no-floating-promises` |
| `expect(await x.isVisible()).toBe(true)` | Không tự chờ | `await expect(x).toBeVisible()` (lint `prefer-web-first-assertions`) |
| `test.fail()` đặt đầu test bọc cả phần đúng | Regression bị đếm là "bug đã biết" | `gateThenFail()` ở cuối test; API dùng mẫu 5 bước có `GATE` |
| `test.skip` / `fixme` / sửa expected để CI xanh | Che bug thật | Cấm trong `CLAUDE.md`; lint `no-skipped-test` |
| Test phụ thuộc thứ tự / dữ liệu của test khác | Fail khi chạy song song hoặc chạy lẻ | Mỗi test tự đăng nhập, tự tạo dữ liệu; phiên thứ hai qua `otherSession` |
| Gửi test API lặp lại lên máy chủ dùng chung | Tốn tài nguyên người khác, có thể bị chặn | Dùng Docker cục bộ; ngân sách request; `@full` / `@bad-login` chỉ chạy khi cần |
| Xóa dữ liệu theo id mà không kiểm chủ | Xóa nhầm dữ liệu người khác sau khi máy chủ reset | `cleanupTracked`: GET + so tên chính xác rồi mới DELETE |
| Hardcode mật khẩu, in token ra log | Lộ thông tin | `tests/data/` + `process.env`; `RbApi.mask()`, `derived()` |
| Lệnh trần `npx playwright test` | Gửi cả nhóm API lên máy chủ công khai | Luôn thêm `--project=` hoặc dùng npm script |
| Chạy `test:run` để "thử" | Ghi đè kết quả và evidence chính thức | Chạy thử bằng `npx playwright test <spec> -g …`; `--official` chỉ cho lần chạy thật |
| Tin Playwright chạy TypeScript là đã kiểm kiểu | Lỗi gõ nhầm chỉ lộ khi chạy, còn bị `test.fail()` che | `npm run typecheck` trước khi chạy (CI cũng chạy) |

## 10. Câu hỏi thường gặp

### Q1. Vì sao dùng Page Object Model?

Locator và thao tác của mỗi màn hình nằm ở một chỗ, spec chỉ còn bước nghiệp vụ và assertion.

- Giao diện đổi thì sửa một file, các test giữ nguyên.
- `AppPage` gom header và menu cho 6 màn hình, nên không lặp code.
- Quy tắc "chờ phần tử của trang đích" viết một lần trong page object, mọi test được hưởng.

### Q2. Fixture khác `beforeEach` thế nào, vì sao dùng?

Fixture chỉ chạy khi test **cần** nó, có phần dọn dẹp ngay sau `use()`, và ghép được với nhau.

- Test cần đăng nhập khai báo `loginAs`; test trang đăng nhập khai báo `loginPage`.
- Fixture `api` tự dọn booking và ghi evidence sau mỗi test, kể cả khi test fail.
- `evidence` là fixture auto: test web nào cũng có, chỉ hoạt động khi `EVIDENCE=1`.

### Q3. Dự án xử lý test chập chờn (flaky) ra sao?

Tìm nguyên nhân chứ không tăng retry hay thêm thời gian chờ.

- Chờ theo điều kiện: web-first assertion, page object chờ phần tử của trang đích; lint cấm chờ cứng.
- `test:stability` chạy lặp N lần không retry, `--cpu 4` giả lập máy CI chậm để lộ lỗi chờ thiếu.
- CI có `retries: 2` cho web, có trace ở lần retry đầu; test chỉ pass khi retry được báo `flaky` trong kết quả để xem lại. API không retry.

### Q4. Bug đã biết được theo dõi thế nào?

Mỗi bug có số `BUG-xx` chung cả repo và ít nhất một test bắt được nó.

- Test kiểm **hành vi đúng**, gắn tag `@BUG-xx`, đánh dấu dự kiến fail bằng `gateThenFail()` (web) hoặc mẫu 5 bước có cổng (API).
- Khi dev sửa bug, test báo "pass bất ngờ" để gỡ đánh dấu.
- RTM nối AC → test case → kết quả → bug; evidence của test bug được chép vào `evidence/bugs/<ticket>_<BUG>/`.

### Q5. Làm sao test API an toàn trên máy chủ công khai dùng chung?

Chỉ đụng dữ liệu của mình và giới hạn số request.

- Booking mang tên lần chạy, ghi sổ trước khi gửi; xóa chỉ khi GET thấy tên khớp chính xác.
- Project `api-teardown` quét sổ sau cả lần chạy và fail nếu còn sót.
- Ngân sách 30 lần đăng nhập sai mỗi ngày; nhóm `@full` và `@bad-login` không chạy mặc định.
- PR chạy API trên bản Docker cục bộ: 0 request lên máy chủ công khai.

### Q6. Làm sao CI nhanh mà vẫn đủ?

Chia theo sự kiện.

- PR: typecheck, lint, kiểm tài liệu, web `@smoke` và API `@smoke` (Docker), có cache Chromium.
- Push vào `main`: toàn bộ web.
- API đầy đủ: hằng tuần và chạy tay, không chặn PR.

### Q7. Phân biệt test fail do bug với test fail do code test thế nào?

Đọc lỗi thật, không chỉ nhìn màu đỏ / xanh.

- Kết quả JSON giữ nguyên `Expected` / `Received` của từng lỗi.
- Script cảnh báo khi test bug đã biết lại lỗi kiểu `TypeError`, timeout, `strict mode violation`, `EnvError`: xếp là script-issue hoặc lỗi môi trường, không tính là bug.
- Bug còn được tái hiện độc lập bằng `tests/repro/`, không dùng code của bộ test.

### Q8. AI agent được dùng thế nào và kiểm soát ra sao?

AI làm theo pipeline 6 agent + `qa-reviewer`, người quyết ở 3 điểm duyệt (HITL).

- Agent cần trình duyệt chỉ được cấp đúng công cụ MCP của việc mình ([mcp.md](mcp.md)).
- Mỗi bước có review; `check:docs`, typecheck, lint chạy trước để bắt lỗi máy bắt được.
- Cấm AI dùng `skip` / `fixme` hay sửa expected; commit / push cần người dùng đồng ý.
- Sai sót của AI và cách phát hiện được ghi ở [ai-log.md](ai-log.md).

### Q9. Bằng chứng test (evidence) gồm gì?

- Web: ảnh từng bước có khoanh đỏ + ghi chú, video cho test bug hoặc test lệch kết quả, README mục lục.
- API: README mỗi TC với các bước và tóm tắt request / response đã che token, mật khẩu.
- Chỉ ghi khi chạy `test:evidence --official` (hoặc `test:run` của feature API), lần chạy thường không tốn thời gian chụp.

### Q10. Vì sao web và API cùng một repo, một config?

Dùng chung công cụ, dữ liệu, script và CI; khác nhau ở cách chạy thì tách bằng project.

- `chromium`: song song, có trình duyệt, retry trên CI.
- `api`: tuần tự, không trình duyệt, không retry, có teardown.
- Script `test:run` tự chọn project theo đuôi tên feature (`-screen` / `-api`).

## 11. Áp dụng cho dự án tương tự

| Thành phần | Giữ nguyên cách làm | Phải đổi |
|---|---|---|
| Cấu trúc `pages / fixtures / data / utils / specs` | Có | Tên class, tên màn hình |
| `AppPage` + class con | Có, nếu ứng dụng có phần khung chung | Locator của header / menu |
| Dấu hiệu trang đích trong method đổi trang | Có | Phần tử dấu hiệu của từng trang |
| `testIdAttribute: 'data-test'` | Tùy | Đổi theo thuộc tính test id của ứng dụng (`data-testid`…) |
| Fixture `loginAs`, `otherSession` | Có | Cách đăng nhập (form, API, `storageState`) |
| `gateThenFail` + tag `@BUG-xx` | Có | Mã bug, mã ticket trong `bugs.ts` |
| Project tách theo tên file (`*-api.spec.ts`) | Có | Tên project, `baseURL`, retries |
| Lớp client API (`RbApi`, sổ lần chạy, dọn dẹp) | Ý tưởng giữ nguyên | Endpoint, cách xác thực, quy tắc nhận biết dữ liệu của mình |
| `scripts/run-tests.mjs` + `--official` | Có | Thư mục kết quả, cấu trúc JSON nếu dùng công cụ quản lý test khác |
| CI 3 job (smoke PR, full main, API lịch tuần) | Có | Dịch vụ phụ thuộc (Docker), secrets, lịch chạy |
| `.mcp.json` | Có | `command` theo hệ điều hành; seed trỏ vào ứng dụng mới |

Thứ tự dựng cho một dự án mới:

1. `npm init playwright@latest -- --lang=ts --browser=chromium --gha` ([Bài 1](learning/01-cau-truc-du-an.md)).
2. Thêm `tsconfig.json`, `eslint.config.mjs`, script `typecheck` / `lint`.
3. Viết seed + smoke, rồi Page Object của màn hình đầu tiên và fixture đăng nhập.
4. Đặt quy ước tên test (TC id + tag AC), dữ liệu trong `tests/data/`, mẫu bug đã biết.
5. Thêm script chạy chính thức, evidence, RTM khi đã có test case và tài liệu QA.
6. Bật CI: PR chạy smoke + kiểm tĩnh, `main` chạy đủ, bật branch protection.
