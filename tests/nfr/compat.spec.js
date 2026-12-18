/* global document */
// Cross-browser smoke (NFR-09, M16): each project is a browser × viewport. The key pages load,
// show their main content, fit the width without horizontal scrolling, and a patient can log in.
import { expect, test } from '@playwright/test';
import { ACCOUNTS, API_URL } from '../env.js';

const noHorizontalScroll = async (page) => {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, 'page is wider than the screen').toBeLessThanOrEqual(client + 1);
};

test('home, doctors, doctor detail and login pages render', async ({ page, request }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.getByTestId('hero')).toBeVisible();
  await noHorizontalScroll(page);

  await page.goto('/doctors');
  await expect(page.locator('[data-testid^="doctor-card-"]').first()).toBeVisible();
  await noHorizontalScroll(page);

  const { doctors } = (await (await request.get(`${API_URL}/api/doctors`)).json()).data;
  await page.goto(`/doctors/${doctors[0]._id}`);
  await expect(page.getByTestId('doctor-name')).toContainText(doctors[0].name);
  await expect(page.locator('[data-testid^="slot-"]').first()).toBeVisible();
  await noHorizontalScroll(page);

  await page.goto('/login');
  await page.getByTestId('login-email').fill(ACCOUNTS.patient.email);
  await page.getByTestId('login-password').fill(ACCOUNTS.patient.password);
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL(/\/appointments$/);
  await expect(
    page.getByTestId('appointments-list').or(page.getByTestId('appointments-upcoming')).first(),
  ).toBeVisible();
  await noHorizontalScroll(page);

  expect(errors, 'uncaught page errors').toEqual([]);
});
