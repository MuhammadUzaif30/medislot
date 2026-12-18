import { expect, test } from '@playwright/test';

test('API-01 protected routes without a token answer 401', async ({ request }) => {
  for (const path of [
    '/api/users/me',
    '/api/appointments/mine',
    '/api/admin/dashboard',
    '/api/doctor/dashboard',
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(401);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(typeof body.message).toBe('string');
  }
});
