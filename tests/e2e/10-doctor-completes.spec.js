import { expect, test } from '@playwright/test';
import { API_URL, PANEL_URL } from '../env.js';
import { apiLogin, bearer, uiLoginPanel } from '../helpers.js';

test('UI-10 doctor marks a booked appointment as completed', async ({ page, request }) => {
  const token = await apiLogin(request, 'doctor');
  const list = await request.get(`${API_URL}/api/doctor/appointments`, { headers: bearer(token) });
  const target = (await list.json()).data.appointments.find((a) => a.status === 'booked');
  expect(target, 'seed data has a booked appointment for Dr. Ayesha Siddiqui').toBeTruthy();

  await uiLoginPanel(page, 'doctor');
  await page.goto(`${PANEL_URL}/doctor/appointments`);
  await expect(page.getByTestId(`appointment-status-${target._id}`)).toHaveText(/Booked|Paid/);
  await page.getByTestId(`appointment-actions-${target._id}`).click();
  await page.getByTestId(`appointment-complete-${target._id}`).click();
  await page.getByTestId('confirm-submit').click();
  await expect(page.getByTestId(`appointment-status-${target._id}`)).toHaveText(/Completed/);
  await expect(page.getByTestId(`appointment-actions-${target._id}`)).toHaveCount(0);

  const after = await request.get(`${API_URL}/api/doctor/appointments`, { headers: bearer(token) });
  const updated = (await after.json()).data.appointments.find((a) => a._id === target._id);
  expect(updated.status).toBe('completed');
});
