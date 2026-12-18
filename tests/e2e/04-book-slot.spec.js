import { expect, test } from '@playwright/test';
import { apiRegister, doctorByName, firstFreeSlot, uiLoginPatient } from '../helpers.js';

test('UI-04 patient books a free slot and sees it in their appointments', async ({
  page,
  request,
}) => {
  const patient = await apiRegister(request, 'Booking Tester');
  const doctor = await doctorByName(request, 'Bilal Ahmed');
  const { date, time } = await firstFreeSlot(request, doctor._id);

  await uiLoginPatient(page, patient);
  await page.goto(`/doctors/${doctor._id}`);
  await page.getByTestId(`date-${date}`).click();
  await page.getByTestId(`slot-${time.replace(':', '')}`).click();
  await expect(page.getByTestId('booking-summary-slot')).toContainText(time);
  await page.getByTestId('booking-submit').click();

  await expect(page).toHaveURL(/\/appointments$/);
  const card = page
    .locator('[data-testid^="appointment-"]')
    .filter({ hasText: 'Bilal Ahmed' })
    .first();
  await expect(card).toBeVisible();
  await expect(card).toContainText(time);
  await expect(card.locator('[data-testid^="appointment-status-"]')).toHaveText(/Booked/);
});
