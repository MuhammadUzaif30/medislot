import { expect, test } from '@playwright/test';
import { ACCOUNTS } from '../env.js';
import { uniqueEmail } from '../helpers.js';

test('API-05 registering an email that is already used answers 409', async ({ request }) => {
  const email = uniqueEmail('dup');
  const first = await request.post('/api/users/register', {
    data: { name: 'Dup Tester', email, password: 'Patient@1234' },
  });
  expect(first.status()).toBe(201);
  const firstBody = await first.json();
  expect(JSON.stringify(firstBody)).not.toContain('password');

  for (const again of [email, email.toUpperCase(), ACCOUNTS.patient.email]) {
    const res = await request.post('/api/users/register', {
      data: { name: 'Dup Tester', email: again, password: 'Patient@1234' },
    });
    expect(res.status(), again).toBe(409);
    expect((await res.json()).success).toBe(false);
  }
});
