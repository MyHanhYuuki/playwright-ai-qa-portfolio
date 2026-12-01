// Documentation-consistency checker: catches defects that can be found mechanically, so an agent runs it
// BEFORE handing work to the qa-reviewer (a manual review costs 150-350k tokens).
// Usage: npm run check:docs [-- <feature> | --repo]   (default: every folder in qa-runs/ + repo-level docs)
//   --repo: only repo-level docs (README.md, CLAUDE.md, docs/**, reviews/**, .claude/**): checks 1, 2, 8, 9, 10, 11
// Inputs: qa-runs/<feature>/**, tests/specs/<feature>.spec.ts, tests/repro/<feature>.repro.ts (optional), tests/data/bugs.ts
// Checks (each prints ✅ / ❌ ERROR / ⚠️ WARN with file:line, exit code 1 if any ERROR):
//   1 line endings (CRLF)   2 relative markdown links   3 CSV column count   4 TC ids csv <-> spec
//   5 AC traceability      6 BUG ids across files       7 bug status parse (same rule as build-rtm)   8 privacy
//   9 cut table rows (ai-log #22: an escaped newline written as a real one splits a row)   10 forbidden word
//   11 body layout, WARN only (docs/chuan-mo-dau-tai-lieu.md §7): long prose line, inline list, glued **Label** lines
// Shares the parsing rules of build-rtm.mjs (first sentence of notes, defects.md summary row, AC regex).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('qa-runs');
const MAX_SHOWN = 15; // lines printed per check (the rest is counted)

const arg = process.argv[2];
const repoOnly = arg === '--repo';
const features = repoOnly
  ? []
  : arg
    ? [arg]
    : fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
// Repo-level docs are checked when no feature is given (or with --repo), not when one feature is asked for.
const withRepo = repoOnly || !arg;

let totalErrors = 0;
let totalWarns = 0;

function main() {
  const t0 = Date.now();
  for (const feature of features) {
    if (!fs.existsSync(path.join(root, feature))) {
      console.error(`❌ Không có thư mục qa-runs/${feature}`);
      process.exit(1);
    }
    checkFeature(feature);
  }
  if (withRepo) checkRepo();
  console.log(`\nTổng: ${totalErrors} ERROR, ${totalWarns} WARN (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  process.exit(totalErrors ? 1 : 0);
}

function checkFeature(feature) {
  const dir = path.join(root, feature);
  const rel = (p) => path.relative(process.cwd(), p).replace(/\\/g, '/');
  const specPath = path.resolve('tests/specs', `${feature}.spec.ts`);
  const reproPath = path.resolve('tests/repro', `${feature}.repro.ts`);
  const ctx = {
    feature,
    dir,
    rel,
    specPath: fs.existsSync(specPath) ? specPath : null,
    reproPath: fs.existsSync(reproPath) ? reproPath : null,
    files: walk(dir),
  };
  ctx.spec = ctx.specPath ? fs.readFileSync(ctx.specPath, 'utf8') : '';
  runChecks(feature, ctx, [
    ['1. Line endings (không có CRLF)', checkLineEndings],
    ['2. Link tương đối trong .md', checkLinks],
    ['3. Số cột CSV', checkCsvColumns],
    ['4. TC id: test-cases.csv <-> spec', checkTcIds],
    ['5. AC truy vết (AC <-> linked_ac)', checkAcTrace],
    ['6. BUG id đồng bộ giữa các file', checkBugIds],
    ['7. Trạng thái bug đọc được từ defects.md', checkBugStatus],
    ['8. Riêng tư (đường dẫn, e-mail, token)', checkPrivacy],
    ['9. Dòng bảng Markdown bị cắt', checkTableRows],
    ['10. Từ cấm', checkForbidden],
    ['11. Trình bày thân bài (chỉ cảnh báo)', checkLayout],
  ]);
}

// Repo-level docs, not tied to a feature: README, CLAUDE.md, docs/, reviews/, agent rules (.claude/)
function checkRepo() {
  const rel = (p) => path.relative(process.cwd(), p).replace(/\\/g, '/');
  const dirs = ['docs', 'reviews', '.claude'].filter((d) => fs.existsSync(d)).map((d) => path.resolve(d));
  const files = [...['README.md', 'CLAUDE.md'].filter((x) => fs.existsSync(x)).map((x) => path.resolve(x)), ...dirs.flatMap(walk)];
  const ctx = { feature: 'repo', rel, files, specPath: null, reproPath: null, spec: '' };
  runChecks('repo (README, CLAUDE.md, docs/, reviews/, .claude/)', ctx, [
    ['1. Line endings (không có CRLF)', checkLineEndings],
    ['2. Link tương đối trong .md', checkLinks],
    ['8. Riêng tư (đường dẫn, e-mail, token)', checkPrivacy],
    ['9. Dòng bảng Markdown bị cắt', checkTableRows],
    ['10. Từ cấm', checkForbidden],
    ['11. Trình bày thân bài (chỉ cảnh báo)', checkLayout],
  ]);
}

function runChecks(feature, ctx, checks) {
  console.log(`\n=== ${feature} ===`);
  let errors = 0;
  let warns = 0;
  for (const [name, fn] of checks) {
    let issues;
    try {
      issues = fn(ctx);
    } catch (e) {
      issues = [{ level: 'error', msg: `Check lỗi: ${e.message}` }];
    }
    const e = issues.filter((i) => i.level === 'error');
    const w = issues.filter((i) => i.level === 'warn');
    errors += e.length;
    warns += w.length;
    console.log(`${e.length ? '❌ ERROR' : w.length ? '⚠️ WARN' : '✅'} ${name}${issues.length ? ` (${e.length} lỗi, ${w.length} cảnh báo)` : ''}`);
    for (const i of issues.slice(0, MAX_SHOWN)) console.log(`   ${i.level === 'error' ? '❌' : '⚠️'} ${i.where ? `${i.where}: ` : ''}${i.msg}`);
    if (issues.length > MAX_SHOWN) console.log(`   … và ${issues.length - MAX_SHOWN} mục nữa`);
  }
  totalErrors += errors;
  totalWarns += warns;
  console.log(`→ ${feature}: ${errors} ERROR, ${warns} WARN`);
}

// ---------- helpers ----------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}
const err = (where, msg) => ({ level: 'error', where, msg });
const warn = (where, msg) => ({ level: 'warn', where, msg });
const ext = (f) => path.extname(f).toLowerCase();
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** Quoted-CSV parser that keeps the raw column count and the start line of each record. */
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false, line = 1, start = 1;
  const push = () => { row.push(cell); cell = ''; if (row.some((x) => x !== '')) rows.push({ cells: row, line: start }); row = []; };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\n') line++;
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      push();
      start = line;
    } else cell += ch;
  }
  if (cell || row.length) push();
  return rows;
}
/** CSV as objects (same shape as scripts/lib/csv.mjs) plus line numbers. */
function csvObjects(text) {
  const [head, ...body] = parseCsv(text);
  return body.map((r) => ({ line: r.line, ...Object.fromEntries(head.cells.map((h, i) => [h.trim(), (r.cells[i] ?? '').trim()])) }));
}
const readIf = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const split = (s) => (s ?? '').split(';').map((x) => x.trim()).filter(Boolean);
/** Same rule as build-rtm: only the FIRST sentence of notes names the bug(s). */
const bugsOfNotes = (notes) => [...new Set((notes ?? '').split(/\.\s/)[0].match(/BUG-\d+/g) ?? [])];

// ---------- 1. line endings ----------
function checkLineEndings(c) {
  const targets = [...c.files.filter((f) => ['.md', '.csv'].includes(ext(f))), c.specPath, c.reproPath].filter(Boolean);
  const out = [];
  for (const f of targets) {
    const text = fs.readFileSync(f, 'utf8');
    const i = text.indexOf('\r\n');
    if (i >= 0) out.push(err(`${c.rel(f)}:${lineOf(text, i)}`, `CRLF (${text.split('\r\n').length - 1} dòng); build-rtm tách theo \\n nên đọc sai. Chuyển về LF`));
  }
  return out;
}

// ---------- 2. relative links ----------
function checkLinks(c) {
  const out = [];
  for (const f of c.files.filter((x) => ext(x) === '.md')) {
    const text = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
    // Blank out fenced code and inline code (same length, keeps line numbers) so shell snippets are not read as links.
    const clean = text.replace(/^(```|~~~)[\s\S]*?^\1/gm, (m) => m.replace(/[^\n]/g, ' ')).replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length));
    // [text](dest) / [text](<dest with spaces or brackets> "title"); text may itself contain [..]
    for (const m of clean.matchAll(/\]\(\s*(<[^>\n]+>|[^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g)) {
      let dest = m[1].replace(/^<|>$/g, '');
      if (/^(https?:|mailto:|tel:|data:|#)/i.test(dest)) continue;
      dest = dest.split('#')[0].split('?')[0];
      if (!dest) continue;
      try { dest = decodeURIComponent(dest); } catch { /* keep raw */ }
      const target = path.resolve(path.dirname(f), dest);
      if (!fs.existsSync(target)) out.push(err(`${c.rel(f)}:${lineOf(text, m.index)}`, `link hỏng: ${m[1].slice(0, 90)}`));
    }
  }
  return out;
}

// ---------- 3. CSV column count ----------
function checkCsvColumns(c) {
  const out = [];
  for (const name of ['test-cases.csv', 'viewpoint.csv']) {
    const f = path.join(c.dir, name);
    if (!fs.existsSync(f)) { out.push(err(c.rel(f), 'thiếu file')); continue; }
    const rows = parseCsv(fs.readFileSync(f, 'utf8'));
    const n = rows[0].cells.length;
    for (const r of rows.slice(1)) if (r.cells.length !== n) out.push(err(`${c.rel(f)}:${r.line}`, `${r.cells.length} cột, header có ${n} (${r.cells[0]})`));
  }
  return out;
}

// ---------- 4. TC ids csv <-> spec ----------
function checkTcIds(c) {
  const out = [];
  const csvFile = path.join(c.dir, 'test-cases.csv');
  if (!c.specPath) return [err(`tests/specs/${c.feature}.spec.ts`, 'không có spec')];
  const tcs = csvObjects(fs.readFileSync(csvFile, 'utf8'));
  const tests = [...c.spec.matchAll(/\btest(?:\.\w+)?\(\s*(['"`])(TC-\d+)\b/g)].map((m) => ({ id: m[2], line: lineOf(c.spec, m.index) }));
  const inSpec = (id) => tests.filter((t) => t.id === id);
  const csvIds = new Set(tcs.map((t) => t.tc_id));
  // Data-driven tests build the title from a table (`${tc} ...`): the id then appears once as a quoted literal.
  const literal = (id) => [...c.spec.matchAll(new RegExp(`['"\`]${id}['"\`]`, 'g'))].map((m) => ({ line: lineOf(c.spec, m.index) }));
  for (const tc of tcs) {
    if (tc.automation_feasibility !== 'automatable') continue;
    const n = inSpec(tc.tc_id).length ? inSpec(tc.tc_id) : literal(tc.tc_id);
    if (n.length !== 1) out.push(err(`${c.rel(csvFile)}:${tc.line}`, `${tc.tc_id} automatable nhưng spec có ${n.length} test (cần đúng 1)${n.length ? ` ở dòng ${n.map((x) => x.line).join(', ')}` : ''}`));
  }
  for (const t of tests) if (!csvIds.has(t.id)) out.push(err(`${c.rel(c.specPath)}:${t.line}`, `${t.id} có trong spec nhưng không có trong test-cases.csv`));
  for (const t of tests) {
    const tc = tcs.find((x) => x.tc_id === t.id);
    if (tc && tc.automation_feasibility !== 'automatable') out.push(warn(`${c.rel(c.specPath)}:${t.line}`, `${t.id} có test nhưng CSV ghi "${tc.automation_feasibility}"`));
  }
  return out;
}

// ---------- 5. AC traceability ----------
function checkAcTrace(c) {
  const out = [];
  const reqDir = path.join(c.dir, 'requirement');
  const acs = new Set();
  if (fs.existsSync(reqDir)) {
    for (const f of fs.readdirSync(reqDir).filter((x) => ext(x) === '.md')) {
      for (const m of fs.readFileSync(path.join(reqDir, f), 'utf8').matchAll(/^- \*\*(AC-\d+)\*\*:/gm)) acs.add(m[1]);
    }
  }
  const tcFile = path.join(c.dir, 'test-cases.csv');
  const tcs = csvObjects(fs.readFileSync(tcFile, 'utf8'));
  const vpText = readIf(path.join(c.dir, 'viewpoint.csv'));
  const vps = vpText ? csvObjects(vpText) : [];
  const linked = new Set();
  for (const tc of tcs) {
    for (const ac of split(tc.linked_ac)) {
      linked.add(ac);
      if (!acs.has(ac)) out.push(err(`${c.rel(tcFile)}:${tc.line}`, `${tc.tc_id} linked_ac ${ac} không có trong requirement/*.md`));
    }
  }
  for (const ac of acs) {
    if (linked.has(ac)) continue;
    // build-rtm marks it as a "gap"; an AC whose viewpoints are all out of scope is a documented decision, not a gap.
    const its = vps.filter((v) => split(v.linked_ac).includes(ac));
    if (its.length && its.every((v) => v.scope === 'out')) continue;
    out.push(warn(c.rel(reqDir), `${ac} chưa có TC nào liên kết (linked_ac)`));
  }
  return out;
}

// ---------- 6. BUG ids across files ----------
function checkBugIds(c) {
  const out = [];
  const ids = new Map(); // id -> where first seen
  const add = (id, where) => { if (!ids.has(id)) ids.set(id, where); };
  const kiFile = path.join(c.dir, 'known-issues.md');
  const ki = readIf(kiFile).replace(/\r\n/g, '\n');
  // Rows that are observations only (no failing test by design) or references to another feature's bug are not tracked in bugs.ts / spec.
  const NOT_TRACKED = /\*\*PASS\*\*|tham khảo|Không có TC|Không cấp số/i;
  for (const m of ki.matchAll(/^\|\s*\[?(BUG-\d+)\]?\s*\|.*$/gm)) {
    if (!NOT_TRACKED.test(m[0])) add(m[1], `${c.rel(kiFile)}:${lineOf(ki, m.index)}`);
  }
  const defFile = path.join(c.dir, 'defects.md');
  const hasDefects = fs.existsSync(defFile);
  const defects = readIf(defFile).replace(/\r\n/g, '\n');
  const inDefects = new Set([...defects.matchAll(/^#{2,4} \[?(BUG-\d+)\]?/gm)].map((m) => m[1]));
  for (const id of inDefects) add(id, c.rel(defFile));
  const tcFile = path.join(c.dir, 'test-cases.csv');
  const inCsv = new Set(csvObjects(fs.readFileSync(tcFile, 'utf8')).flatMap((tc) => bugsOfNotes(tc.notes)));
  const inSpec = new Set([...c.spec.matchAll(/@(BUG-\d+)/g)].map((m) => m[1]));
  const bugsTs = readIf(path.resolve('tests/data/bugs.ts'));
  const inBugsTs = new Set([...bugsTs.matchAll(/^\s*'(BUG-\d+)'\s*:/gm)].map((m) => m[1]));
  for (const id of inCsv) add(id, `${c.rel(tcFile)} (notes)`);
  for (const id of inSpec) add(id, c.specPath ? c.rel(c.specPath) : 'spec');
  for (const [id, where] of [...ids].sort()) {
    const missing = [];
    if (!inBugsTs.has(id)) missing.push('tests/data/bugs.ts');
    if (!inSpec.has(id)) missing.push('tag @BUG trong spec');
    if (!inCsv.has(id)) missing.push('câu đầu cột notes của test-cases.csv');
    if (hasDefects && !inDefects.has(id)) missing.push('defects.md');
    if (missing.length) out.push(err(where, `${id} thiếu ở: ${missing.join(', ')}`));
  }
  return out;
}

// ---------- 7. bug status parse (same regex as build-rtm) ----------
function checkBugStatus(c) {
  const defFile = path.join(c.dir, 'defects.md');
  if (!fs.existsSync(defFile)) return [];
  const defects = fs.readFileSync(defFile, 'utf8');
  const ids = [...new Set([...defects.matchAll(/^### (BUG-\d+): /gm)].map((m) => m[1]))];
  const status = Object.fromEntries(
    defects.split('\n').map((l) => l.match(/^\| \[?(BUG-\d+)\]?.*\| ([^|]+) \|$/)).filter(Boolean).map((m) => [m[1], m[2].trim()])
  );
  const missing = ids.filter((id) => !status[id]);
  console.log(`   ℹ️ ${ids.length - missing.length}/${ids.length} bug đọc được trạng thái`);
  return missing.length ? [err(c.rel(defFile), `${ids.length - missing.length}/${ids.length} bug có trạng thái; thiếu: ${missing.join(', ')}`)] : [];
}

// ---------- 9. cut table rows ----------
// A non-empty line right after a table row that does not start with "|" is either a row cut in two (an escaped
// newline written as a real one, ai-log #19 / #22) or text glued to the table without a blank line (GitHub then
// renders it inside the table).
function checkTableRows(c) {
  const out = [];
  const isRow = (s) => /^\s*\|/.test(s);
  const isFence = (s) => /^\s*(```|~~~)/.test(s);
  for (const f of c.files.filter((x) => ext(x) === '.md')) {
    const lines = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').split('\n');
    let fence = false;
    lines.forEach((ln, i) => {
      if (isFence(ln)) fence = !fence;
      if (fence || i === 0 || isFence(ln)) return;
      if (isRow(lines[i - 1]) && ln.trim() && !isRow(ln)) {
        out.push(err(`${c.rel(f)}:${i + 1}`, `dòng ngay sau dòng bảng không bắt đầu bằng "|": dòng bảng bị cắt, hoặc thiếu dòng trống sau bảng (${ln.trim().slice(0, 50)})`));
      }
    });
  }
  return out;
}

// ---------- 10. forbidden word ----------
// The Q&A section of every lesson is "Câu hỏi liên quan"; the old word is banned in the repo. Built from code points
// so this file does not contain the word itself.
function checkForbidden(c) {
  const out = [];
  const word = 'ph' + String.fromCodePoint(0x1ecf) + 'ng v' + String.fromCodePoint(0x1ea5) + 'n';
  const files = [...c.files.filter((f) => ['.md', '.csv', '.html'].includes(ext(f))), c.specPath, c.reproPath].filter(Boolean);
  for (const f of files) {
    fs.readFileSync(f, 'utf8').split('\n').forEach((ln, i) => {
      if (ln.toLowerCase().includes(word)) out.push(err(`${c.rel(f)}:${i + 1}`, 'từ cấm: dùng "Câu hỏi liên quan" hoặc bỏ'));
    });
  }
  return out;
}

// ---------- 11. body layout (WARN) ----------
// docs/chuan-mo-dau-tai-lieu.md §7: one idea per line, lists for 3+ items, a blank line between **Label** blocks.
// Scope: hand-written docs only. Skipped: reviews/ (dated records), evidence/ and rtm.md (generated), .claude/ (agent rules).
const LAYOUT_MAX = 400; // visible chars of one prose line (outside tables / code; link targets not counted)
function checkLayout(c) {
  const out = [];
  const skip = (f) => /[\\/](reviews|evidence|\.claude)[\\/]/.test(f) || /[\\/]rtm\.md$/.test(f);
  const isLabel = (s) => /^\*\*[^*]+\*\*/.test(s);
  for (const f of c.files.filter((x) => ext(x) === '.md' && !skip(x))) {
    const lines = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').split('\n');
    let fence = false;
    lines.forEach((ln, i) => {
      if (/^\s*(```|~~~)/.test(ln)) { fence = !fence; return; }
      if (fence || /^\s*(\||#|<a )/.test(ln) || !ln.trim()) return;
      const where = `${c.rel(f)}:${i + 1}`;
      const shown = ln.replace(/\]\(<?[^)>]*>?\)/g, ']').length; // a link [text](url) counts as [text]
      const items = Math.max((ln.match(/(?:^|[\s:·(])\d{1,2}\. (?=\S)/g) || []).length, (ln.match(/[Bb]ước \d/g) || []).length);
      if (shown > LAYOUT_MAX) out.push(warn(where, `dòng văn xuôi ${shown} ký tự (> ${LAYOUT_MAX}): tách mỗi ý một dòng hoặc dùng danh sách`));
      else if (shown > 200 && items >= 3) out.push(warn(where, `${items} bước / ý đánh số viết liền một dòng: đổi thành danh sách`));
      const prev = lines[i - 1] ?? '';
      // also right after a list item / quote line: Markdown joins it as a lazy continuation line
      if (i > 0 && isLabel(ln) && prev.trim() && !/^\s*(\||#|<a |```|~~~)/.test(prev)) {
        out.push(warn(where, 'khối **Nhãn** dính dòng trước (Markdown gộp thành một đoạn): thêm 1 dòng trống'));
      }
    });
  }
  return out;
}

// ---------- 8. privacy ----------
function checkPrivacy(c) {
  const out = [];
  const files = [...c.files.filter((f) => ['.md', '.csv', '.json'].includes(ext(f))), c.specPath, c.reproPath].filter(Boolean);
  // [regex, label, mask(match) for the printed excerpt, optional allow(match)]
  const rules = [
    // allow: the user segment is a placeholder (<user>, …, ***, …) = a documented example, not a real path
    [/[A-Za-z]:\\{1,2}Users\\{1,2}[^\s"'`)]*/g, 'đường dẫn Windows tuyệt đối', (s) => s.replace(/(Users\\{1,2})[^\\\s]+/, '$1***'), (s) => /Users\\{1,2}(<[^>]*>|…|\*{3}|\.{3})(\\|$)/.test(s)],
    [/(?<![\w.])\/(?:Users|home)\/[^\s"'`)]*/g, 'đường dẫn home tuyệt đối', (s) => s.replace(/^(\/(?:Users|home)\/)[^/\s]+/, '$1***'), (s) => /^\/(?:Users|home)\/(<[^>]*>|…|\*{3}|\.{3})(\/|$)/.test(s)],
    [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, 'e-mail', (s) => s.replace(/^[^@]+/, '***'), (s) => /@users\.noreply\.github\.com$/i.test(s)],
    // Unmasked token value right after token= or "token": (masked = ***, placeholders contain < > . etc. so do not match)
    [/(?:token=|\\?"token\\?"\s*:\s*\\?")[A-Za-z0-9+/_=-]{12,}/g, 'giá trị token chưa che (dùng ***)', (s) => s.replace(/[A-Za-z0-9+/_=-]{12,}$/, '***'), (s) => /wrong|invalid|fake|dummy|sample|example|expired/i.test(s)],
  ];
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    lines.forEach((ln, i) => {
      for (const [re, what, mask, allow] of rules) {
        for (const m of ln.matchAll(re)) {
          if (allow?.(m[0])) continue;
          out.push(err(`${c.rel(f)}:${i + 1}`, `${what}: ${mask(m[0]).slice(0, 60)}`));
        }
      }
    });
  }
  return out;
}

main();
