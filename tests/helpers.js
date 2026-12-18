import { expect } from '@playwright/test';
import { ACCOUNTS, API_URL, PANEL_URL } from './env.js';

export const PATIENT_PASSWORD = 'Patient@1234';

/** A unique email per call, so tests never clash with seed data or each other. */
export const uniqueEmail = (tag) =>
  `${tag}.${Date.now()}${Math.floor(Math.random() * 1e4)}@medislot.test`;

/** Registers a patient through the API and returns { token, user, email, password }. */
export async function apiRegister(request, name = 'Test Patient') {
  const email = uniqueEmail('e2e');
  const res = await request.post(`${API_URL}/api/users/register`, {
    data: { name, email, password: PATIENT_PASSWORD },
  });
  expect(res.status(), await res.text()).toBe(201);
  const { data } = await res.json();
  return { ...data, email, password: PATIENT_PASSWORD };
}

export async function apiLogin(request, role = 'patient', account = ACCOUNTS[role]) {
  const path = {
    patient: '/api/users/login',
    doctor: '/api/doctor/login',
    admin: '/api/admin/login',
  }[role];
  const res = await request.post(`${API_URL}${path}`, { data: account });
  expect(res.status(), await res.text()).toBe(200);
  return (await res.json()).data.token;
}

export const bearer = (token) => ({ Authorization: `Bearer ${token}` });

export async function listDoctors(request) {
  const res = await request.get(`${API_URL}/api/doctors`);
  return (await res.json()).data.doctors;
}

export async function doctorByName(request, name) {
  const doctor = (await listDoctors(request)).find((d) => d.name === name);
  if (!doctor) throw new Error(`No seeded doctor called ${name}`);
  return doctor;
}

/** The first date in the booking window that still has a free slot, and that slot. */
export async function firstFreeSlot(request, docId) {
  const today = new Date();
  for (let i = 0; i < 7; i += 1) {
    const day = new Date(today.getTime() + i * 86_400_000);
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Karachi' }).format(day);
    const res = await request.get(`${API_URL}/api/doctors/${docId}/slots?date=${date}`);
    if (!res.ok()) continue;
    const { slots } = (await res.json()).data;
    if (slots.length) return { date, time: slots[0], slots };
  }
  throw new Error('No free slot in the booking window');
}

/** Logs a patient in through the website's login form. */
export async function uiLoginPatient(page, { email, password }) {
  await page.goto('/login');
  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('nav-account')).toBeVisible();
}

/** Logs an admin or doctor in through the panel's login form. */
export async function uiLoginPanel(page, role) {
  await page.goto(`${PANEL_URL}/login`);
  await page.getByTestId(`login-role-${role}`).check();
  await page.getByTestId('login-email').fill(ACCOUNTS[role].email);
  await page.getByTestId('login-password').fill(ACCOUNTS[role].password);
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL(new RegExp(`/${role}(/|$)`));
}
