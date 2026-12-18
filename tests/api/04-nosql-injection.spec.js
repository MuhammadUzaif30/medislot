import { expect, test } from '@playwright/test';

test('API-04 NoSQL-injection login payloads are rejected and leak nothing', async ({ request }) => {
  const payloads = [
    { email: { $ne: null }, password: { $ne: null } },
    { email: 'patient1@medislot.test', password: { $gt: '' } },
    { email: { $regex: '.*' }, password: 'Patient@1234' },
    { 'email.$ne': 'x', password: 'x' },
  ];
  for (const data of payloads) {
    for (const path of ['/api/users/login', '/api/admin/login', '/api/doctor/login']) {
      const res = await request.post(path, { data });
      const body = await res.json();
      expect(res.status(), `${path} ${JSON.stringify(data)}`).toBe(400);
      expect(body.success).toBe(false);
      expect(body.data?.token).toBeUndefined();
      expect(JSON.stringify(body)).not.toMatch(/\$2[aby]\$/); // no bcrypt hash
    }
  }
});
