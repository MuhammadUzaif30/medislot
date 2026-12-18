import { expect, test } from '@playwright/test';
import { ACCOUNTS } from '../env.js';

test('UI-02 patient login: wrong password is refused, right password logs in', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('login-email').fill(ACCOUNTS.patient.email);
  await page.getByTestId('login-password').fill('Wrong@9999');
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('login-error')).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByTestId('nav-account')).toHaveCount(0);

  await page.getByTestId('login-password').fill(ACCOUNTS.patient.password);
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL(/\/appointments$/);
  await expect(page.getByTestId('nav-account')).toBeVisible();
});
