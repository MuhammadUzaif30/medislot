import { expect, test } from '@playwright/test';
import { PATIENT_PASSWORD, uniqueEmail } from '../helpers.js';

test('UI-01 patient can register and is logged in', async ({ page }) => {
  const email = uniqueEmail('register');
  await page.goto('/register');
  await page.getByTestId('register-name').fill('Ali Raza');
  await page.getByTestId('register-email').fill(email);
  await page.getByTestId('register-password').fill(PATIENT_PASSWORD);
  await page.getByTestId('register-submit').click();

  await expect(page).toHaveURL(/\/doctors$/);
  await expect(page.getByTestId('nav-account')).toBeVisible();
  await expect(page.getByTestId('nav-account-name')).toContainText('Ali');
  expect(await page.evaluate(() => localStorage.getItem('medislot-token'))).toBeTruthy();
});
