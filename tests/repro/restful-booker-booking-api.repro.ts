/**
 * Independent reproduction of the RB-102 bugs (step "bug-reporter", after HITL #3, decision 4).
 * NOT part of the test suite: it does NOT import the test client (tests/api/*) or the spec.
 *   - raw requests through a NEW Playwright APIRequestContext per run (no cookie / state kept);
 *   - write access with `Authorization: Basic` (the tests use `Cookie: token` from POST /auth);
 *   - own data: firstname `QA-RB102-REPRO-<code>-<bug>r<run>`; every scenario runs TWICE and the 2 runs are compared.
 *   npm run repro -- restful-booker-booking-api                  (all bugs of this file)
 *   npm run repro -- restful-booker-booking-api -g "BUG-4[1-9]|BUG-50"
 * Output: qa-runs/restful-booker-booking-api/evidence/bugs/<ticket>_<BUG>/manual/README.md
 *   (exact request, status, Content-Type, body excerpt, verdict per variant; token / password / Basic masked).
 *
 * Shared PUBLIC server (known-issues.md "Lưu ý" 1, 2, 8; qa-reviewer L17):
 *   - only bookings created by this script are written / deleted: GET + exact owner match right before every DELETE,
 *     and before the first PUT / PATCH of a booking; a write response that shows another owner stops the scenario;
 *   - no failed login (no POST /auth at all); requests kept minimal; scenarios never start in the reset window
 *     x0:15 → x1:35 (UTC, reset at minute x1), so a run does not straddle a data reset;
 *   - cleanup always runs (finally): created ids + a sweep by the run's firstname / lastnames.
 *
 * Batch B (BUG-51 → BUG-60) is at the end of this file and reuses the helpers.
 * BUG-58 (no `Content-Type`) and BUG-60 (no `Accept`): APIRequestContext adds `accept: *\/*` and a Content-Type
 * for a string body, so those requests are written by hand on a TLS socket (`Run.sendRaw`, shown "gửi thô" in the README).
 * BUG-51 / BUG-52 / BUG-54 send ids in the body / URL: only ids created by this run, owner checked right before (L17).
 */
import { test, request as pwRequest, type APIRequestContext } from '@playwright/test';
import fs from 'node:fs';
import tls from 'node:tls';
import path from 'node:path';
import { BUG_TICKETS } from '../data/bugs';
import { rbAdmin } from '../data/users';
import { RB_BASE_URL } from '../data/restful-booker';

const FEATURE = 'restful-booker-booking-api';
const SCRIPT = `tests/repro/${FEATURE}.repro.ts`;
const ROOT = path.resolve('qa-runs', FEATURE, 'evidence', 'bugs');
const p2 = (n: number) => String(n).padStart(2, '0');
const T0 = new Date();
const CODE = `${String(T0.getUTCFullYear()).slice(2)}${p2(T0.getUTCMonth() + 1)}${p2(T0.getUTCDate())}${p2(T0.getUTCHours())}${p2(T0.getUTCMinutes())}${p2(T0.getUTCSeconds())}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;
const BASIC = `Basic ${Buffer.from(`${rbAdmin.username}:${rbAdmin.password}`).toString('base64')}`;
const SECRETS = [rbAdmin.password, BASIC.slice(6)].filter((s) => s.length >= 4);

/** JSON headers (TD-01). */
const J = { 'Content-Type': 'application/json', Accept: 'application/json' } as const;

type Res = { status: number; ctype: string; text: string; json: any };
type Call = { method: string; path: string; headers: Record<string, string>; body: string; status: number; ctype: string; text: string; raw?: boolean };
type Check = { variant: string; expected: string; actual: string; ok: boolean; control?: boolean };

/** One run of one scenario: its own request context, firstname, request log, checks and cleanup list. */
class Run {
  calls: Call[] = [];
  checks: Check[] = [];
  /** booking id → label (X, Y, …) used in the README */
  labels = new Map<number, string>();
  created: number[] = [];
  /** lastnames that also prove ownership (variants that lose / break the firstname) */
  ownLastnames = new Set<string>();
  deleted = 0;
  leftovers: number[] = [];
  startedAt = new Date().toISOString().slice(0, 19) + 'Z';

  constructor(public api: APIRequestContext, public fn: string) {}

  /** Send one request; `auth` adds `Authorization: Basic` (masked in the log). */
  async send(method: string, p: string, o: { headers?: Record<string, string>; body?: string; auth?: boolean; skipOwner?: boolean } = {}): Promise<Res> {
    await this.ownerBeforeWrite(method, p, o.skipOwner);
    const headers: Record<string, string> = { ...(o.headers ?? {}) };
    if (o.auth) headers.Authorization = BASIC;
    const r = await this.api.fetch(p, { method, headers, data: o.body, failOnStatusCode: false, maxRedirects: 0 });
    const text = await r.text();
    let json: any;
    try { json = JSON.parse(text); } catch { json = undefined; }
    const ctype = r.headers()['content-type'] ?? '';
    const shown = { ...headers };
    if (shown.Authorization) shown.Authorization = 'Basic ***';
    this.calls.push({ method, path: p, headers: shown, body: o.body ?? '', status: r.status(), ctype, text });
    return { status: r.status(), ctype, text, json };
  }

  /**
   * Batch B (BUG-58 no `Content-Type`, BUG-60 no `Accept`): write the HTTP/1.1 request by hand on a TLS socket,
   * so exactly these header lines go out (+ Host, Content-Length, Connection), like `curl` with the header removed.
   * APIRequestContext adds `accept: *\/*` and a Content-Type for a string body; the test suite uses node:https.
   */
  async sendRaw(method: string, p: string, o: { headers?: Record<string, string>; body?: string; auth?: boolean } = {}): Promise<Res> {
    await this.ownerBeforeWrite(method, p);
    const url = new URL(p, RB_BASE_URL);
    const payload = Buffer.from(o.body ?? '', 'utf8');
    const all: Record<string, string> = { Host: url.host, ...(o.headers ?? {}) };
    if (o.auth) all.Authorization = BASIC;
    if (payload.length || method !== 'GET') all['Content-Length'] = String(payload.length);
    all.Connection = 'close';
    const head = [`${method} ${url.pathname}${url.search} HTTP/1.1`, ...Object.entries(all).map(([k, v]) => `${k}: ${v}`)].join('\r\n');
    const raw = await new Promise<Buffer>((ok, ko) => {
      const chunks: Buffer[] = [];
      const sock = tls.connect({ host: url.hostname, port: Number(url.port) || 443, servername: url.hostname }, () => {
        sock.write(Buffer.concat([Buffer.from(`${head}\r\n\r\n`, 'utf8'), payload]));
      });
      sock.setTimeout(30_000, () => sock.destroy(new Error('timeout')));
      sock.on('data', (c: Buffer) => chunks.push(c));
      sock.on('close', () => ok(Buffer.concat(chunks)));
      sock.on('error', (e) => ko(new Error(`${method} ${url.pathname}: lỗi mạng (${e.message})`)));
    });
    const sep = raw.indexOf('\r\n\r\n');
    const lines = raw.subarray(0, sep).toString('utf8').split('\r\n');
    const status = Number(lines[0].split(' ')[1]);
    const h: Record<string, string> = {};
    for (const l of lines.slice(1)) { const i = l.indexOf(':'); if (i > 0) h[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); }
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
    const ctype = h['content-type'] ?? '';
    const shown = { ...all };
    if (shown.Authorization) shown.Authorization = 'Basic ***';
    this.calls.push({ method, path: p, headers: shown, body: o.body ?? '', status, ctype, text, raw: true });
    return { status, ctype, text, json };
  }

  register(id: number | undefined, label?: string) {
    if (typeof id !== 'number' || this.labels.has(id)) return;
    this.labels.set(id, label ?? `#${this.labels.size + 1}`);
    this.created.push(id);
  }

  check(variant: string, expected: string, actual: string, ok: boolean, control = false) {
    this.checks.push({ variant, expected, actual, ok, control });
  }

  /** GET /booking/:id (JSON); `b` = booking or undefined. */
  async read(id: number) {
    const res = await this.send('GET', `/booking/${id}`, { headers: { Accept: 'application/json' } });
    return { status: res.status, b: res.status === 200 ? res.json : undefined };
  }

  isOwn(b: any) {
    return !!b && (b.firstname === this.fn || this.ownLastnames.has(b.lastname));
  }

  /** Owner check right before a write: throws (scenario stops, cleanup still runs) when the id is not ours any more. */
  async mustOwn(id: number) {
    const { b } = await this.read(id);
    if (!this.isOwn(b)) throw new Error(`booking ${this.labels.get(id)} không còn là của lần chạy (dữ liệu bị đặt lại?): dừng, không ghi`);
    this.verified = id;
    return b;
  }

  /** Id whose owner was checked by the request right before the one now being sent (cleared by every send). */
  private verified?: number;

  /**
   * L17: EVERY write (PUT / PATCH / DELETE with a booking id on the path) is preceded by an owner check
   * (GET + firstname / own lastname), not only the first write of a booking. Skipped only when the request
   * immediately before was that same check (`mustOwn`), or by `skipOwner` where the scenario has its own
   * stricter check right before (BUG-52: id already deleted, GET 404 required; cleanup / drain: GET + owner match).
   * An id that this run did not create or find is never written.
   */
  private async ownerBeforeWrite(method: string, p: string, skip = false) {
    const checked = this.verified;
    this.verified = undefined;
    if (skip || !['PUT', 'PATCH', 'DELETE'].includes(method)) return;
    const id = Number(/^\/booking\/0*(\d+)/.exec(p)?.[1]);
    if (!id) return;
    if (!this.labels.has(id)) throw new Error(`${method} ${p}: id không do lần chạy tạo, KHÔNG ghi (L17)`);
    if (checked !== id) await this.mustOwn(id);
    this.verified = undefined;
  }

  /** A write response (JSON) that shows another owner stops the scenario. */
  guard(res: Res) {
    if (res.json && typeof res.json === 'object' && 'firstname' in res.json && !this.isOwn(res.json)) throw new Error('phản hồi ghi cho thấy booking của người khác: dừng');
  }

  /** POST /booking, register the id (JSON `bookingid` or XML `<bookingid>`), then GET it back. */
  async createRead(label: string, body: string, headers: Record<string, string> = J) {
    const res = await this.send('POST', '/booking', { headers, body });
    const id: number | undefined = res.json?.bookingid ?? (Number(/<bookingid>(\d+)<\/bookingid>/.exec(res.text)?.[1]) || undefined);
    this.register(id, label);
    const saved = id ? (await this.read(id)).b : undefined;
    return { res, id, saved };
  }

  /** GET /booking?<query> → ids (registered as found, for cleanup). */
  async find(query: string, label: string) {
    const res = await this.send('GET', query ? `/booking?${query}` : '/booking', { headers: { Accept: 'application/json' } });
    const ids: number[] = Array.isArray(res.json) ? res.json.map((x: any) => x.bookingid) : [];
    return { res, ids, label };
  }

  /** Cleanup: GET + exact owner match right before each DELETE; then sweep by firstname / own lastnames. */
  async cleanup() {
    const tryDelete = async (id: number) => {
      const { status, b } = await this.read(id);
      if (status === 404) return true;
      if (!this.isOwn(b)) { this.leftovers.push(id); return false; }
      const del = await this.send('DELETE', `/booking/${id}`, { auth: true, skipOwner: true });
      if (del.status === 201) { this.deleted++; return true; }
      this.leftovers.push(id);
      return false;
    };
    for (const id of [...this.created]) await tryDelete(id);
    const sweeps = [`firstname=${encodeURIComponent(this.fn)}`, ...[...this.ownLastnames].map((l) => `lastname=${encodeURIComponent(l)}`)];
    for (const q of sweeps) {
      const { ids } = await this.find(q, 'quét');
      for (const id of ids) {
        this.register(id, `sót #${id}`);
        await tryDelete(id);
      }
    }
  }
}

/** booking TD-03 of this run (firstname = run firstname). */
const booking = (r: Run, lastname: string, over: Record<string, unknown> = {}) => ({
  firstname: r.fn, lastname, totalprice: 150, depositpaid: false, bookingdates: { checkin: '2031-01-10', checkout: '2031-01-12' }, additionalneeds: 'Breakfast', ...over,
});
const toForm = (b: Record<string, any>) => [
  ...Object.entries(b).filter(([k]) => k !== 'bookingdates').map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`),
  ...Object.entries(b.bookingdates ?? {}).map(([k, v]) => `bookingdates%5B${k}%5D=${encodeURIComponent(String(v))}`),
].join('&');
const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const toXml = (b: Record<string, any>) => `<booking>${Object.entries(b).map(([k, v]) => k === 'bookingdates'
  ? `<bookingdates>${Object.entries(v as object).map(([k2, v2]) => `<${k2}>${xmlEsc(String(v2))}</${k2}>`).join('')}</bookingdates>`
  : `<${k}>${xmlEsc(String(v))}</${k}>`).join('')}</booking>`;
const UE = { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' };
const XML = { 'Content-Type': 'text/xml', Accept: 'application/json' };
/**
 * Shortened text; `total` adds the full length (only where the text is already masked: README call table).
 * Only line breaks are folded: runs of spaces are data (BUG-55, BUG-59) and stay as sent / received.
 */
const short = (s: string, n: number, total = false) => { const t = s.replace(/\s*\r?\n\s*/g, ' ').trim(); return t.length > n ? `${t.slice(0, n)}…${total ? ` (tổng ${t.length} ký tự)` : ''}` : t; };
const resLine = (res: Res) => `${res.status} \`${res.ctype || '(không có)'}\` \`${short(res.text, 60)}\``;

/** Do not start a run between x0:15 and x1:35 UTC (reset at minute x1, window x0:50 → x1:30, TD-26). */
async function safeWindow() {
  for (;;) {
    const d = new Date();
    const m = d.getUTCMinutes() % 10, s = d.getUTCSeconds();
    if (!((m === 0 && s >= 15) || (m === 1 && s < 35))) return;
    const waitS = m === 0 ? 60 - s + 35 : 35 - s;
    console.log(`chờ ${waitS}s qua cửa sổ đặt lại dữ liệu`);
    // Waiting for the server's data-reset window is a property of the shared server, not a UI wait.
    await new Promise((ok) => setTimeout(ok, waitS * 1000));
  }
}

/** Mask secrets, the run firstname and our booking ids (only in id positions) for README and run comparison. */
function mask(r: Run, s: string) {
  let t = s;
  for (const sec of SECRETS) t = t.split(sec).join('***');
  t = t.split(encodeURIComponent(r.fn)).join('<FN>').split(r.fn).join('<FN>');
  for (const [id, label] of r.labels) {
    t = t.replace(new RegExp(`(/booking/0*|"bookingid":|<bookingid>)${id}(?!\\d)`, 'g'), `$1${label}`);
  }
  return t;
}
/** Values that change with other people's data (size of the shared list) are not compared between runs. */
const norm = (r: Run, s: string) => mask(r, s).replace(/mảng \d+ phần tử/g, 'mảng N phần tử').replace(/không lọc: \d+/g, 'không lọc: N');
const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

/** Response body for the README: lists are summarised (no other people's ids), others shortened. */
function shownBody(r: Run, c: Call) {
  let j: any;
  try { j = JSON.parse(c.text); } catch { j = undefined; }
  if (Array.isArray(j)) {
    const mine = j.map((x: any) => x?.bookingid).filter((id: number) => r.labels.has(id)).map((id: number) => r.labels.get(id));
    return `mảng ${j.length} phần tử${mine.length ? `, có ${mine.join(', ')}` : ', không có booking của lần chạy'}`;
  }
  return `\`${short(mask(r, c.text), 170, true)}\``;
}

/**
 * Run the scenario twice (fresh request context each time), compare the 2 runs, write manual/README.md.
 * The conclusion is computed from the measured checks, never written in advance.
 */
async function reproduce(bug: string, title: string, scenario: (r: Run) => Promise<void>, notes: string[] = []) {
  test.setTimeout(300_000);
  const runs: Run[] = [];
  for (const n of [1, 2]) {
    await safeWindow();
    const api = await pwRequest.newContext({ baseURL: RB_BASE_URL, timeout: 30_000 });
    const r = new Run(api, `QA-RB102-REPRO-${CODE}-${bug.slice(4)}r${n}`);
    runs.push(r);
    try {
      await scenario(r);
    } finally {
      await r.cleanup();
      await api.dispose();
    }
  }
  const key = (r: Run) => JSON.stringify(r.checks.map((c) => [norm(r, c.actual), c.ok]));
  const same = key(runs[0]) === key(runs[1]);
  const last = runs[1];
  const bugRows = last.checks.filter((c) => !c.control), ctlRows = last.checks.filter((c) => c.control);
  const shown = bugRows.filter((c) => !c.ok).length, ctlOk = ctlRows.filter((c) => c.ok).length;
  const notShown = bugRows.filter((c) => c.ok).map((c) => c.variant);
  const dir = path.join(ROOT, `${BUG_TICKETS[bug] ?? '[id_bug]'}_${bug}`, 'manual');
  const lines = [
    `# ${bug}: tái hiện độc lập (${last.startedAt.slice(0, 10)})`,
    '',
    `**${title}**`,
    '',
    `Script riêng [\`${SCRIPT}\`](../../../../../../${SCRIPT}) (\`npm run repro -- ${FEATURE} -g ${bug}\`), **không** dùng client / spec của bộ test (\`tests/api/\`, \`tests/specs/\`): request thô qua một \`APIRequestContext\` **mới** cho mỗi lần chạy, quyền ghi bằng \`Authorization: Basic\` (bộ test dùng \`Cookie: token\`), không gọi \`POST /auth\`, dữ liệu riêng. Máy chủ: ${RB_BASE_URL}. Chạy 2 lần: ${same ? '**2/2 lần, kết quả giống nhau** (không so số phần tử của danh sách chung: đổi theo dữ liệu người khác)' : '**2 lần cho kết quả KHÁC nhau**, xem cột "Lần 1"'}. Lần 1 bắt đầu ${runs[0].startedAt}, lần 2 ${last.startedAt} (UTC); không lần nào bắt đầu trong cửa sổ đặt lại dữ liệu.`,
    '',
    `Ký hiệu: \`<FN>\` = firstname của lần chạy (\`QA-RB102-REPRO-<mã>-${bug.slice(4)}r<lần>\`); \`X\`, \`Y\`… = id booking do script tạo; \`Basic ***\` = \`Authorization: Basic\` của tài khoản quản trị (biến môi trường \`RB_ADMIN_USERNAME\` / \`RB_ADMIN_PASSWORD\`, đã che). Các bước làm bằng tay (curl / Postman) nằm trong \`defects.md\`.`,
    '',
    '## Kết quả (lần 2)',
    '',
    '| # | Biến thể | ✅ Mong đợi (nguồn) | Thực tế đo được | Kết luận | Lần 1 |',
    '|---|---|---|---|---|---|',
    ...last.checks.map((c, i) => {
      const c1 = runs[0].checks[i];
      const firstSame = c1 && norm(runs[0], c1.actual) === norm(last, c.actual) && c1.ok === c.ok;
      const verdict = c.control ? (c.ok ? '✅ đúng (đối chứng)' : '⚠️ đối chứng SAI') : (c.ok ? '✅ không còn lỗi' : '❌ lỗi');
      return `| ${i + 1} | ${cell(mask(last, c.variant))} | ${cell(c.expected)} | ${cell(mask(last, c.actual))} | ${verdict} | ${firstSame ? 'giống' : cell(c1 ? mask(runs[0], c1.actual) : '(không có)')} |`;
    }),
    '',
    `Kết luận (tính từ bảng trên): **${shown}/${bugRows.length}** biến thể lỗi cho kết quả khác mong đợi${notShown.length ? ` (không tái hiện: ${notShown.join('; ')})` : ''}${ctlRows.length ? `; đối chứng đúng ${ctlOk}/${ctlRows.length}` : ''}.`,
    ...(notes.length ? ['', ...notes] : []),
    '',
    '## Request đã gửi (lần 2, theo thứ tự)',
    '',
    '| # | Request | Header gửi | Body gửi | Mã | Content-Type nhận | Body nhận (trích) |',
    '|---|---|---|---|---|---|---|',
    ...last.calls.map((c, i) => `| ${i + 1} | \`${cell(mask(last, `${c.method} ${c.path}`))}\` | ${c.raw ? '**gửi thô (socket TLS), đủ mọi header**: ' : ''}${cell(Object.entries(c.headers).map(([k, v]) => `${k}: ${v}`).join(' · ') || '(mặc định)')} | ${c.body ? `\`${cell(short(mask(last, c.body), 400, true))}\`` : '(trống)'} | **${c.status}** | ${cell(c.ctype || '(không có)')} | ${cell(shownBody(last, c))} |`),
    '',
    `Số request: lần 1 **${runs[0].calls.length}**, lần 2 **${last.calls.length}** (gồm dọn dẹp). Booking do script tạo / tìm thấy: lần 1 ${runs[0].created.length}, lần 2 ${last.created.length}; đã xóa ${runs[0].deleted + last.deleted} (mỗi lần xóa: \`GET\` kiểm chủ sở hữu ngay trước \`DELETE\`); còn sót **${runs[0].leftovers.length + last.leftovers.length}**.`,
    '',
  ];
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'README.md'), lines.join('\n'));
  const summary = { bug, same, shown: `${shown}/${bugRows.length}`, controls: `${ctlOk}/${ctlRows.length}`, requests: runs.map((r) => r.calls.length), created: runs.map((r) => r.created.length), deleted: runs.map((r) => r.deleted), leftovers: runs.map((r) => r.leftovers.length) };
  console.log('DONE', JSON.stringify(summary));
  test.info().annotations.push({ type: 'repro', description: JSON.stringify(summary) });
}

/** Status + whether a booking was created (by the POST response) for a POST that should be rejected. */
const created = (x: { res: Res; id?: number; saved?: any }) => (x.id ? 'booking được tạo' : 'không tạo booking');

// ======================================================================================
// Batch A: BUG-41 → BUG-50
// ======================================================================================

test('BUG-41', async () => {
  await reproduce('BUG-41', 'POST /booking: thiếu trường bắt buộc / null / sai cấu trúc bị trả 500 thay vì 400', async (r) => {
    const nofn = `${r.fn}-nofn`, fnum = `${r.fn}-fnum`;
    r.ownLastnames.add(nofn); r.ownLastnames.add(fnum);
    const variants: [string, unknown][] = [];
    for (const f of ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates']) {
      const b: Record<string, any> = booking(r, f === 'firstname' ? nofn : `41-${f}`);
      delete b[f];
      variants.push([`thiếu \`${f}\``, b]);
    }
    for (const f of ['checkin', 'checkout']) {
      const b: Record<string, any> = booking(r, `41-${f}`);
      delete b.bookingdates[f];
      variants.push([`thiếu \`bookingdates.${f}\``, b]);
    }
    variants.push(['body `{}`', {}], ['body `[]`', []]);
    variants.push(['`"totalprice": null`', booking(r, '41-price-null', { totalprice: null })]);
    variants.push(['`"depositpaid": null`', booking(r, '41-paid-null', { depositpaid: null })]);
    variants.push(['`"firstname": 12345` (số)', booking(r, fnum, { firstname: 12345 })]);
    variants.push(['`"bookingdates": "2031-01-10"` (chuỗi)', booking(r, '41-dates-str', { bookingdates: '2031-01-10' })]);
    for (const [label, body] of variants) {
      const res = await r.send('POST', '/booking', { headers: J, body: JSON.stringify(body) });
      r.register(res.json?.bookingid, `tạo ngoài ý muốn (${label})`);
      r.check(`POST /booking, ${label}`, '400, không 5xx (Q1 b)', resLine(res), res.status === 400);
    }
    const found = [
      await r.find(`firstname=${encodeURIComponent(r.fn)}`, 'firstname'),
      await r.find(`lastname=${encodeURIComponent(nofn)}`, 'lastname -nofn'),
      await r.find(`lastname=${encodeURIComponent(fnum)}`, 'lastname -fnum'),
    ];
    for (const f of found) f.ids.forEach((id) => r.register(id, `tạo ngoài ý muốn #${id}`));
    const n = found.reduce((a, f) => a + f.ids.length, 0);
    r.check('Sau 13 request: tìm theo firstname `<FN>` và 2 lastname của biến thể mất firstname', 'không có booking nào (Q1 b: không tạo)', `${n} booking`, n === 0, true);
    // Same operation on another endpoint (L10): PUT with a missing field is rejected correctly.
    const x = await r.createRead('X', JSON.stringify(booking(r, '41-put')));
    if (!x.id) throw new Error('không tạo được booking X');
    await r.mustOwn(x.id);
    const putLn = `${r.fn}-put-moi`;
    r.ownLastnames.add(putLn);
    const b: Record<string, any> = booking(r, putLn, { totalprice: 275 });
    delete b.firstname;
    const put = await r.send('PUT', `/booking/${x.id}`, { headers: J, body: JSON.stringify(b), auth: true });
    r.check('PUT /booking/X thiếu `firstname` (cùng thao tác, endpoint khác)', '400 (Q1 b)', resLine(put), put.status === 400, true);
    const after = await r.read(x.id);
    r.check('GET /booking/X sau PUT bị từ chối', 'không đổi (lastname `41-put`, giá 150)', `lastname \`${after.b?.lastname}\`, giá ${after.b?.totalprice}`, after.b?.lastname === '41-put' && after.b?.totalprice === 150, true);
  });
});

test('BUG-42', async () => {
  await reproduce('BUG-42', 'POST / PUT / PATCH /booking: không lưu được depositpaid = false (urlencoded, XML, JSON chuỗi "false")', async (r) => {
    for (const [label, v] of [['"false"', 'false'], ['"abc"', 'abc'], ['0', 0], ['1', 1]] as const) {
      const x = await r.createRead(`P${label}`, JSON.stringify(booking(r, `42-json-${String(v)}`, { depositpaid: v })));
      r.check(`POST JSON \`"depositpaid": ${label}\``, '400, không tạo booking (Q2 d: JSON chỉ nhận `true` / `false`)', `${x.res.status}, ${created(x)}, đọc lại depositpaid = \`${x.saved?.depositpaid}\``, x.res.status === 400 && !x.id);
    }
    const ok = await r.createRead('Đ', JSON.stringify(booking(r, '42-json-bool')));
    r.check('POST JSON `"depositpaid": false` (boolean)', '200, lưu `false` (TVP-058)', `${ok.res.status}, đọc lại \`${ok.saved?.depositpaid}\``, ok.res.status === 200 && ok.saved?.depositpaid === false, true);
    const ue = await r.createRead('U', toForm(booking(r, '42-ue-post')), UE);
    r.check('POST urlencoded `depositpaid=false`', '200, lưu `false` (Q2 b: urlencoded hiểu đúng nghĩa)', `${ue.res.status}, body trả về \`${ue.res.json?.booking?.depositpaid}\`, GET \`${ue.saved?.depositpaid}\``, ue.saved?.depositpaid === false);
    const xm = await r.createRead('M', toXml(booking(r, '42-xml-post')), XML);
    r.check('POST XML `<depositpaid>false</depositpaid>`', '200, lưu `false` (Q2 b, O-44)', `${xm.res.status}, body trả về \`${xm.res.json?.booking?.depositpaid}\`, GET \`${xm.saved?.depositpaid}\``, xm.saved?.depositpaid === false);

    // PUT / PATCH on booking B (created with depositpaid false; set back to false with JSON boolean before each variant).
    const b = await r.createRead('B', JSON.stringify(booking(r, '42-b')));
    if (!b.id) throw new Error('không tạo được booking B');
    await r.mustOwn(b.id);
    const P = `/booking/${b.id}`;
    const reset = async () => {
      const res = await r.send('PATCH', P, { headers: J, body: '{"depositpaid":false}', auth: true });
      r.guard(res);
      return res;
    };
    const write = async (variant: string, method: 'PUT' | 'PATCH', headers: Record<string, string>, body: string, expected: string, mustReject: boolean) => {
      const res = await r.send(method, P, { headers, body, auth: true });
      r.guard(res);
      const { b: got } = await r.read(b.id!);
      const ok = mustReject ? res.status === 400 && got?.depositpaid === false : got?.depositpaid === false;
      r.check(variant, expected, `${res.status}, body trả về \`${res.json?.depositpaid}\`, GET \`${got?.depositpaid}\``, ok);
      await reset();
    };
    await write('PUT /booking/B urlencoded `depositpaid=false` (đủ trường)', 'PUT', UE, toForm(booking(r, '42-b-put-ue')), '200, lưu `false` (Q2 b)', false);
    const ctl = r.calls[r.calls.length - 1];
    r.check('PATCH /booking/B JSON `{"depositpaid":false}` (boolean, dùng để đặt lại)', '200, `false` (TVP-058)', `${ctl.status}, body trả về \`${JSON.parse(ctl.text || '{}').depositpaid}\``, ctl.status === 200 && JSON.parse(ctl.text || '{}').depositpaid === false, true);
    await write('PATCH /booking/B urlencoded `depositpaid=false`', 'PATCH', UE, 'depositpaid=false', '200, lưu `false` (Q2 b)', false);
    await write('PUT /booking/B XML `<depositpaid>false</depositpaid>` (đủ trường)', 'PUT', XML, toXml(booking(r, '42-b-put-xml')), '200, lưu `false` (Q2 b, O-44)', false);
    await write('PATCH /booking/B XML `<booking><depositpaid>false</depositpaid></booking>`', 'PATCH', XML, '<booking><depositpaid>false</depositpaid></booking>', '200, lưu `false` (Q2 b, O-44)', false);
    await write('PUT /booking/B JSON `"depositpaid": "false"` (đủ trường)', 'PUT', J, JSON.stringify(booking(r, '42-b-put-json', { depositpaid: 'false' })), '400, booking giữ nguyên (Q2 d)', true);
    await write('PUT /booking/B JSON `"depositpaid": 0` (đủ trường)', 'PUT', J, JSON.stringify(booking(r, '42-b-put-0', { depositpaid: 0 })), '400, booking giữ nguyên (Q2 d)', true);
    await write('PATCH /booking/B JSON `{"depositpaid":"false"}`', 'PATCH', J, '{"depositpaid":"false"}', '400, booking giữ nguyên (Q2 d)', true);
  });
});

test('BUG-43', async () => {
  await reproduce('BUG-43', 'POST / PUT / PATCH /booking: totalprice bị cắt số lẻ, giá trị không phải số lưu null', async (r) => {
    const dec = await r.createRead('P99', JSON.stringify(booking(r, '43-99-99', { totalprice: 99.99 })));
    r.check('POST `"totalprice": 99.99`', '200, lưu `99.99` (Q2 a)', `${dec.res.status}, body trả về \`${dec.res.json?.booking?.totalprice}\`, GET \`${dec.saved?.totalprice}\``, dec.saved?.totalprice === 99.99);
    const three = await r.createRead('P0005', JSON.stringify(booking(r, '43-0-005', { totalprice: 0.005 })));
    r.check('POST `"totalprice": 0.005` (3 chữ số lẻ)', '400, không tạo booking (Q2 a: tối đa 2 chữ số lẻ)', `${three.res.status}, ${created(three)}, GET \`${three.saved?.totalprice}\``, three.res.status === 400 && !three.id);
    const abc = await r.createRead('Pabc', JSON.stringify(booking(r, '43-abc', { totalprice: 'abc' })));
    r.check('POST `"totalprice": "abc"`', '400, không tạo booking (Q2 b)', `${abc.res.status}, ${created(abc)}, GET \`${abc.saved?.totalprice}\``, abc.res.status === 400 && !abc.id);

    const tr = await r.createRead('Ptrue', JSON.stringify(booking(r, '43-true', { totalprice: true })));
    r.check('POST `"totalprice": true`', '400, không tạo booking (Q2 b)', `${tr.res.status}, ${created(tr)}, GET \`${tr.saved?.totalprice}\``, tr.res.status === 400 && !tr.id);

    const c = await r.createRead('C', JSON.stringify(booking(r, '43-c')));
    if (!c.id) throw new Error('không tạo được booking C');
    await r.mustOwn(c.id);
    const P = `/booking/${c.id}`;
    const write = async (variant: string, method: 'PUT' | 'PATCH', body: string, expected: string, judge: (status: number, price: unknown) => boolean, control = false) => {
      const res = await r.send(method, P, { headers: J, body, auth: true });
      r.guard(res);
      const { b: got } = await r.read(c.id!);
      r.check(variant, expected, `${res.status}, GET totalprice \`${got?.totalprice}\`, lastname \`${got?.lastname}\``, judge(res.status, got?.totalprice), control);
    };
    await write('PUT /booking/C `"totalprice": true` (đủ trường, lastname `43-c-put-true`)', 'PUT', JSON.stringify(booking(r, '43-c-put-true', { totalprice: true })), '400, booking giữ nguyên (Q2 b)', (s, p) => s === 400 && p === 150);
    await write('PUT /booking/C `"totalprice": "150"` (đủ trường, lastname `43-c-put-150`)', 'PUT', JSON.stringify(booking(r, '43-c-put-150', { totalprice: '150' })), '400, booking giữ nguyên (Q2 b)', (s, p) => s === 400 && p === null);
    await write('PUT /booking/C `"totalprice": null` (đủ trường)', 'PUT', JSON.stringify(booking(r, '43-c-put-null', { totalprice: null })), '400, booking không đổi (Q2 b)', (s) => s === 400, true);
    await write('PATCH /booking/C `{"totalprice":10.75}`', 'PATCH', '{"totalprice":10.75}', '200, lưu `10.75` (Q2 a)', (s, p) => s === 200 && p === 10.75);
    await write('PATCH /booking/C `{"totalprice":null}`', 'PATCH', '{"totalprice":null}', '400, booking giữ nguyên (Q1 d, Q2 b)', (s, p) => s === 400 && p !== null);
  });
});

test('BUG-44', async () => {
  await reproduce('BUG-44', 'POST / PATCH /booking: ngày không hợp lệ vẫn 200 và lưu sai (0NaN-aN-aN, ngày bị cuộn, lệch ngày)', async (r) => {
    const cases: [string, string, string][] = [
      ['checkin `"abc"`', 'abc', '2031-01-12'],
      ['checkin `""` (rỗng)', '', '2031-01-12'],
      ['checkin `"2031-02-30"` (ngày không tồn tại)', '2031-02-30', '2031-03-05'],
      ['checkin `"2046-04-31"` (ngày không tồn tại)', '2046-04-31', '2046-05-05'],
      ['checkout `"10000-01-01"` (năm 5 chữ số)', '2031-01-10', '10000-01-01'],
      ['checkin `"10/01/2031"` (DD/MM/YYYY)', '10/01/2031', '2031-01-12'],
      ['checkin `"2031-01-10T01:00:00+07:00"` (có giờ, múi giờ)', '2031-01-10T01:00:00+07:00', '2031-01-12'],
    ];
    let i = 0;
    for (const [label, checkin, checkout] of cases) {
      const x = await r.createRead(`P${++i}`, JSON.stringify(booking(r, `44-post-${i}`, { bookingdates: { checkin, checkout } })));
      const d = x.saved?.bookingdates;
      r.check(`POST ${label}`, '400, không tạo booking, không lưu ngày khác ngày đã gửi (Q3 a, d)', `${x.res.status}, ${created(x)}, lưu checkin \`${d?.checkin}\`, checkout \`${d?.checkout}\``, x.res.status === 400 && !x.id);
    }
    const dd = await r.createRead('D', JSON.stringify(booking(r, '44-d')));
    if (!dd.id) throw new Error('không tạo được booking D');
    await r.mustOwn(dd.id);
    const P = `/booking/${dd.id}`;
    const patch = await r.send('PATCH', P, { headers: J, body: '{"bookingdates":{"checkin":"abc","checkout":"2031-01-12"}}', auth: true });
    r.guard(patch);
    let got = (await r.read(dd.id)).b;
    r.check('PATCH /booking/D `{"bookingdates":{"checkin":"abc","checkout":"2031-01-12"}}`', '400, booking giữ nguyên (Q3 a)', `${patch.status}, GET checkin \`${got?.bookingdates?.checkin}\``, patch.status === 400 && got?.bookingdates?.checkin === '2031-01-10');
    const put = await r.send('PUT', P, { headers: J, body: JSON.stringify(booking(r, '44-d-put', { bookingdates: { checkin: '2031-02-30', checkout: '2031-03-05' } })), auth: true });
    r.guard(put);
    got = (await r.read(dd.id)).b;
    r.check('PUT /booking/D checkin `"2031-02-30"` (đủ trường; cùng thao tác, endpoint chưa có trong known-issues)', '400, booking giữ nguyên (Q3 a)', `${put.status}, GET checkin \`${got?.bookingdates?.checkin}\`, lastname \`${got?.lastname}\``, put.status === 400 && got?.lastname === '44-d');
  });
});

test('BUG-45', async () => {
  await reproduce('BUG-45', 'PATCH /booking/:id: gửi một trường con của bookingdates làm hỏng trường con còn lại', async (r) => {
    const e = await r.createRead('E', JSON.stringify(booking(r, '45-e')));
    if (!e.id) throw new Error('không tạo được booking E');
    await r.mustOwn(e.id);
    const P = `/booking/${e.id}`;
    const step = async (body: string, extra: string, expected: string, judge: (d: any) => boolean, control = false) => {
      const res = await r.send('PATCH', P, { headers: J, body, auth: true });
      r.guard(res);
      const d = (await r.read(e.id!)).b?.bookingdates;
      r.check(`PATCH /booking/E \`${body}\`${extra}`, expected, `${res.status}, body trả về \`${JSON.stringify(res.json?.bookingdates)}\`, GET \`${JSON.stringify(d)}\``, judge(d), control);
    };
    await step('{"bookingdates":{"checkin":"2031-01-11"}}', '', '200; checkin `2031-01-11`, checkout giữ `2031-01-12` (AC-5)', (d) => d?.checkin === '2031-01-11' && d?.checkout === '2031-01-12');
    await step('{"bookingdates":{"checkin":"2031-01-10","checkout":"2031-01-12"}}', ' (đủ 2 trường con, đặt lại)', '200; đúng 2 ngày đã gửi (AC-5)', (d) => d?.checkin === '2031-01-10' && d?.checkout === '2031-01-12', true);
    await step('{"bookingdates":{"checkout":"2031-01-20"}}', ' (chiều ngược lại)', '200; checkout `2031-01-20`, checkin giữ `2031-01-10` (AC-5)', (d) => d?.checkin === '2031-01-10' && d?.checkout === '2031-01-20');
  });
});

/** Date `base` + `days` as CCYY-MM-DD (UTC). */
const day = (base: string, days: number) => new Date(Date.parse(`${base}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

test('BUG-46', async () => {
  await reproduce('BUG-46', 'GET /booking?checkout=: bộ lọc checkout bị đảo chiều (trả booking có checkout ≤ ngày lọc thay vì ≥)', async (r) => {
    const D = '2048-07-15';
    const f = await r.createRead('F', JSON.stringify(booking(r, '46-f', { bookingdates: { checkin: day(D, -5), checkout: D } })));
    if (!f.id) throw new Error('không tạo được booking F');
    for (const [q, want, control] of [[day(D, -1), true, false], [D, true, true], [day(D, 1), false, false]] as const) {
      const { ids } = await r.find(`checkout=${q}`, q);
      const has = ids.includes(f.id);
      r.check(`GET /booking?checkout=${q} (F có checkout ${D})`, `${want ? 'có' : 'không có'} F (AC-3: checkout ≥ ngày lọc)`, `${has ? 'có' : 'không có'} F; mảng ${ids.length} phần tử`, has === want, control);
    }
  });
});

test('BUG-47', async () => {
  await reproduce('BUG-47', 'GET /booking?checkin=: bộ lọc checkin loại booking có checkin bằng đúng ngày lọc (> thay vì ≥)', async (r) => {
    const D = '2048-09-15';
    const g = await r.createRead('G', JSON.stringify(booking(r, '47-g', { bookingdates: { checkin: D, checkout: day(D, 5) } })));
    if (!g.id) throw new Error('không tạo được booking G');
    for (const [q, want, control] of [[D, true, false], [day(D, -1), true, true], [day(D, 1), false, true]] as const) {
      const { ids } = await r.find(`checkin=${q}`, q);
      const has = ids.includes(g.id);
      r.check(`GET /booking?checkin=${q} (G có checkin ${D})`, `${want ? 'có' : 'không có'} G (AC-3: checkin ≥ ngày lọc)`, `${has ? 'có' : 'không có'} G; mảng ${ids.length} phần tử`, has === want, control);
    }
  });
});

test('BUG-48', async () => {
  await reproduce('BUG-48', 'GET /booking: tham số lọc không hợp lệ không bị từ chối (500, hoặc bộ lọc bị bỏ và trả toàn bộ danh sách)', async (r) => {
    const all = await r.find('', 'không lọc');
    const total = all.ids.length;
    const ne = encodeURIComponent(`${r.fn}-khong-ton-tai`);
    const ctl = await r.find(`firstname=${ne}`, 'đối chứng');
    r.check('GET /booking?firstname=<FN>-khong-ton-tai (đối chứng, tên không tồn tại)', '200 `[]` (Q7 a)', `${ctl.res.status}, mảng ${ctl.ids.length} phần tử`, ctl.res.status === 200 && ctl.ids.length === 0, true);
    const err5 = ['checkin=abc', 'checkin=2040-13-45', 'checkout=abc', `firstname=${encodeURIComponent(r.fn)}-a&firstname=${encodeURIComponent(r.fn)}-b`, 'checkin=08/03/2040'];
    for (const q of err5) {
      const res = await r.send('GET', `/booking?${q}`, { headers: { Accept: 'application/json' } });
      const n = Array.isArray(res.json) ? `mảng ${res.json.length} phần tử` : `\`${short(res.text, 40)}\``;
      r.check(`GET /booking?${q}`, '400, không 5xx (Q7 f)', `${res.status} \`${res.ctype}\` ${n}`, res.status === 400);
    }
    for (const q of ['firstname[$ne]=x', `firstname[$eq]=${ne}`, 'lastname[$gt]=zzzz', 'checkin[$gt]=2046-01-01']) {
      const { res, ids } = await r.find(q, q);
      r.check(`GET /booking?${q}`, '400, không trả toàn bộ danh sách (Q7 f)', `${res.status}, mảng ${ids.length} phần tử (GET /booking không lọc: ${total})`, res.status === 400);
    }
  });
});

test('BUG-49', async () => {
  await reproduce('BUG-49', 'POST / GET /booking: Accept không hỗ trợ trả lỗi (418 / lỗi nội bộ) nhưng POST vẫn tạo booking', async (r) => {
    const h = await r.createRead('H', JSON.stringify(booking(r, '49-h')));
    if (!h.id) throw new Error('không tạo được booking H');
    for (const [accept, ln] of [['text/plain', '49-post-tp'], ['application/x-www-form-urlencoded', '49-post-ue']]) {
      // Sent twice, like a client that retries after an error (L14): each try may leave a booking the client cannot see.
      const res = await r.send('POST', '/booking', { headers: { 'Content-Type': 'application/json', Accept: accept }, body: JSON.stringify(booking(r, ln)) });
      const retry = await r.send('POST', '/booking', { headers: { 'Content-Type': 'application/json', Accept: accept }, body: JSON.stringify(booking(r, ln)) });
      const { ids } = await r.find(`firstname=${encodeURIComponent(r.fn)}&lastname=${ln}`, ln);
      ids.forEach((id, k) => r.register(id, `ẩn-${accept === 'text/plain' ? 'tp' : 'ue'}-${k + 1}`));
      r.check(`POST /booking \`Accept: ${accept}\` (lastname \`${ln}\`), gửi 2 lần như client thử lại`, '406, không tạo booking (Q9 a)', `lần 1: ${resLine(res)}; lần 2: ${retry.status}; tìm theo tên: ${ids.length} booking`, res.status === 406 && ids.length === 0);
    }
    for (const accept of ['text/plain', 'application/x-www-form-urlencoded']) {
      const res = await r.send('GET', `/booking/${h.id}`, { headers: { Accept: accept } });
      r.check(`GET /booking/H \`Accept: ${accept}\``, '406, không lộ lỗi nội bộ (Q9 a)', resLine(res), res.status === 406 && !/is not a function/.test(res.text));
    }
    // Same response-format step on the write endpoints (L10): not in known-issues yet.
    await r.mustOwn(h.id);
    const put = await r.send('PUT', `/booking/${h.id}`, { headers: { 'Content-Type': 'application/json', Accept: 'text/plain' }, body: JSON.stringify(booking(r, '49-h-put-tp')), auth: true });
    let got = (await r.read(h.id)).b;
    if (!r.isOwn(got)) throw new Error('H không còn là booking của lần chạy: dừng');
    r.check('PUT /booking/H `Accept: text/plain` (lastname mới `49-h-put-tp`)', '406, booking không đổi (Q9 a: không sửa gì)', `${resLine(put)}; GET lastname \`${got?.lastname}\``, put.status === 406 && got?.lastname === '49-h');
    const patch = await r.send('PATCH', `/booking/${h.id}`, { headers: { 'Content-Type': 'application/json', Accept: 'text/plain' }, body: '{"lastname":"49-h-patch-tp"}', auth: true });
    got = (await r.read(h.id)).b;
    r.check('PATCH /booking/H `Accept: text/plain` `{"lastname":"49-h-patch-tp"}`', '406, booking không đổi (Q9 a)', `${resLine(patch)}; GET lastname \`${got?.lastname}\``, patch.status === 406 && got?.lastname !== '49-h-patch-tp');
    // DELETE answers a fixed text/plain `Created`: only check that the status matches what happened (error ⇔ not deleted).
    const k = await r.createRead('K', JSON.stringify(booking(r, '49-k')));
    if (!k.id) throw new Error('không tạo được booking K');
    await r.mustOwn(k.id);
    const del = await r.send('DELETE', `/booking/${k.id}`, { headers: { Accept: 'application/x-www-form-urlencoded' }, auth: true });
    const after = await r.read(k.id);
    const gone = after.status === 404;
    if (gone) r.deleted++;
    r.check('DELETE /booking/K `Accept: application/x-www-form-urlencoded`', 'mã trả về khớp việc đã làm: 2xx và đã xóa, hoặc 406 và chưa xóa (Q9 a)', `${resLine(del)}; GET sau đó ${after.status}`, (del.status < 300 && gone) || (del.status === 406 && !gone), true);
  });
});

test('BUG-50', async () => {
  await reproduce('BUG-50', 'POST / GET / PUT /booking với Accept: application/xml: phản hồi XML có Content-Type text/html', async (r) => {
    const XA = { 'Content-Type': 'application/json', Accept: 'application/xml' };
    const isXml = (ct: string) => /^(application|text)\/xml/.test(ct);
    const post = await r.send('POST', '/booking', { headers: XA, body: JSON.stringify(booking(r, '50-x')) });
    const id = Number(/<bookingid>(\d+)<\/bookingid>/.exec(post.text)?.[1]) || undefined;
    r.register(id, 'X');
    r.check('POST /booking `Accept: application/xml`', 'Content-Type `application/xml` hoặc `text/xml` (AC-8)', `${post.status} \`${post.ctype}\`, body bắt đầu \`${short(post.text, 30)}\``, isXml(post.ctype));
    if (!id) throw new Error('không đọc được bookingid từ phản hồi XML');
    await r.mustOwn(id);
    const json = r.calls[r.calls.length - 1];
    r.check('GET /booking/X `Accept: application/json` (đối chứng)', 'Content-Type `application/json` (AC-8)', `${json.status} \`${json.ctype}\``, /^application\/json/.test(json.ctype), true);
    const get = await r.send('GET', `/booking/${id}`, { headers: { Accept: 'application/xml' } });
    r.check('GET /booking/X `Accept: application/xml`', 'Content-Type XML (AC-8)', `${get.status} \`${get.ctype}\``, isXml(get.ctype));
    const put = await r.send('PUT', `/booking/${id}`, { headers: XA, body: JSON.stringify(booking(r, '50-x-put')), auth: true });
    r.check('PUT /booking/X `Accept: application/xml`', 'Content-Type XML (AC-8)', `${put.status} \`${put.ctype}\``, isXml(put.ctype));
    await r.mustOwn(id);
    const patch = await r.send('PATCH', `/booking/${id}`, { headers: XA, body: '{"additionalneeds":"Dinner"}', auth: true });
    r.check('PATCH /booking/X `Accept: application/xml` (cùng thao tác, endpoint chưa có trong known-issues)', 'Content-Type XML (AC-8)', `${patch.status} \`${patch.ctype}\``, isXml(patch.ctype));
  });
});

// ======================================================================================
// Batch B: BUG-51 → BUG-60
// ======================================================================================

const enc = encodeURIComponent;
/** Booking without one key (PUT that leaves out a field). */
const without = (b: Record<string, unknown>, key: string) => { const c = { ...b }; delete c[key]; return c; };
/** Exact owner for a request that carries an id (BUG-51, Q12): firstname of the run AND the lastname given at creation. */
async function exactOwner(r: Run, id: number, lastname: string) {
  const { b } = await r.read(id);
  return !!b && b.firstname === r.fn && b.lastname === lastname;
}
/** DELETE an id until GET answers 404 (BUG-51: one id, several records); GET + owner match before every DELETE. */
async function drain(r: Run, id: number, max = 4) {
  let n = 0;
  for (let k = 0; k < max; k++) {
    const { status, b } = await r.read(id);
    if (status === 404) return { n, gone: true };
    if (!r.isOwn(b)) return { n, gone: false };
    const del = await r.send('DELETE', `/booking/${id}`, { auth: true, skipOwner: true });
    if (del.status !== 201) return { n, gone: false };
    n++;
    r.deleted++;
  }
  return { n, gone: false };
}
/** Value as JSON in a code span (keeps leading / trailing spaces visible). */
const q = (v: unknown) => `\`${v === undefined ? '(không có)' : JSON.stringify(v)}\``;

test('BUG-51', async () => {
  await reproduce('BUG-51', 'PUT / PATCH /booking/:id: "bookingid" trong body chuyển booking sang id khác (405, X mất, id Y thành 2 bản ghi)', async (r) => {
    for (const m of ['PUT', 'PATCH'] as const) {
      const k = m === 'PUT' ? '1' : '2', s = m.toLowerCase();
      const xLn = `51-${s}-x`, yLn = `51-${s}-y`, newLn = `51-${s}-x-moi`;
      const x = await r.createRead(`X${k}`, JSON.stringify(booking(r, xLn)));
      const y = await r.createRead(`Y${k}`, JSON.stringify(booking(r, yLn, { totalprice: 222, additionalneeds: 'Lunch' })));
      if (!x.id || !y.id) throw new Error('không tạo được X / Y');
      if (m === 'PUT') {
        // Control: the same key in a POST body is ignored (O-15). Y is ours, checked right before (Q12, L17).
        await safeWindow();
        if (!(await exactOwner(r, y.id, yLn))) throw new Error('Y1 không còn đúng của lần chạy: KHÔNG gửi bookingid, dừng (Q12, L17)');
        const post = await r.send('POST', '/booking', { headers: J, body: JSON.stringify({ bookingid: y.id, ...booking(r, '51-post') }) });
        r.register(post.json?.bookingid, 'P');
        const gy = await r.read(y.id);
        r.check('POST /booking body có `"bookingid": Y1` (đối chứng: cùng khóa ở `POST`)', '200, id mới khác Y1, Y1 không đổi (O-15)', `${post.status}, id mới ${post.json?.bookingid === y.id ? 'TRÙNG Y1' : 'khác Y1'}; GET Y1 lastname \`${gy.b?.lastname}\``, post.status === 200 && !!post.json?.bookingid && post.json.bookingid !== y.id && gy.b?.lastname === yLn, true);
      }
      await safeWindow();
      if (!(await exactOwner(r, x.id, xLn)) || !(await exactOwner(r, y.id, yLn))) throw new Error(`X${k} / Y${k} không còn đúng của lần chạy ngay trước request có bookingid: KHÔNG gửi, dừng (Q12, L17)`);
      const body = m === 'PUT' ? JSON.stringify({ bookingid: y.id, ...booking(r, newLn) }) : JSON.stringify({ bookingid: y.id, lastname: newLn });
      const res = await r.send(m, `/booking/${x.id}`, { headers: J, body, auth: true });
      r.guard(res);
      r.check(`${m} /booking/X${k} body có \`"bookingid": Y${k}\` (Y${k} cũng của lần chạy), lastname mới \`${newLn}\``, '200, bỏ qua `bookingid` như `POST` (O-15; AC-4 / AC-5)', resLine(res), res.status === 200);
      const gx = await r.read(x.id);
      r.check(`GET /booking/X${k} sau ${m}`, `200, X${k} giữ id, lastname \`${newLn}\` (AC-4 / AC-5)`, `${gx.status}${gx.b ? `, lastname \`${gx.b.lastname}\`` : ''}`, gx.status === 200 && gx.b?.lastname === newLn);
      const gy = await r.read(y.id);
      const fNew = await r.find(`firstname=${enc(r.fn)}&lastname=${newLn}`, newLn);
      const fOld = await r.find(`firstname=${enc(r.fn)}&lastname=${yLn}`, yLn);
      const lab = (ids: number[]) => (ids.length ? ids.map((id) => r.labels.get(id) ?? 'id khác').join(', ') : '(không có)');
      r.check(`Y${k} sau ${m}: GET /booking/Y${k}, tìm theo lastname mới \`${newLn}\` và lastname cũ của Y${k} \`${yLn}\``, `Y${k} không đổi (lastname \`${yLn}\`, giá 222); tìm \`${newLn}\` → X${k}; tìm \`${yLn}\` → Y${k}`, `GET Y${k} ${gy.status}, lastname \`${gy.b?.lastname}\`, giá ${gy.b?.totalprice}; tìm \`${newLn}\` → ${lab(fNew.ids)}; tìm \`${yLn}\` → ${lab(fOld.ids)}`, gy.b?.lastname === yLn && gy.b?.totalprice === 222 && fNew.ids.length === 1 && fNew.ids[0] === x.id);
      const d = await drain(r, y.id);
      r.check(`Dọn Y${k}: GET kiểm chủ sở hữu → DELETE, lặp tới khi GET Y${k} trả 404`, '1 lần DELETE (Y là 1 booking)', `${d.n} lần DELETE 201 mới hết (GET ${d.gone ? '404' : 'vẫn 200'})`, d.n === 1);
    }
  }, ['Id trong body chỉ là id của **booking do chính lần chạy tạo** (X, Y); ngay trước mỗi request có `bookingid`: chờ qua cửa sổ đặt lại, rồi `GET` X và Y kiểm đúng `firstname` + `lastname` của lần chạy, sai thì không gửi (Q12, L17). Không bao giờ gửi id của người khác.']);
});

test('BUG-52', async () => {
  await reproduce('BUG-52', 'PUT / PATCH / DELETE /booking/:id với id đã xóa trả 405 Method Not Allowed thay vì 404', async (r) => {
    const x = await r.createRead('X', JSON.stringify(booking(r, '52-x')));
    if (!x.id) throw new Error('không tạo được booking X');
    const P = `/booking/${x.id}`;
    await r.mustOwn(x.id);
    const del = await r.send('DELETE', P, { auth: true });
    const g0 = await r.read(x.id);
    if (del.status === 201 && g0.status === 404) r.deleted++;
    r.check('DELETE /booking/X lần 1, rồi GET /booking/X (đối chứng)', 'DELETE 201, GET 404 `Not Found` (Q6, AC-2)', `DELETE ${del.status}, GET ${g0.status}`, del.status === 201 && g0.status === 404, true);
    const tries: [string, string | undefined, Record<string, string> | undefined, string][] = [
      ['DELETE', undefined, undefined, ' lần 2'],
      ['PUT', JSON.stringify(booking(r, '52-x-put')), J, ' (body đủ trường, lastname `52-x-put`)'],
      ['PATCH', '{"totalprice":1}', J, ' `{"totalprice":1}`'],
    ];
    for (const [m, body, headers, extra] of tries) {
      const before = await r.read(x.id);
      if (before.status !== 404) throw new Error('id X không còn 404 ngay trước request ghi (dữ liệu bị đặt lại?): dừng, không ghi (L17)');
      const res = await r.send(m, P, { headers, body, auth: true, skipOwner: true });
      r.check(`${m} /booking/X (X đã xóa, GET X vừa trả 404)${extra}`, '404 `Not Found` (Q5)', resLine(res), res.status === 404);
    }
    const after = await r.read(x.id);
    const f = await r.find(`firstname=${enc(r.fn)}`, 'sau');
    r.check('GET /booking/X và tìm theo firstname `<FN>` sau 3 request', 'GET 404; không có booking nào (X không sống lại, `PUT` không tạo mới)', `GET ${after.status}; tìm thấy ${f.ids.length} booking`, after.status === 404 && f.ids.length === 0, true);
  }, ['Chỉ dùng id **của chính lần chạy** vừa xóa, `GET` trả 404 ngay trước mỗi request ghi. Id không bao giờ tồn tại (`999999999`, `0`, `-1`, `abc`) **không** gửi lại ở đây (L17: không ghi vào id không do mình tạo); biến thể đó có ở lần chạy chính thức TC-065.']);
});

test('BUG-53', async () => {
  await reproduce('BUG-53', 'PUT /booking/:id: bỏ additionalneeds thì giá trị cũ vẫn giữ (PUT không thay toàn bộ)', async (r) => {
    const x = await r.createRead('X', JSON.stringify(booking(r, '53-x')));
    if (!x.id) throw new Error('không tạo được booking X');
    const P = `/booking/${x.id}`;
    await r.mustOwn(x.id);
    const put = async (label: string, headers: Record<string, string>, body: string, ln: string) => {
      const res = await r.send('PUT', P, { headers, body, auth: true });
      r.guard(res);
      const g = (await r.read(x.id!)).b;
      const a = g?.additionalneeds;
      r.check(`PUT /booking/X ${label} (X đang có \`additionalneeds\` \`Breakfast\`)`, '200; không còn `additionalneeds` (không có khóa, `null` hoặc `""`) (Q8, AC-4)', `${res.status}; GET lastname \`${g?.lastname}\`, additionalneeds ${q(a)}`, res.status === 200 && g?.lastname === ln && (a === undefined || a === null || a === ''));
      if (g && a !== 'Breakfast') r.guard(await r.send('PATCH', P, { headers: J, body: '{"additionalneeds":"Breakfast"}', auth: true }));
    };
    await put('JSON bỏ khóa `additionalneeds` (lastname `53-put-bo`)', J, JSON.stringify(without(booking(r, '53-put-bo'), 'additionalneeds')), '53-put-bo');
    await put('JSON `"additionalneeds": null` (lastname `53-put-null`)', J, JSON.stringify(booking(r, '53-put-null', { additionalneeds: null })), '53-put-null');
    await put('urlencoded bỏ `additionalneeds` (lastname `53-put-ue`; định dạng khác)', UE, toForm(without(booking(r, '53-put-ue'), 'additionalneeds')), '53-put-ue');
    const pt = await r.send('PATCH', P, { headers: J, body: '{"totalprice":200}', auth: true });
    r.guard(pt);
    const g = (await r.read(x.id)).b;
    r.check('PATCH /booking/X `{"totalprice":200}` (đối chứng: `PATCH` giữ trường không gửi)', '200; giá 200, `additionalneeds` giữ `Breakfast` (AC-5)', `${pt.status}; GET giá ${g?.totalprice}, additionalneeds ${q(g?.additionalneeds)}`, pt.status === 200 && g?.totalprice === 200 && g?.additionalneeds === 'Breakfast', true);
  });
});

test('BUG-54', async () => {
  await reproduce('BUG-54', 'GET / PUT / PATCH / DELETE /booking/:id: id sai định dạng được hiểu theo phần số đứng đầu', async (r) => {
    const x = await r.createRead('X', JSON.stringify(booking(r, '54-x')));
    if (!x.id) throw new Error('không tạo được booking X');
    const id = x.id;
    r.check('GET /booking/X (id đúng, đối chứng)', '200, booking X (AC-2)', `${r.calls[r.calls.length - 1].status}, lastname \`${x.saved?.lastname}\``, x.saved?.lastname === '54-x', true);
    // Only forms whose leading number is OUR id (no hex / exponent forms that could point to another id, L17).
    for (const [form, label] of [[`${id}.9`, 'X.9'], [`${id}abc`, 'Xabc'], [`00${id}`, '00X'], [`${id}.5`, 'X.5']]) {
      const res = await r.send('GET', `/booking/${form}`, { headers: { Accept: 'application/json' } });
      r.check(`GET /booking/${label}`, '404 `Not Found`, không trả booking X (HITL #1; knowledge-base SD-102)', `${res.status}${res.json?.lastname ? `, trả booking X (lastname \`${res.json.lastname}\`)` : `, \`${short(res.text, 30)}\``}`, res.status === 404);
    }
    const write = async (m: string, form: string, label: string, body: string | undefined) => {
      const before = await r.mustOwn(id);
      const res = await r.send(m, `/booking/${form}`, { headers: body ? J : undefined, body, auth: true });
      r.guard(res);
      const g = await r.read(id);
      if (m === 'DELETE' && g.status === 404) r.deleted++;
      r.check(`${m} /booking/${label}${body ? ` \`${short(mask(r, body), 40)}\`` : ''}`, '404, booking X không đổi (HITL #1; knowledge-base SD-102)', `${res.status}; GET /booking/X ${g.status}${g.b ? `, lastname \`${g.b.lastname}\`, giá ${g.b.totalprice}` : ''}`, res.status === 404 && JSON.stringify(g.b) === JSON.stringify(before));
    };
    await write('PUT', `00${id}`, '00X', JSON.stringify(booking(r, '54-put-00x', { totalprice: 275 })));
    await write('PATCH', `${id}abc`, 'Xabc', '{"totalprice":999}');
    await write('DELETE', `${id}.9`, 'X.9', undefined);
  }, ['Chỉ thử dạng id có phần số đứng đầu **là id của chính lần chạy** (`X.9`, `Xabc`, `00X`, `X.5`); không thử dạng có thể trỏ sang id khác (`0x…`, `Xe2`), L17.']);
});

test('BUG-55', async () => {
  await reproduce('BUG-55', 'POST / PATCH /booking: trường chuỗi nhận rỗng / chỉ khoảng trắng / null / sai kiểu', async (r) => {
    const post = async (label: string, body: Record<string, unknown>, field: string, n: number, ownLn?: string) => {
      if (ownLn) r.ownLastnames.add(ownLn);
      const res = await r.send('POST', '/booking', { headers: J, body: JSON.stringify(body) });
      r.register(res.json?.bookingid, `P${n}`);
      const b = res.json?.booking;
      r.check(`POST ${label}`, `400, không tạo booking (Q1 ${field === 'additionalneeds' ? 'f' : 'c'})`, `${res.status}, ${res.json?.bookingid ? 'booking được tạo' : 'không tạo booking'}${b ? `, lưu ${field} = ${q(b[field])}` : ''}`, res.status === 400 && !res.json?.bookingid);
    };
    await post('`"firstname": ""`', booking(r, `${r.fn}-55-fn-rong`, { firstname: '' }), 'firstname', 1, `${r.fn}-55-fn-rong`);
    await post('`"lastname": "   "` (3 khoảng trắng)', booking(r, '   '), 'lastname', 2);
    await post('`"additionalneeds": 42` (số)', booking(r, '55-addl-so', { additionalneeds: 42 }), 'additionalneeds', 3);
    await post('`"additionalneeds": {"a":1}` (object)', booking(r, '55-addl-object', { additionalneeds: { a: 1 } }), 'additionalneeds', 4);
    await post('`"additionalneeds": false` (boolean)', booking(r, '55-addl-boolean', { additionalneeds: false }), 'additionalneeds', 5);

    const xLn = `${r.fn}-55-x`;
    r.ownLastnames.add(xLn);
    const xr = await r.send('POST', '/booking', { headers: J, body: JSON.stringify(booking(r, xLn)) });
    const id: number | undefined = xr.json?.bookingid;
    r.register(id, 'X');
    if (!id) throw new Error('không tạo được booking X');
    const P = `/booking/${id}`;
    const orig = await r.mustOwn(id);
    const write = async (m: 'PATCH' | 'PUT', body: string, field: string, src: string, extra = '') => {
      const res = await r.send(m, P, { headers: J, body, auth: true });
      r.guard(res);
      const g = (await r.read(id)).b;
      r.check(`${m} /booking/X \`${short(mask(r, body), 60)}\`${extra}`, `400, booking giữ nguyên (${src})`, `${res.status}; GET ${field} = ${q(g?.[field])}`, res.status === 400 && JSON.stringify(g?.[field]) === JSON.stringify(orig[field]));
      if (g && (g.firstname !== r.fn || g.lastname !== xLn)) r.guard(await r.send('PATCH', P, { headers: J, body: JSON.stringify({ firstname: r.fn, lastname: xLn }), auth: true }));
    };
    await write('PATCH', '{"firstname":null}', 'firstname', 'Q1 d');
    await write('PATCH', '{"lastname":""}', 'lastname', 'Q1 d');
    await write('PATCH', '{"firstname":"   "}', 'firstname', 'Q1 c, d');
    await write('PATCH', '{"additionalneeds":42}', 'additionalneeds', 'Q1 f', ' (cùng thao tác ở `PATCH`)');
    await write('PUT', JSON.stringify(booking(r, '')), 'lastname', 'Q1 c', ' (`"lastname": ""`, đủ trường; cùng thao tác ở `PUT`)');
  });
});

test('BUG-56', async () => {
  await reproduce('BUG-56', 'POST / PUT /booking: checkout trước hoặc bằng checkin vẫn được nhận (200)', async (r) => {
    let n = 0;
    for (const [label, checkin, checkout] of [['trước', '2031-01-12', '2031-01-10'], ['bằng', '2031-01-10', '2031-01-10']]) {
      const res = await r.send('POST', '/booking', { headers: J, body: JSON.stringify(booking(r, `56-${label === 'trước' ? 'truoc' : 'bang'}`, { bookingdates: { checkin, checkout } })) });
      r.register(res.json?.bookingid, `P${++n}`);
      r.check(`POST checkin \`${checkin}\`, checkout \`${checkout}\` (checkout ${label} checkin)`, '400, không tạo booking (Q3 b)', `${res.status}, ${res.json?.bookingid ? `booking được tạo, lưu ${q(res.json.booking?.bookingdates)}` : 'không tạo booking'}`, res.status === 400 && !res.json?.bookingid);
    }
    const xr = await r.send('POST', '/booking', { headers: J, body: JSON.stringify(booking(r, '56-x')) });
    const id: number | undefined = xr.json?.bookingid;
    r.register(id, 'X');
    r.check('POST checkin `2031-01-10`, checkout `2031-01-12` (đối chứng: 2 đêm)', '200, tạo booking (Q3 b)', `${xr.status}, ${id ? 'booking được tạo' : 'không tạo'}`, xr.status === 200 && !!id, true);
    if (!id) throw new Error('không tạo được booking X');
    const P = `/booking/${id}`;
    let cur = await r.mustOwn(id);
    const write = async (m: 'PUT' | 'PATCH', body: string, label: string, extra = '') => {
      const res = await r.send(m, P, { headers: J, body, auth: true });
      r.guard(res);
      const g = (await r.read(id)).b;
      r.check(`${m} /booking/X ${label}${extra}`, '400, booking giữ nguyên (Q3 b)', `${res.status}; GET lastname \`${g?.lastname}\`, ngày ${q(g?.bookingdates)}`, res.status === 400 && JSON.stringify(g) === JSON.stringify(cur));
      if (!r.isOwn(g)) throw new Error('X không còn của lần chạy: dừng');
      cur = g;
    };
    await write('PUT', JSON.stringify(booking(r, '56-x-put-truoc', { bookingdates: { checkin: '2032-02-05', checkout: '2032-02-01' } })), 'checkin `2032-02-05`, checkout `2032-02-01` (trước; đủ trường)');
    await write('PUT', JSON.stringify(booking(r, '56-x-put-bang', { bookingdates: { checkin: '2032-02-01', checkout: '2032-02-01' } })), 'checkin = checkout `2032-02-01` (bằng; đủ trường)');
    await write('PATCH', '{"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"}}', '`{"bookingdates":{"checkin":"2031-01-20","checkout":"2031-01-15"}}` (trước)', ' (cùng thao tác ở `PATCH`)');
  });
});

test('BUG-57', async () => {
  await reproduce('BUG-57', 'POST /booking: giá âm được nhận (200) và lưu', async (r) => {
    let n = 0;
    for (const v of [-1, -100]) {
      const res = await r.send('POST', '/booking', { headers: J, body: JSON.stringify(booking(r, `57-am${-v}`, { totalprice: v })) });
      r.register(res.json?.bookingid, `P${++n}`);
      r.check(`POST \`"totalprice": ${v}\``, '400, không tạo booking (Q2 c)', `${res.status}, ${res.json?.bookingid ? `booking được tạo, lưu \`${res.json.booking?.totalprice}\`` : 'không tạo booking'}`, res.status === 400 && !res.json?.bookingid);
    }
    const x = await r.createRead('X', JSON.stringify(booking(r, '57-x', { totalprice: 0 })));
    r.check('POST `"totalprice": 0` (đối chứng: 0 hợp lệ)', '200, lưu `0` (Q2 c)', `${x.res.status}, GET giá \`${x.saved?.totalprice}\``, x.res.status === 200 && x.saved?.totalprice === 0, true);
    if (!x.id) throw new Error('không tạo được booking X');
    const P = `/booking/${x.id}`;
    let cur = await r.mustOwn(x.id);
    const write = async (m: 'PUT' | 'PATCH', body: string, label: string) => {
      const res = await r.send(m, P, { headers: J, body, auth: true });
      r.guard(res);
      const g = (await r.read(x.id!)).b;
      r.check(`${m} /booking/X ${label} (cùng thao tác ở \`${m}\`)`, '400, booking giữ nguyên (Q2 c)', `${res.status}; GET giá \`${g?.totalprice}\`, lastname \`${g?.lastname}\``, res.status === 400 && JSON.stringify(g) === JSON.stringify(cur));
      if (!r.isOwn(g)) throw new Error('X không còn của lần chạy: dừng');
      cur = g;
    };
    await write('PUT', JSON.stringify(booking(r, '57-x-put', { totalprice: -100 })), '`"totalprice": -100` (đủ trường, lastname `57-x-put`)');
    await write('PATCH', '{"totalprice":-1}', '`{"totalprice":-1}`');
  });
});

test('BUG-58', async () => {
  await reproduce('BUG-58', 'POST /booking: thiếu / sai Content-Type hoặc body rỗng trả 500 thay vì 415 / 400', async (r) => {
    const A = { Accept: 'application/json' };
    const variants: [string, Record<string, string>, string, number][] = [
      ['không có header `Content-Type`, body JSON', A, JSON.stringify(booking(r, '58-khong-ct')), 415],
      ['`Content-Type: text/plain`, body JSON', { ...A, 'Content-Type': 'text/plain' }, JSON.stringify(booking(r, '58-text-plain')), 415],
      ['`Content-Type: application/xml`, body XML', { ...A, 'Content-Type': 'application/xml' }, toXml(booking(r, '58-app-xml')), 415],
      ['`Content-Type: application/json`, body rỗng (0 byte)', { ...A, 'Content-Type': 'application/json' }, '', 400],
    ];
    for (const [label, headers, body, want] of variants) {
      const res = await r.sendRaw('POST', '/booking', { headers, body });
      r.register(res.json?.bookingid, `tạo ngoài ý muốn (${label})`);
      r.check(`POST /booking ${label}`, `${want}, không 5xx (Q9 b)`, resLine(res), res.status === want);
    }
    const bad = await r.sendRaw('POST', '/booking', { headers: { ...A, 'Content-Type': 'application/json' }, body: '{"firstname":' });
    r.check('POST /booking `Content-Type: application/json`, body JSON hỏng `{"firstname":` (đối chứng)', '400 `Bad Request` (O-08)', resLine(bad), bad.status === 400, true);
    const f = await r.find(`firstname=${enc(r.fn)}`, 'sau 5 POST');
    f.ids.forEach((id) => r.register(id, `tạo ngoài ý muốn #${id}`));
    r.check('Tìm theo firstname `<FN>` sau 5 request', 'không có booking nào (Q9 b: không tạo)', `${f.ids.length} booking`, f.ids.length === 0, true);
    // Same body-reading layer on the write endpoints (L10): not in known-issues yet.
    const x = await r.createRead('X', JSON.stringify(booking(r, '58-x')));
    if (!x.id) throw new Error('không tạo được booking X');
    let cur = await r.mustOwn(x.id);
    for (const [m, body] of [['PUT', JSON.stringify(booking(r, '58-x-put'))], ['PATCH', '{"lastname":"58-x-patch"}']]) {
      const res = await r.sendRaw(m, `/booking/${x.id}`, { headers: A, body, auth: true });
      const g = (await r.read(x.id)).b;
      r.check(`${m} /booking/X không có header \`Content-Type\`, body JSON (cùng thao tác ở \`${m}\`)`, '415, không 5xx, booking giữ nguyên (Q9 b)', `${resLine(res)}; GET lastname \`${g?.lastname}\``, res.status === 415 && JSON.stringify(g) === JSON.stringify(cur));
      if (!r.isOwn(g)) throw new Error('X không còn của lần chạy: dừng');
      cur = g;
    }
  }, ['Request của bug này (dòng "gửi thô") **viết tay trên socket TLS**: đi ra **đúng** các header trong bảng, không thư viện nào tự thêm `Content-Type` (APIRequestContext tự thêm cho body chuỗi; bộ test dùng `node:https`). Bằng tay: `curl -H "Content-Type:"` để bỏ header curl tự thêm.']);
});

test('BUG-59', async () => {
  await reproduce('BUG-59', 'POST /booking: server cắt khoảng trắng đầu cuối của firstname / lastname khi lưu', async (r) => {
    const pad = '  59-Pad  ';
    const x = await r.createRead('X', JSON.stringify(booking(r, pad, { additionalneeds: '  Pad  ' })));
    if (!x.id) throw new Error('không tạo được booking X');
    r.check(`POST \`"lastname": ${JSON.stringify(pad)}\` (2 khoảng trắng mỗi đầu, ${pad.length} ký tự)`, `200; lưu nguyên văn ${q(pad)} ở body trả về và GET (AC-1, Q1 e)`, `${x.res.status}; body trả về ${q(x.res.json?.booking?.lastname)}, GET ${q(x.saved?.lastname)} (${String(x.saved?.lastname ?? '').length} ký tự)`, x.res.json?.booking?.lastname === pad && x.saved?.lastname === pad);
    r.check('Cùng request: `"additionalneeds": "  Pad  "` (đối chứng)', 'lưu nguyên văn `"  Pad  "` (AC-1)', `GET ${q(x.saved?.additionalneeds)}`, x.saved?.additionalneeds === '  Pad  ', true);
    const fLn = `${r.fn}-59-fn`;
    r.ownLastnames.add(fLn);
    const f = await r.createRead('F', JSON.stringify(booking(r, fLn, { firstname: `  ${r.fn}  ` })));
    r.check('POST `"firstname": "  <FN>  "` (2 khoảng trắng mỗi đầu)', '200; lưu nguyên văn `"  <FN>  "` (AC-1, Q1 e)', `${f.res.status}; GET ${q(f.saved?.firstname)}`, f.saved?.firstname === `  ${r.fn}  `);
    await r.mustOwn(x.id);
    for (const [m, body, want] of [['PUT', JSON.stringify(booking(r, '  59-put  ')), '  59-put  '], ['PATCH', '{"lastname":"  59-patch  "}', '  59-patch  ']] as const) {
      const res = await r.send(m, `/booking/${x.id}`, { headers: J, body, auth: true });
      r.guard(res);
      const g = (await r.read(x.id)).b;
      // `PATCH` does not trim: it is the control (correct behaviour), not a bug variant that "does not reproduce".
      const note = m === 'PATCH' ? 'đối chứng: `PATCH` không cắt' : `cùng thao tác ở \`${m}\``;
      r.check(`${m} /booking/X \`"lastname": ${JSON.stringify(want)}\` (${note})`, `200; lưu nguyên văn ${q(want)} (AC-4 / AC-5, Q1 e)`, `${res.status}; GET ${q(g?.lastname)}`, res.status === 200 && g?.lastname === want, m === 'PATCH');
      if (!r.isOwn(g)) throw new Error('X không còn của lần chạy: dừng');
    }
  }, ['Giá trị có khoảng trắng đầu cuối ghi trong dấu nháy kép `"…"` để thấy rõ khoảng trắng.']);
});

test('BUG-60', async () => {
  await reproduce('BUG-60', 'GET / POST / PUT / PATCH /booking: không gửi Accept trả 418 / 500 thay vì 200 JSON, mà POST / PUT / PATCH vẫn ghi dữ liệu', async (r) => {
    const h = await r.createRead('H', JSON.stringify(booking(r, '60-h')));
    if (!h.id) throw new Error('không tạo được booking H');
    const P = `/booking/${h.id}`;
    const isJson = (res: Res) => res.status === 200 && /^application\/json/.test(res.ctype);
    const g1 = await r.sendRaw('GET', P);
    r.check('GET /booking/H **không** gửi `Accept`', '200 JSON booking H, như `Accept: */*` (Q13; RFC 9110 mục 12.5.1)', resLine(g1), isJson(g1) && g1.json?.lastname === '60-h');
    const g2 = await r.sendRaw('GET', P, { headers: { Accept: '*/*' } });
    r.check('GET /booking/H `Accept: */*` (đối chứng)', '200 JSON booking H (Q13)', resLine(g2), isJson(g2) && g2.json?.lastname === '60-h', true);
    // Sent twice, like a client that retries after an error (L14).
    const CT = { 'Content-Type': 'application/json' };
    const p1 = await r.sendRaw('POST', '/booking', { headers: CT, body: JSON.stringify(booking(r, '60-post')) });
    const p2 = await r.sendRaw('POST', '/booking', { headers: CT, body: JSON.stringify(booking(r, '60-post')) });
    [p1, p2].forEach((p, i) => r.register(p.json?.bookingid, `P${i + 1}`));
    const { ids } = await r.find(`firstname=${enc(r.fn)}&lastname=60-post`, '60-post');
    ids.forEach((id, k) => r.register(id, `ẩn-${k + 1}`));
    r.check('POST /booking **không** gửi `Accept` (lastname `60-post`), gửi 2 lần như client thử lại', '200 JSON có `bookingid` mỗi lần; báo lỗi thì không tạo (Q13)', `lần 1: ${resLine(p1)}; lần 2: ${p2.status}; tìm theo tên: ${ids.length} booking`, isJson(p1) && !!p1.json?.bookingid && isJson(p2));
    for (const [m, body, ln] of [['PUT', JSON.stringify(booking(r, '60-h-put')), '60-h-put'], ['PATCH', '{"lastname":"60-h-patch"}', '60-h-patch']]) {
      const before = await r.mustOwn(h.id);
      const res = await r.sendRaw(m, P, { headers: CT, body, auth: true });
      const g = (await r.read(h.id)).b;
      r.check(`${m} /booking/H **không** gửi \`Accept\` (lastname mới \`${ln}\`)`, '200 JSON booking đã sửa; báo lỗi thì không sửa (Q13)', `${resLine(res)}; GET lastname \`${g?.lastname}\``, isJson(res) || (res.status >= 400 && g?.lastname === before.lastname));
    }
    await r.mustOwn(h.id);
    const del = await r.sendRaw('DELETE', P, { auth: true });
    const after = await r.read(h.id);
    if (del.status === 201 && after.status === 404) r.deleted++;
    r.check('DELETE /booking/H **không** gửi `Accept` (đối chứng)', 'mã trả về khớp việc đã làm: 201 và đã xóa (Q6, Q13)', `${resLine(del)}; GET sau đó ${after.status}`, del.status === 201 && after.status === 404, true);
  }, ['Request **không có `Accept`** của bug này (dòng "gửi thô") **viết tay trên socket TLS**: đi ra **đúng** các header trong bảng (APIRequestContext tự thêm `accept: */*`, bộ test dùng `node:https`). Bằng tay: `curl -H "Accept:"` để bỏ header `Accept: */*` curl tự thêm.']);
});
