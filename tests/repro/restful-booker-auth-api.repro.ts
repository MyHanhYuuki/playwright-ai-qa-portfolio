/**
 * Independent reproduction of the RB-101 bugs BUG-37 → BUG-40 (step "bug-reporter", after HITL #3, decision 4).
 * NOT part of the test suite: it does NOT import the test client (tests/api/*) or the spec.
 *   - every request is written BY HAND (HTTP/1.1 on a TLS socket, or a plain TCP socket for http://): exactly the
 *     header lines shown in the README go out, no redirect is followed (the tests use APIRequestContext + node:https);
 *   - own data: wrong-password / unknown-user values of test-data.md (TD-02, TD-03), never a guessed password.
 *   npm run repro -- restful-booker-auth-api                (all 4 bugs: 8 failed logins)
 *   npm run repro -- restful-booker-auth-api -g BUG-37
 * Output: qa-runs/restful-booker-auth-api/evidence/bugs/<ticket>_<BUG>/manual/README.md
 *   (exact request, status, response headers, body excerpt, verdict per variant; password / token masked).
 *
 * FAILED-LOGIN BUDGET (TD-27, HITL #1 Q12, HITL #3 decision 4), hard rule:
 *   - every POST /auth that does not return a token counts (also 400 / 413 and http:// redirects);
 *   - planned: BUG-37 1, BUG-38 3, BUG-39 3, BUG-40 1 = 8 per invocation (SCRIPT_CAP), each bad-login variant sent ONCE
 *     (no second repetition: the 2 automated runs are the repetition, see defects.md "Tần suất");
 *   - counted in the SAME daily file as tests/api/rb-run.ts (OS temp dir, rb-bad-login-<yyyymmdd>.json,
 *     {"day","failedLogins"}); refuses to send when the day is at 30, or when the bug's plan does not fit any more;
 *   - RB_BAD_LOGIN_RESET is NOT honoured here: the repro never sends past 30 a day.
 * Correct credentials are only sent over HTTPS (BUG-40 sends the WRONG account over http://, TD-24).
 * No booking is created (no POST /booking with a valid body), so nothing has to be cleaned up (L17).
 */
import { test } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import net from 'node:net';
import tls from 'node:tls';
import path from 'node:path';
import { BUG_TICKETS } from '../data/bugs';
import { rbAdmin } from '../data/users';
import { RB_BASE_URL, RB_BAD_LOGIN_BUDGET } from '../data/restful-booker';

const FEATURE = 'restful-booker-auth-api';
const SCRIPT = `tests/repro/${FEATURE}.repro.ts`;
const ROOT = path.resolve('qa-runs', FEATURE, 'evidence', 'bugs');
const BASE = new URL(RB_BASE_URL);
/** Same host over plain HTTP (BUG-40). */
const HTTP_BASE = `http://${BASE.hostname}`;

/** TD-02, TD-03 (2): wrong values of the test data (not secrets, not close to the real password). */
const WRONG_PASS = 'qa-rb101-wrong-pass';
const NO_USER = 'qa-rb101-no-such-user';
const USER = rbAdmin.username;
const PASS = rbAdmin.password;
/** The public default user name (`admin`) is shown like in the automated evidence; any other value is masked. */
const SHOW_USER = USER === 'admin';

/** Failed logins planned per bug (TD-27): the bug is skipped when its plan no longer fits the day. */
const PLAN: Record<string, number> = { 'BUG-37': 1, 'BUG-38': 3, 'BUG-39': 3, 'BUG-40': 1 };
const SCRIPT_CAP = Object.values(PLAN).reduce((a, b) => a + b, 0);

// ---------------- daily counter (same file + shape as tests/api/rb-run.ts) and per-invocation counter ----------------
const utcDay = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
const dailyFile = () => path.join(os.tmpdir(), `rb-bad-login-${utcDay()}.json`);
function daily(): number {
  try {
    return (JSON.parse(fs.readFileSync(dailyFile(), 'utf8')) as { failedLogins?: number }).failedLogins ?? 0;
  } catch {
    return 0;
  }
}
/** Per invocation: kept in the repro outputDir (emptied by Playwright at the start of every run), survives a worker restart. */
const sessionFile = path.resolve('test-results', 'repro', 'rb101-bad-login-session.json');
function session(): number {
  try {
    return (JSON.parse(fs.readFileSync(sessionFile, 'utf8')) as { failedLogins?: number }).failedLogins ?? 0;
  } catch {
    return 0;
  }
}
function addFailedLogin() {
  fs.writeFileSync(dailyFile(), JSON.stringify({ day: utcDay(), failedLogins: daily() + 1 }));
  fs.mkdirSync(path.dirname(sessionFile), { recursive: true });
  fs.writeFileSync(sessionFile, JSON.stringify({ failedLogins: session() + 1 }));
}
/** Guard before ANY POST /auth (a control can fail too, so it is guarded and counted the same way). */
function assertBudget() {
  if (daily() >= RB_BAD_LOGIN_BUDGET)
    throw new Error(`Hết ngân sách đăng nhập thất bại của NGÀY (${daily()}/${RB_BAD_LOGIN_BUDGET}, ngày UTC ${utcDay()}, TD-27): không gửi`);
  if (session() >= SCRIPT_CAP) throw new Error(`Đã gửi đủ ${SCRIPT_CAP} lần đăng nhập thất bại của lần tái hiện: không gửi thêm`);
}

type Res = { status: number; h: Record<string, string>; text: string; json: any };
type Call = { at: string; method: string; url: string; headers: [string, string][]; body: string; bytes: number; status: number; h: Record<string, string>; text: string; failedLogin: boolean };
type Kind = 'bug' | 'control' | 'info';
type Check = { variant: string; expected: string; actual: string; ok: boolean; kind: Kind; reps: string };

/** Mask the admin password (and a non-default user name) in anything shown. Wrong test values stay visible. */
function maskSecrets(s: string) {
  let t = s;
  if (PASS.length >= 4) t = t.split(PASS).join('***').split(encodeURIComponent(PASS)).join('***');
  if (!SHOW_USER && USER.length >= 3) t = t.split(USER).join('<TD-01 tên>').split(encodeURIComponent(USER)).join('<TD-01 tên>');
  return t;
}
/** Token in a response: only its length is shown. */
const maskToken = (s: string) => s.replace(/"token"\s*:\s*"([^"]*)"/g, (_m, v: string) => `"token":"***(${v.length} ký tự)"`);
const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}… (tổng ${s.length} byte)` : s);
/** Column "Lặp": how many times the same request was sent and whether the answers were the same. */
const times = (xs: string[]) => `${xs.length} lần${xs.length > 1 ? (new Set(xs).size === 1 ? ', giống nhau' : ', KHÁC nhau') : ''}`;
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const media = (h: Record<string, string>) => (h['content-type'] ?? '').split(';')[0].trim().toLowerCase();
const hasToken = (r: Res) => !!r.json && typeof r.json === 'object' && typeof r.json.token === 'string' && r.json.token.length > 0;
const isJsonObject = (r: Res) => !!r.json && typeof r.json === 'object' && !Array.isArray(r.json);
const line = (r: Res) => `${r.status} \`${r.h['content-type'] ?? '(không có)'}\` \`${short(maskToken(r.text), 60)}\``;

/** One run of one bug: request log, checks, failed logins. */
class Run {
  calls: Call[] = [];
  checks: Check[] = [];
  failedLogins = 0;
  startedAt = new Date().toISOString().slice(0, 19) + 'Z';

  /**
   * Write one HTTP/1.1 request by hand: TLS socket for https://, TCP socket for http://.
   * Header lines go out exactly as given (+ Host, Content-Length when there is a body, Connection: close).
   * POST /auth: budget checked before, counted after when no token comes back (TD-27).
   */
  async send(method: string, url: string, headers: [string, string][] = [], body = ''): Promise<Res> {
    const u = new URL(url);
    const isAuth = method === 'POST' && u.pathname === '/auth';
    if (isAuth) assertBudget();
    const payload = Buffer.from(body, 'utf8');
    const all: [string, string][] = [['Host', u.host], ...headers];
    if (payload.length || method === 'POST') all.push(['Content-Length', String(payload.length)]);
    all.push(['Connection', 'close']);
    const head = [`${method} ${u.pathname}${u.search} HTTP/1.1`, ...all.map(([k, v]) => `${k}: ${v}`)].join('\r\n');
    const at = new Date().toISOString();
    let raw: Buffer;
    try {
      raw = await this.rawExchange(u, head, payload, method);
      if (raw.indexOf('\r\n\r\n') < 0) throw new Error(`${method} ${u.pathname}: không nhận được phản hồi HTTP`);
    } catch (e) {
      // Sent but no answer: the server may still have processed it, so a POST /auth counts as failed (conservative).
      if (isAuth) { addFailedLogin(); this.failedLogins++; }
      throw e;
    }
    return this.parse(raw, { at, method, url, all, body, payload, isAuth });
  }

  private rawExchange(u: URL, head: string, payload: Buffer, method: string) {
    return new Promise<Buffer>((ok, ko) => {
      const chunks: Buffer[] = [];
      const onConnect = () => sock.write(Buffer.concat([Buffer.from(`${head}\r\n\r\n`, 'utf8'), payload]));
      const sock: net.Socket = u.protocol === 'https:'
        ? tls.connect({ host: u.hostname, port: Number(u.port) || 443, servername: u.hostname }, onConnect)
        : net.connect({ host: u.hostname, port: Number(u.port) || 80 }, onConnect);
      sock.setTimeout(30_000, () => sock.destroy(new Error('timeout')));
      sock.on('data', (c: Buffer) => chunks.push(c));
      sock.on('close', () => ok(Buffer.concat(chunks)));
      // The server may answer (413) and close before the whole body is written: keep the answer if one arrived.
      sock.on('error', (e) => (chunks.length ? ok(Buffer.concat(chunks)) : ko(new Error(`${method} ${u.pathname}: lỗi mạng (${e.message})`))));
    });
  }

  private parse(raw: Buffer, o: { at: string; method: string; url: string; all: [string, string][]; body: string; payload: Buffer; isAuth: boolean }): Res {
    const { at, method, url, all, body, payload, isAuth } = o;
    const sep = raw.indexOf('\r\n\r\n');
    const lines = raw.subarray(0, sep).toString('utf8').split('\r\n');
    const status = Number(lines[0].split(' ')[1]);
    const h: Record<string, string> = {};
    for (const l of lines.slice(1)) {
      const i = l.indexOf(':');
      if (i > 0) h[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
    }
    let buf = raw.subarray(sep + 4);
    if (/chunked/i.test(h['transfer-encoding'] ?? '')) {
      const parts: Buffer[] = [];
      for (let i = 0; ;) {
        const eol = buf.indexOf('\r\n', i);
        const size = parseInt(buf.subarray(i, eol).toString('ascii'), 16);
        if (!size) break;
        parts.push(buf.subarray(eol + 2, eol + 2 + size));
        i = eol + 2 + size + 2;
      }
      buf = Buffer.concat(parts);
    }
    const text = buf.toString('utf8');
    let json: any;
    try { json = JSON.parse(text); } catch { json = undefined; }
    const res: Res = { status, h, text, json };
    const failedLogin = isAuth && !hasToken(res);
    if (failedLogin) { addFailedLogin(); this.failedLogins++; }
    this.calls.push({ at, method, url: url.startsWith(RB_BASE_URL) ? url.slice(RB_BASE_URL.length) : url, headers: all, body, bytes: payload.length, status, h, text, failedLogin });
    return res;
  }

  /** POST /auth over HTTPS. */
  auth(headers: [string, string][], body: string) {
    return this.send('POST', `${RB_BASE_URL}/auth`, headers, body);
  }

  check(kind: Kind, variant: string, expected: string, actual: string, ok: boolean, reps = '1 lần') {
    this.checks.push({ variant, expected, actual, ok, kind, reps });
  }

  /** Correct login (JSON, HTTPS) first: proves the account and the server are fine before any wrong login is sent (L15). */
  async control(label = 'Đối chứng: tài khoản đúng, JSON (TD-01)') {
    const res = await this.auth([['Content-Type', 'application/json'], ['Accept', 'application/json']], JSON.stringify({ username: USER, password: PASS }));
    const ok = res.status === 200 && hasToken(res) && media(res.h) === 'application/json';
    this.check('control', label, '200, `application/json`, có `token` (AC-1)', line(res), ok);
    if (!ok) throw new Error('Đối chứng đăng nhập đúng không đạt: dừng, không gửi đăng nhập sai (môi trường / tài khoản?)');
    return res;
  }
}

const JSON_H: [string, string][] = [['Content-Type', 'application/json'], ['Accept', 'application/json']];
const credsJson = (u: string, p: string) => JSON.stringify({ username: u, password: p });
const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const credsXml = (u: string, p: string) => `<auth><username>${xmlEsc(u)}</username><password>${xmlEsc(p)}</password></auth>`;

/**
 * Run the scenario ONCE (failed-login budget), write manual/README.md. The conclusion is computed from the measured
 * checks, never written in advance.
 */
async function reproduce(bug: string, title: string, scenario: (r: Run) => Promise<void>, notes: string[] = []) {
  test.setTimeout(180_000);
  const plan = PLAN[bug];
  const dayBefore = daily();
  if (dayBefore + plan > RB_BAD_LOGIN_BUDGET || session() + plan > SCRIPT_CAP)
    throw new Error(`${bug}: cần ${plan} lần đăng nhập thất bại, ngày UTC ${utcDay()} đã dùng ${dayBefore}/${RB_BAD_LOGIN_BUDGET} (lần tái hiện: ${session()}/${SCRIPT_CAP}): không chạy (TD-27)`);
  const r = new Run();
  let error = '';
  try {
    await scenario(r);
  } catch (e) {
    error = (e as Error).message;
  }
  const dayAfter = daily();
  const bugRows = r.checks.filter((c) => c.kind === 'bug'), ctlRows = r.checks.filter((c) => c.kind === 'control');
  const shown = bugRows.filter((c) => !c.ok).length, ctlOk = ctlRows.filter((c) => c.ok).length;
  const notShown = bugRows.filter((c) => c.ok).map((c) => c.variant);
  const dir = path.join(ROOT, `${BUG_TICKETS[bug] ?? '[id_bug]'}_${bug}`, 'manual');
  const verdict = (c: Check) =>
    c.kind === 'info' ? 'ℹ️ tham khảo' : c.kind === 'control' ? (c.ok ? '✅ đúng (đối chứng)' : '⚠️ đối chứng SAI') : c.ok ? '✅ không còn lỗi' : '❌ lỗi';
  const shownHeaders = (c: Call) =>
    ['content-type', 'content-length', 'location', 'strict-transport-security'].filter((k) => k in c.h).map((k) => `${k}: ${c.h[k]}`).join(' · ') || '(không có)';
  const lines = [
    `# ${bug}: tái hiện độc lập (${r.startedAt.slice(0, 10)})`,
    '',
    `**${title}**`,
    '',
    `Script riêng [\`${SCRIPT}\`](../../../../../../${SCRIPT}) (\`npm run repro -- ${FEATURE} -g ${bug}\`), **không** dùng client / spec của bộ test (\`tests/api/\`, \`tests/specs/\`): mọi request **viết tay** trên socket (TLS cho https, TCP cho http), gửi đúng các dòng header ghi dưới đây, không theo chuyển hướng (bộ test dùng \`APIRequestContext\` + \`node:https\`). Máy chủ: ${RB_BASE_URL}. Bắt đầu ${r.startedAt} (UTC).`,
    '',
    `**Số lần lặp: 1** cho request đăng nhập sai (ngân sách TD-27: bug này gửi đúng ${plan} lần \`POST /auth\` không cấp token; HITL #3 quyết định 4: BUG-37 → BUG-40 tổng 8 lần, ở ngày UTC kế tiếp). Lặp lại của bug là **2 lần chạy tự động** (\`run-20261127-143546\`, \`run-20261128-051405\`), xem mục "Tần suất" trong \`defects.md\`. Cột "Lặp" ghi số lần gửi của từng dòng.`,
    '',
    `Ký hiệu: \`***\` = mật khẩu quản trị (biến môi trường \`RB_ADMIN_PASSWORD\`, đã che); \`"token":"***(n ký tự)"\` = token thật đã che, chỉ ghi độ dài; \`${WRONG_PASS}\`, \`${NO_USER}\` là dữ liệu sai của \`test-data.md\` (TD-02, TD-03). Các bước làm bằng tay (curl) nằm trong \`defects.md\`.`,
    '',
    '## Kết quả',
    '',
    '| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lặp |',
    '|---|---|---|---|---|---|',
    ...r.checks.map((c, i) => `| ${i + 1} | ${cell(maskSecrets(c.variant))} | ${cell(c.expected)} | ${cell(maskSecrets(c.actual))} | ${verdict(c)} | ${c.reps} |`),
    '',
    `Kết luận (tính từ bảng trên): **${shown}/${bugRows.length}** biến thể lỗi cho kết quả khác mong đợi${notShown.length ? ` (không tái hiện: ${notShown.join('; ')})` : ''}${ctlRows.length ? `; đối chứng đúng ${ctlOk}/${ctlRows.length}` : ''}.${error ? ` **Dừng giữa chừng**: ${maskSecrets(error)}.` : ''}`,
    ...(notes.length ? ['', ...notes] : []),
    '',
    '## Request đã gửi (theo thứ tự)',
    '',
    '| # | Thời điểm (UTC) | Request | Header gửi (gửi thô, đủ mọi dòng) | Body gửi | Mã | Header nhận (content-type · content-length · location · HSTS) | Body nhận (trích) |',
    '|---|---|---|---|---|---|---|---|',
    ...r.calls.map((c, i) => `| ${i + 1} | ${c.at.slice(11, 19)} | \`${cell(maskSecrets(`${c.method} ${c.url}`))}\`${c.failedLogin ? ' (đăng nhập thất bại)' : ''} | ${cell(c.headers.map(([k, v]) => `${k}: ${v}`).join(' · '))} | ${c.body ? `\`${cell(short(maskSecrets(c.body), 160))}\`` : '(trống)'} | **${c.status}** | ${cell(shownHeaders(c))} | \`${cell(short(maskToken(c.text), 120))}\` |`),
    '',
    `Số request: **${r.calls.length}**; đăng nhập thất bại (\`POST /auth\` không cấp token) gửi trong bug này: **${r.failedLogins}** (kế hoạch ${plan}); bộ đếm ngày UTC ${utcDay()} (TD-27, dùng chung với bộ test): ${dayBefore} → **${dayAfter}**/${RB_BAD_LOGIN_BUDGET}. Không tạo booking, không cần dọn dẹp.`,
    '',
  ];
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'README.md'), lines.join('\n'));
  const summary = { bug, shown: `${shown}/${bugRows.length}`, controls: `${ctlOk}/${ctlRows.length}`, requests: r.calls.length, failedLogins: r.failedLogins, daily: `${dayBefore}->${dayAfter}`, error };
  console.log('DONE', JSON.stringify(summary));
  test.info().annotations.push({ type: 'repro', description: JSON.stringify(summary) });
  if (error) throw new Error(`${bug}: ${error}`);
}

// ---------------------------------------------------------------------------------------------------------------
test('BUG-37', async () => {
  await reproduce('BUG-37', 'POST /auth: đăng nhập thất bại trả 200 OK thay vì 401 / 400', async (r) => {
    await r.control('Đối chứng: tài khoản đúng, cùng header JSON (L15)');
    const res = await r.auth(JSON_H, credsJson(USER, WRONG_PASS));
    r.check('control', 'Sai mật khẩu (TD-02): không cấp token, body nguyên văn (AC-2, Q2)', 'không có `token`; `application/json` `{"reason":"Bad credentials"}`; không 5xx', line(res),
      !hasToken(res) && media(res.h) === 'application/json' && res.json?.reason === 'Bad credentials' && Object.keys(res.json).length === 1 && res.status < 500);
    r.check('bug', 'Sai mật khẩu (TD-02): mã HTTP', '**401** (Q2, HITL #1 mục 1)', `**${res.status}**`, res.status === 401);
  });
});

// ---------------------------------------------------------------------------------------------------------------
test('BUG-38', async () => {
  await reproduce('BUG-38', 'POST /auth: phản hồi lỗi 400 / 413 là text/plain, không phải JSON', async (r) => {
    await r.control('Đối chứng: tài khoản đúng → phản hồi JSON (AC-5)');
    const jsonErr = (label: string, want: number, res: Res) =>
      r.check('bug', label, `**${want}**, \`application/json\`, body là object JSON (AC-5, Q3)`, line(res), res.status === want && media(res.h) === 'application/json' && isJsonObject(res));
    // Cut differently from the test (the test cuts after the user name).
    jsonErr('JSON hỏng `{"username": "<tên>", "password": ` (cắt sau khóa `password`)', 400,
      await r.auth(JSON_H, `{"username": ${JSON.stringify(USER)}, "password": `));
    jsonErr('Body XML với `Content-Type: application/json` (tài khoản sai TD-03 (2) + TD-02)', 400,
      await r.auth(JSON_H, credsXml(NO_USER, WRONG_PASS)));
    const big = JSON.stringify({ username: NO_USER, password: WRONG_PASS, pad: 'a'.repeat(204_800) });
    jsonErr(`Body ~200 KB (${big.length} byte, TD-10 với tài khoản sai)`, 413, await r.auth(JSON_H, big));
    // Same body-parser layer on another endpoint (L10): reference only, RB-102 does not require JSON errors.
    const b = await r.send('POST', `${RB_BASE_URL}/booking`, JSON_H, '{"firstname": ');
    r.check('info', 'Cùng lớp đọc body ở endpoint khác: `POST /booking` JSON hỏng `{"firstname": ` (không tạo booking)',
      'tham khảo: RB-102 không đòi lỗi dạng JSON (O-08 RB-102: 400 là đúng)', line(b), true);
  });
});

// ---------------------------------------------------------------------------------------------------------------
test('BUG-39', async () => {
  await reproduce('BUG-39', 'POST /auth: tài khoản đúng gửi định dạng body không hỗ trợ bị báo 200 Bad credentials thay vì 415', async (r) => {
    await r.control('Đối chứng 1: tài khoản đúng, JSON (AC-1)');
    const ue = await r.auth([['Content-Type', 'application/x-www-form-urlencoded'], ['Accept', 'application/json']],
      `username=${encodeURIComponent(USER)}&password=${encodeURIComponent(PASS)}`);
    r.check('control', 'Đối chứng 2: tài khoản đúng, URL-encoded (định dạng được chấp nhận, Q4)', '200, có `token` (Q4, TD-13)', line(ue), ue.status === 200 && hasToken(ue));
    const unsupported = (label: string, res: Res) =>
      r.check('bug', label, '**415**, JSON, không báo `Bad credentials`, không token (Q4, HITL #1 mục 4)', line(res),
        res.status === 415 && media(res.h) === 'application/json' && !res.text.includes('Bad credentials') && !hasToken(res));
    // Different representatives from the test (text/xml, multipart, none): none + the 2 formats the TC does not send.
    unsupported('**Không có** header `Content-Type`, body JSON tài khoản đúng', await r.auth([['Accept', 'application/json']], credsJson(USER, PASS)));
    unsupported('`Content-Type: application/xml`, body XML tài khoản đúng (chưa có TC, O-13)', await r.auth([['Content-Type', 'application/xml'], ['Accept', 'application/json']], credsXml(USER, PASS)));
    unsupported('`Content-Type: text/plain`, body JSON tài khoản đúng (chưa có TC, O-13)', await r.auth([['Content-Type', 'text/plain'], ['Accept', 'application/json']], credsJson(USER, PASS)));
  });
});

// ---------------------------------------------------------------------------------------------------------------
test('BUG-40', async () => {
  await reproduce('BUG-40', 'API phục vụ trên HTTP thường: không chuyển hướng sang HTTPS, không HSTS', async (r) => {
    const login = await r.control('Đối chứng: tài khoản đúng qua **HTTPS** (đọc thêm HSTS của phản hồi `/auth`)');
    const redirectOk = (res: Res, p: string, codes: number[]) =>
      codes.includes(res.status) && (res.h.location ?? '') === `https://${BASE.host}${p}`;
    const pings: Res[] = [], lists: Res[] = [], httpsPings: Res[] = [];
    // Requests without a login are sent twice (no budget); the http:// login with the WRONG account only once.
    for (let i = 0; i < 2; i++) pings.push(await r.send('GET', `${HTTP_BASE}/ping`));
    const both = (xs: Res[], f: (x: Res) => string) => [...new Set(xs.map(f))].join(' / ');
    const loc = (x: Res) => `${line(x)}, Location ${x.h.location ?? '(không có)'}`;
    r.check('bug', '`GET http://…/ping`', '**301 / 308**, `Location: https://…/ping`, hoặc bị từ chối (Q11, HITL #1 mục 6)', both(pings, loc), pings.every((x) => redirectOk(x, '/ping', [301, 308])), times(pings.map(loc)));
    const nobody = `QA-RB101-REPRO-${Date.now().toString(36)}-khong-co`;
    for (let i = 0; i < 2; i++) lists.push(await r.send('GET', `${HTTP_BASE}/booking?firstname=${nobody}`, [['Accept', 'application/json']]));
    r.check('bug', '🆕 `GET http://…/booking?firstname=<tên không có>` (endpoint đọc của RB-102, cùng cấu hình máy chủ)', '**301 / 308** sang https, hoặc bị từ chối (Q11)',
      both(lists, loc), lists.every((x) => redirectOk(x, `/booking?firstname=${nobody}`, [301, 308])), times(lists.map(loc)));
    const auth = await r.send('POST', `${HTTP_BASE}/auth`, JSON_H, credsJson(NO_USER, WRONG_PASS));
    r.check('bug', '`POST http://…/auth`, tài khoản **sai** (TD-24)', '**307 / 308** sang https hoặc bị từ chối, **không** qua bước kiểm tài khoản (Q11)', loc(auth), redirectOk(auth, '/auth', [307, 308]) || auth.status === 426);
    for (let i = 0; i < 2; i++) httpsPings.push(await r.send('GET', `${RB_BASE_URL}/ping`));
    const hsts = [...httpsPings, login].map((x) => x.h['strict-transport-security'] ?? '(không có)');
    r.check('bug', 'Header `Strict-Transport-Security` trên HTTPS (`GET /ping` ×2 + phản hồi `POST /auth` đối chứng)', 'có, `max-age` > 0 (Q11)',
      [...new Set(hsts)].join(' / '), hsts.every((v) => /max-age=([1-9]\d*)/.test(v)), times(hsts));
  });
});
