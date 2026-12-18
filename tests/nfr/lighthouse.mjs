// P9 Lighthouse (NFR-01, NFR-08): 5 pages × 3 runs, median per metric.
// Needs the stack from tests/nfr/serve.sh. Run from the repo root: node tests/nfr/lighthouse.mjs [mobile|desktop]
// mobile is Lighthouse's default preset (simulated slow 4G, 4× CPU slowdown); desktop is --preset=desktop.
// Chrome is Playwright's Chromium build. The admin dashboard needs a login, so it is audited in a
// separate Chrome with remote debugging, logged in as the admin first. Public pages get a fresh
// Chrome per run with Lighthouse's normal storage reset, so they load cold. The dashboard is audited with
// --disable-storage-reset so the login survives, which means its cache may be warm.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { ACCOUNTS, API_URL, PANEL_URL, SITE_URL } from '../env.js';

const PRESET = process.argv[2] === 'desktop' ? 'desktop' : 'mobile';
const OUT = `tests/results/nfr/lighthouse/${PRESET}`;
const RUNS = 3;
const PORT = 9333;
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const doctors = (await (await fetch(`${API_URL}/api/doctors`)).json()).data.doctors;
const PAGES = [
  { key: 'home', url: `${SITE_URL}/` },
  { key: 'doctors', url: `${SITE_URL}/doctors` },
  { key: 'doctor-detail', url: `${SITE_URL}/doctors/${doctors[0]._id}` },
  { key: 'login', url: `${SITE_URL}/login` },
  { key: 'admin-dashboard', url: `${PANEL_URL}/admin`, auth: true },
];

const CHROME = chromium.executablePath();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// A Chrome for the dashboard audits, logged in as the admin through Playwright over CDP
const profile = `${OUT}/.profile`;
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
let browser;
for (let i = 0; i < 40 && !browser; i += 1) {
  await sleep(250);
  browser = await chromium.connectOverCDP(`http://127.0.0.1:${PORT}`).catch(() => undefined);
}
const page = await browser.contexts()[0].newPage();
await page.goto(`${PANEL_URL}/login`);
await page.getByTestId('login-role-admin').check();
await page.getByTestId('login-email').fill(ACCOUNTS.admin.email);
await page.getByTestId('login-password').fill(ACCOUNTS.admin.password);
await page.getByTestId('login-submit').click();
await page.waitForURL(/\/admin/, { timeout: 15_000 });
await page.close();
await browser.close(); // disconnects only; the Chrome process keeps running

const median = (values) => {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

const summary = {};
for (const { key, url, auth } of PAGES) {
  const runs = [];
  for (let i = 1; i <= RUNS; i += 1) {
    const base = `${OUT}/${key}-run${i}`;
    const args = [
      '--yes',
      'lighthouse@12.8.2',
      url,
      '--output=json',
      '--output=html',
      `--output-path=${base}`,
      '--only-categories=performance,accessibility,best-practices,seo',
      '--quiet',
    ];
    if (PRESET === 'desktop') args.push('--preset=desktop');
    if (auth) args.push(`--port=${PORT}`, '--disable-storage-reset');
    else args.push('--chrome-flags=--headless=new');
    const proc = spawnSync('npx', args, {
      stdio: ['ignore', 'ignore', 'inherit'],
      env: { ...process.env, CHROME_PATH: CHROME },
      timeout: 240_000,
    });
    if (proc.status !== 0) throw new Error(`Lighthouse failed on ${key} run ${i}`);
    const lhr = JSON.parse(readFileSync(`${base}.report.json`, 'utf8'));
    if (auth && !lhr.finalDisplayedUrl.includes('/admin'))
      throw new Error('Dashboard audit was redirected to login');
    const run = {
      performance: Math.round(lhr.categories.performance.score * 100),
      accessibility: Math.round(lhr.categories.accessibility.score * 100),
      bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
      seo: Math.round(lhr.categories.seo.score * 100),
      lcpMs: Math.round(lhr.audits['largest-contentful-paint'].numericValue),
      fcpMs: Math.round(lhr.audits['first-contentful-paint'].numericValue),
      tbtMs: Math.round(lhr.audits['total-blocking-time'].numericValue),
      cls: Number(lhr.audits['cumulative-layout-shift'].numericValue.toFixed(3)),
      finalUrl: lhr.finalDisplayedUrl,
    };
    console.log(key, i, JSON.stringify(run));
    runs.push(run);
  }
  const med = Object.fromEntries(
    ['performance', 'accessibility', 'bestPractices', 'seo', 'lcpMs', 'fcpMs', 'tbtMs', 'cls'].map(
      (m) => [m, median(runs.map((r) => r[m]))],
    ),
  );
  summary[key] = { url, runs, median: med };
}
chrome.kill();
rmSync(profile, { recursive: true, force: true });
writeFileSync(
  `${OUT}/summary.json`,
  `${JSON.stringify({ lighthouse: '12.8.2', preset: PRESET, chromium: chromium.name(), pages: summary }, null, 2)}\n`,
);
console.table(Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, v.median])));
