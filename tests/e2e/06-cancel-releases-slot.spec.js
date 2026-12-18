import { expect, test } from '@playwright/test';
import { API_URL } from '../env.js';
import { apiRegister, bearer, doctorByName, firstFreeSlot, uiLoginPatient } from '../helpers.js';

test('UI-06 cancelling an appointment frees its slot again', async ({ page, request }) => {
  const patient = await apiRegister(request, 'Cancel Tester');
  const doctor = await doctorByName(request, 'Farah Qureshi');
  const { date, time } = await firstFreeSlot(request, doctor._id);
  const booked = await request.post(`${API_URL}/api/appointments`, {
    headers: bearer(patient.token),
    data: { docId: doctor._id, slotDate: date, slotTime: time },
  });
  expect(booked.status()).toBe(201);
  const { _id: id } = (await booked.json()).data.appointment;

  const slotsFor = async () =>
    (await (await request.get(`${API_URL}/api/doctors/${doctor._id}/slots?date=${date}`)).json())
      .data.slots;
  expect(await slotsFor()).not.toContain(time);

  await uiLoginPatient(page, patient);
  await page.goto('/appointments');
  await page.getByTestId(`appointment-cancel-${id}`).click();
  await page.getByTestId('cancel-confirm').click();
  await expect(page.getByTestId(`appointment-status-${id}`)).toHaveText(/Cancelled/);

  expect(await slotsFor()).toContain(time);
  await page.goto(`/doctors/${doctor._id}`);
  await page.getByTestId(`date-${date}`).click();
  await expect(page.getByTestId(`slot-${time.replace(':', '')}`)).toBeVisible();
});
