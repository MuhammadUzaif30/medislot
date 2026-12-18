// P9 Playwright suites: axe-core scan (axe.spec.js) and cross-browser smoke (compat.spec.js).
// Needs the stack from tests/nfr/serve.sh. From the repo root:
//   npx playwright test -c tests/nfr/nfr.config.js
// Edge: `npx playwright install msedge` needs sudo. Without it, set EDGE_PATH to an msedge binary
// (for example one extracted from Microsoft's .deb with `dpkg-deb -x`).
import { defineConfig, devices } from '@playwright/test';
import { SITE_URL } from '../env.js';

const OUT = '../results/nfr';
const VIEWPORTS = { desktop: [1440, 900], tablet: [768, 1024], mobile: [390, 844] };
const BROWSERS = {
  chromium: { ...devices['Desktop Chrome'] },
  firefox: { ...devices['Desktop Firefox'] },
  msedge: process.env.EDGE_PATH
    ? { ...devices['Desktop Edge'], launchOptions: { executablePath: process.env.EDGE_PATH } }
    : { ...devices['Desktop Edge'], channel: 'msedge' },
};

export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  outputDir: `${OUT}/playwright-artifacts`,
  reporter: [
    ['list'],
    ['json', { outputFile: `${OUT}/playwright-nfr.json` }],
    ['html', { outputFolder: `${OUT}/playwright-html`, open: 'never' }],
  ],
  use: { baseURL: SITE_URL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    {
      name: 'axe',
      testMatch: 'axe.spec.js',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    ...Object.entries(BROWSERS).flatMap(([browser, use]) =>
      Object.entries(VIEWPORTS).map(([size, [width, height]]) => ({
        name: `${browser}-${size}`,
        testMatch: 'compat.spec.js',
        use: { ...use, viewport: { width, height } },
      })),
    ),
  ],
});
