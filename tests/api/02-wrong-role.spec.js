import { expect, test } from '@playwright/test';
import { apiLogin, bearer } from '../helpers.js';

test('API-02 a patient token on admin and doctor routes answers 403', async ({ request }) => {
  const token = await apiLogin(request, 'patient');
  expect((await request.get('/api/users/me', { headers: bearer(token) })).status()).toBe(200);
  for (const path of [
    '/api/admin/dashboard',
    '/api/admin/doctors',
    '/api/admin/appointments',
    '/api/doctor/appointments',
  ]) {
    const res = await request.get(path, { headers: bearer(token) });
    expect(res.status(), path).toBe(403);
    expect((await res.json()).success).toBe(false);
  }
});
