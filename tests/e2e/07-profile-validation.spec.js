import { expect, test } from '@playwright/test';
import { apiRegister, uiLoginPatient } from '../helpers.js';

test('UI-07 profile form rejects invalid input and saves valid input', async ({
  page,
  request,
}) => {
  const patient = await apiRegister(request, 'Profile Tester');
  await uiLoginPatient(page, patient);
  await page.goto('/profile');
  await page.getByTestId('profile-edit').click();

  await page.getByTestId('profile-name').fill('A');
  await page.getByTestId('profile-phone').fill('12345');
  await page.getByTestId('profile-save').click();
  await expect(page.locator('#profile-name-message')).toContainText('at least 2 characters');
  await expect(page.locator('#profile-phone-message')).toContainText('starting with 03');
  await expect(page.getByTestId('profile-form')).toBeVisible();

  await page.getByTestId('profile-name').fill('Profile Tester2');
  await expect(page.locator('#profile-name-message')).toContainText('letters and spaces');

  await page.getByTestId('profile-name').fill('Profile Tested');
  await page.getByTestId('profile-phone').fill('03001234567');
  await page.getByTestId('profile-save').click();
  await expect(page.getByTestId('profile-view')).toBeVisible();
  await expect(page.getByTestId('profile-view-name')).toHaveText('Profile Tested');
});
