// Part B functional suite (P8): 10 UI tests in e2e/ and 5 API tests in api/.
// Run from the repo root: npx playwright test -c tests/playwright.config.js
import { defineConfig, devices } from '@playwright/test';
import { API_ENV, API_URL, PANEL_URL, SITE_URL } from './env.js';

const outDir = process.env.PW_RESULTS_DIR ?? 'results/latest';

export default defineConfig({
  testDir: '.',
  testMatch: ['e2e/**/*.spec.js', 'api/**/*.spec.js'],
  globalSetup: './global-setup.js',
  // The tests share one seeded database, so they run one at a time in a fixed order
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  outputDir: `${outDir}/artifacts`,
  reporter: [
    ['list'],
    ['html', { outputFolder: `${outDir}/html`, open: 'never' }],
    ['json', { outputFile: `${outDir}/results.json` }],
    ['junit', { outputFile: `${outDir}/junit.xml` }],
  ],
  use: {
    baseURL: SITE_URL,
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'e2e',
      testMatch: 'e2e/**/*.spec.js',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'api', testMatch: 'api/**/*.spec.js', use: { baseURL: API_URL } },
  ],
  webServer: [
    {
      command: 'node backend/src/server.js',
      cwd: '..',
      url: `${API_URL}/api/health`,
      env: API_ENV,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run build --workspace frontend && npm run preview --workspace frontend',
      cwd: '..',
      url: SITE_URL,
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: 'npm run build --workspace admin && npm run preview --workspace admin',
      cwd: '..',
      url: PANEL_URL,
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
