// axe-core scan (WCAG 2.0/2.1 A and AA) of the five Lighthouse pages. Writes one JSON per page.
import { mkdirSync, writeFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { API_URL, PANEL_URL } from '../env.js';
import { uiLoginPanel } from '../helpers.js';

const OUT = new URL('../results/nfr/axe/', import.meta.url);
mkdirSync(OUT, { recursive: true });

const pages = [
  { key: 'home', path: '/', ready: 'hero' },
  { key: 'doctors', path: '/doctors', ready: 'doctors-list' },
  { key: 'doctor-detail', path: null, ready: 'booking' },
  { key: 'login', path: '/login', ready: 'login-form' },
  { key: 'admin-dashboard', path: `${PANEL_URL}/admin`, ready: 'trend-chart', auth: true },
];

for (const { key, path, ready, auth } of pages) {
  test(`axe ${key}`, async ({ page, request }) => {
    let url = path;
    if (!url) {
      const { doctors } = (await (await request.get(`${API_URL}/api/doctors`)).json()).data;
      url = `/doctors/${doctors[0]._id}`;
    }
    if (auth) await uiLoginPanel(page, 'admin');
    await page.goto(url);
    await expect(page.getByTestId(ready).first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const violations = results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.length,
      targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
    }));
    writeFileSync(
      new URL(`${key}.json`, OUT),
      `${JSON.stringify(
        {
          url: page.url(),
          axeVersion: results.testEngine.version,
          passes: results.passes.length,
          incomplete: results.incomplete.length,
          violations,
        },
        null,
        2,
      )}\n`,
    );
    expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
  });
}
