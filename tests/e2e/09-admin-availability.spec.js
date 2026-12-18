import { expect, test } from '@playwright/test';
import { API_URL, PANEL_URL } from '../env.js';
import {
  apiLogin,
  apiRegister,
  bearer,
  doctorByName,
  firstFreeSlot,
  uiLoginPanel,
} from '../helpers.js';

test('UI-09 a doctor marked unavailable by the admin cannot be booked', async ({
  page,
  request,
}) => {
  const doctor = await doctorByName(request, 'Hina Baig');
  const { date, time } = await firstFreeSlot(request, doctor._id);

  await uiLoginPanel(page, 'admin');
  await page.goto(`${PANEL_URL}/admin/doctors`);
  const toggle = page.getByTestId(`doctor-availability-${doctor._id}`);
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect.poll(async () => (await doctorByName(request, 'Hina Baig')).available).toBe(false);

  await page.goto(`/doctors/${doctor._id}`);
  await expect(page.getByTestId('booking-unavailable')).toBeVisible();
  await expect(page.getByTestId('booking-submit')).toHaveCount(0);

  const patient = await apiRegister(request, 'Blocked Patient');
  const res = await request.post(`${API_URL}/api/appointments`, {
    headers: bearer(patient.token),
    data: { docId: doctor._id, slotDate: date, slotTime: time },
  });
  expect(res.status()).toBeGreaterThanOrEqual(400);
  expect(res.status()).toBeLessThan(500);

  // Put the seed data back for later tests
  const admin = await apiLogin(request, 'admin');
  const restore = await request.patch(`${API_URL}/api/admin/doctors/${doctor._id}/availability`, {
    headers: bearer(admin),
    data: { available: true },
  });
  expect(restore.ok()).toBeTruthy();
});
