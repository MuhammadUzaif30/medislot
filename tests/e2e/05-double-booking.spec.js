import { expect, test } from '@playwright/test';
import { API_URL } from '../env.js';
import { apiRegister, bearer, doctorByName, firstFreeSlot, uiLoginPatient } from '../helpers.js';

test('UI-05 a slot taken by another patient cannot be booked again', async ({ page, request }) => {
  const first = await apiRegister(request, 'First Patient');
  const second = await apiRegister(request, 'Second Patient');
  const doctor = await doctorByName(request, 'Sana Mirza');
  const { date, time } = await firstFreeSlot(request, doctor._id);

  // The second patient has the slot on screen while the first patient takes it
  await uiLoginPatient(page, second);
  await page.goto(`/doctors/${doctor._id}`);
  await page.getByTestId(`date-${date}`).click();
  await page.getByTestId(`slot-${time.replace(':', '')}`).click();

  const taken = await request.post(`${API_URL}/api/appointments`, {
    headers: bearer(first.token),
    data: { docId: doctor._id, slotDate: date, slotTime: time },
  });
  expect(taken.status()).toBe(201);

  await page.getByTestId('booking-submit').click();
  await expect(page.getByTestId('booking-error')).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/doctors/${doctor._id}`));
  await expect(page.getByTestId(`slot-${time.replace(':', '')}`)).toHaveCount(0);

  // And the API refuses it directly with 409
  const again = await request.post(`${API_URL}/api/appointments`, {
    headers: bearer(second.token),
    data: { docId: doctor._id, slotDate: date, slotTime: time },
  });
  expect(again.status()).toBe(409);
});
