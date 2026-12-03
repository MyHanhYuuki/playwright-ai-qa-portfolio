// Run ONE feature's tests in evidence mode, then rebuild that feature's evidence index.
// Usage: npm run test:evidence -- <feature> --official [-g "TC-028|TC-033"] [other playwright args]
//        npm run test:evidence -- <feature> --index-only     (only rebuild evidence/README.md, no test run)
// API features (*-api): `api` project, README per TC with request / response summaries (masked), no screenshot.
//   The @bad-login group is EXCLUDED by default (--grep-invert @bad-login, RB-101 TD-27: it runs once per session
//   with test:run); add --include-bad-login to run it here anyway (counts in the session budget).
//   The @full group (e.g. RB-102 TC-013, TC-067: ~95 requests) is EXCLUDED by default (HITL #2 item 11) unless
//   --include-full is given or -g picks TCs explicitly. Both exclusions go into ONE --grep-invert (Playwright takes only one).
// Works on Windows, macOS, Linux.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { csv } from './lib/csv.mjs';

const [feature, ...args] = process.argv.slice(2);
const spec = `tests/specs/${feature}.spec.ts`;
if (!feature || feature.startsWith('-') || !fs.existsSync(spec)) {
  console.error(`Usage: npm run test:evidence -- <feature> --official [-g "TC-001|TC-004"] [--index-only]\nKhông thấy ${spec}`);
  process.exit(2);
}

let status = 0;
const isApi = feature.endsWith('-api');
const indexOnly = args.includes('--index-only');
const includeBadLogin = args.includes('--include-bad-login');
const includeFull = args.includes('--include-full');
const explicitGrep = args.some((a) => a === '-g' || a === '--grep' || a.startsWith('--grep=')); // --grep=X counts too (review C4)
const official = args.includes('--official') || process.env.QA_OFFICIAL_RUN === '1';
for (const flag of ['--index-only', '--include-bad-login', '--include-full', '--official']) if (args.includes(flag)) args.splice(args.indexOf(flag), 1);
// L19 / review A2: running tests here overwrites qa-runs/<feature>/evidence/ → official runs only (--index-only rebuilds the
// index from existing files and runs no test, so it stays allowed).
if (!indexOnly && !official) {
  console.error(`⛔ test:evidence ghi đè qa-runs/${feature}/evidence/: chỉ dùng cho lần chạy CHÍNH THỨC, thêm --official.\n   Chạy thử: npx playwright test ${spec} -g "TC-xxx" (không đặt EVIDENCE=1).`);
  process.exit(2);
}
if (!args.some((a) => a === '--project' || a.startsWith('--project='))) args.unshift(`--project=${isApi ? 'api' : 'chromium'}`);
if (isApi && !indexOnly) {
  const skip = [!includeBadLogin && '@bad-login', !includeFull && !explicitGrep && '@full'].filter(Boolean);
  if (skip.length) {
    args.push('--grep-invert', skip.join('|'));
    console.log(`ℹ️  API: bỏ nhóm ${skip.join(' và ')} (@bad-login: TD-27, chạy 1 lần mỗi buổi bằng test:run; @full: HITL #2 mục 11). Thêm --include-bad-login / --include-full nếu cần.`);
  }
}
if (!indexOnly) {
  // Run the Playwright CLI with Node directly, WITHOUT a shell.
  // (With a shell, Windows cmd treats | & < > as commands: -g "TC-028|TC-033" was cut at "|" and no test ran.)
  // Spec path + -g = only this feature's tests, so other features' evidence is never overwritten.
  const cli = createRequire(import.meta.url).resolve('@playwright/test/cli');
  const run = spawnSync(process.execPath, [cli, 'test', spec, ...args], {
    stdio: 'inherit',
    env: { ...process.env, EVIDENCE: '1' },
  });
  status = run.status ?? 1;
  if (status !== 0) {
    console.error(`\n⚠️  Playwright exit code ${status}: có test Failed hoặc KHÔNG có test nào chạy. Đọc kỹ log ở trên trước khi tin evidence.\n`);
  }
}

// Build qa-runs/<feature>/evidence/README.md
const evDir = path.resolve('qa-runs', feature, 'evidence');
if (fs.existsSync(evDir)) {
  const list = (sub) => {
    const d = path.join(evDir, sub);
    return fs.existsSync(d) ? fs.readdirSync(d).sort() : [];
  };
  const firstLine = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n')[0].replace(/^# /, '') : '');
  const resultLine = (p) => (fs.existsSync(p) ? (fs.readFileSync(p, 'utf8').match(/\*\*Kết quả\*\*: (.+)/)?.[1] ?? '').trim() : '');
  const field = (p, name) => (fs.existsSync(p) ? (fs.readFileSync(p, 'utf8').match(new RegExp(String.raw`\*\*${name}\*\*: (.+)`))?.[1] ?? '').trim() : '');
  // Screen of each TC (multi-screen features have a `screen` column in test-cases.csv, CLAUDE.md point 7)
  const csvPath = path.resolve('qa-runs', feature, 'test-cases.csv');
  const screenOf = Object.fromEntries(
    (fs.existsSync(csvPath) ? csv(fs.readFileSync(csvPath, 'utf8')) : []).filter((r) => r.screen).map((r) => [r.tc_id, r.screen])
  );
  const hasScreens = Object.keys(screenOf).length > 0;
  const caseReadme = (tc) => path.join(evDir, 'all-cases', tc, 'README.md');
  // Group = the test.describe of the spec (= screen section, same split as q-and-a / known-issues)
  const groupOf = (tc) => field(caseReadme(tc), 'Nhóm') || '(chưa có nhóm: chạy lại evidence)';
  const cases = list('all-cases');
  // Screen sections first (Màn hình 1, 2, 3…), the shared "Chung" section last, like q-and-a / known-issues
  const groups = [...new Set(cases.map(groupOf))].sort((a, b) => Number(a.startsWith('Chung')) - Number(b.startsWith('Chung')) || a.localeCompare(b, 'vi', { numeric: true }));
  const bugNo = (b) => Number(b.match(/BUG-(\d+)/)?.[1] ?? 0);
  const bugRows = list('bugs')
    .sort((a, b) => bugNo(a) - bugNo(b))
    .flatMap((b) =>
      list(path.join('bugs', b)).map((sub) => {
        const label = sub === 'manual' ? 'Tái hiện độc lập' : sub;
        const screen = hasScreens ? ` ${screenOf[sub] ?? ''} |` : '';
        return `| ${b} |${screen} ${label} | [bugs/${b}/${sub}](<bugs/${b}/${sub}/README.md>) |`;
      })
    );
  const caseRow = (tc) => `| ${firstLine(caseReadme(tc))} |${hasScreens ? ` ${screenOf[tc] ?? ''} |` : ''} ${resultLine(caseReadme(tc))} | [all-cases/${tc}](all-cases/${tc}/README.md) |`;
  const screenLabel = isApi ? 'Endpoint của TC' : 'Màn hình của TC';
  const caseHead = hasScreens ? [`| Test case | ${screenLabel} | Kết quả | Thư mục |`, '|---|---|---|---|'] : ['| Test case | Kết quả | Thư mục |', '|---|---|---|'];
  // Command that made the evidence: test:run passes EVIDENCE_INDEX_CMD (it only calls us with --index-only)
  const madeBy = process.env.EVIDENCE_INDEX_CMD || (indexOnly ? `npm run test:evidence -- ${feature} --index-only` : 'npm run test:evidence');
  const hasBadLogin = fs.readFileSync(spec, 'utf8').includes('@bad-login');
  const hasManual = list('bugs').some((b) => list(path.join('bugs', b)).includes('manual'));
  const lines = [
    `# Evidence: ${feature}`,
    '',
    `Mục lục bằng chứng test của \`${feature}\` theo bug và theo test case; chi tiết nằm trong README của từng thư mục.`,
    '',
    // --index-only run by hand: the time is the index rebuild, NOT a test run (review-executor lượt 2 N1)
    indexOnly && !process.env.EVIDENCE_INDEX_CMD
      ? `- **Tạo bởi**: \`${madeBy}\` · ${new Date().toISOString()} (dựng lại mục lục, không chạy test)`
      : `- **Tạo bởi**: \`${madeBy}\` · ${new Date().toISOString()}`,
    `- **Số liệu**: ${cases.length} test case · ${list('bugs').length} thư mục bug`,
    ...(isApi
      ? [
          '- **Nội dung**: request / response từng bước và dòng "Cần xem"; token, mật khẩu che bằng `***`',
          ...(hasBadLogin ? ['- **Nhóm `@bad-login`**: lấy từ lần chạy có nhóm này, mặc định không chạy lại (TD-27)'] : []),
        ]
      : ['- **Nội dung**: ảnh khung đỏ và dòng "Cần xem"; test case có bug có thêm video']),
    ...(hasManual || !isApi ? ['- **Tái hiện độc lập**: thư mục `manual/` của từng bug (`npm run repro`)'] : []),
    '',
    '## Bug (theo ticket)',
    hasScreens ? `| Ticket_BUG | ${screenLabel} | Nội dung | Thư mục |` : '| Ticket_BUG | Nội dung | Thư mục |',
    hasScreens ? '|---|---|---|---|' : '|---|---|---|',
    ...bugRows,
    '',
    '## Tất cả test case',
    ...(groups.length > 1
      ? groups.flatMap((g) => ['', `### ${g}`, ...caseHead, ...cases.filter((tc) => groupOf(tc) === g).map(caseRow)])
      : [...caseHead, ...cases.map(caseRow)]),
    '',
  ];
  fs.writeFileSync(path.join(evDir, 'README.md'), lines.join('\n'));
  console.log(`Evidence index: ${path.relative(process.cwd(), path.join(evDir, 'README.md'))}`);
}
process.exit(status);
