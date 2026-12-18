import { expect, test } from '@playwright/test';
import { apiLogin, bearer } from '../helpers.js';

const b64url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

test('API-03 a tampered or unsigned token answers 401', async ({ request }) => {
  const token = await apiLogin(request, 'patient');
  const [header, payload, signature] = token.split('.');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());

  const forged = {
    'role raised to admin': `${header}.${b64url({ ...claims, role: 'admin' })}.${signature}`,
    'signature changed': `${header}.${payload}.${signature.slice(0, -4)}AAAA`,
    'alg none': `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({ ...claims, role: 'admin' })}.`,
    garbage: 'not-a-token',
  };
  for (const [label, value] of Object.entries(forged)) {
    const route = label === 'garbage' ? '/api/users/me' : '/api/admin/dashboard';
    const res = await request.get(route, { headers: bearer(value) });
    expect(res.status(), label).toBe(401);
  }
});
