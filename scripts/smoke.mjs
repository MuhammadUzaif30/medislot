// API smoke test: exercises every endpoint, including the negative cases.
// It seeds a throwaway database and starts its own API on a free port, so it needs only MongoDB,
// can run while `npm run dev` is up, and never touches development data.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Stripe from 'stripe';
import { addDays, clinicNow, DAY_SLOTS } from '../backend/src/utils/slots.js';
import { startFakeStripe } from './lib/fake-stripe.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const LOGIN_LIMIT = 10;
const ADMIN = { email: 'admin@medislot.test', password: 'Admin@1234' };
const DOCTOR = { email: 'ayesha.siddiqui@medislot.test', password: 'Doctor@1234' };
const PATIENT = { email: 'patient1@medislot.test', password: 'Patient@1234' };
const NEW_PATIENT = { name: 'Smoke Tester', email: 'smoke@medislot.test', password: 'Smoke1234' };
const WEBHOOK_SECRET = 'whsec_smoke';
const UNKNOWN_ID = '0'.repeat(24);

// ---------------------------------------------------------------- test harness

let baseUrl;
let passed = 0;
const failures = [];
const leaks = [];

function section(title) {
  console.log(`\n${title}`);
}

function check(label, ok, detail = '') {
  if (ok) passed += 1;
  else failures.push(label);
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${label}${ok || !detail ? '' : `\n        ${detail}`}`);
}

/** Lists paths of password-like keys. `errors` is skipped: it maps field names to messages. */
function passwordKeys(value, at = '') {
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) => {
    if (at === '' && key === 'errors') return [];
    const here = `${at}/${key}`;
    return [...(/password|hash/i.test(key) ? [here] : []), ...passwordKeys(child, here)];
  });
}

async function api(method, route, { token, body, form, headers = {} } = {}) {
  const response = await fetch(`${baseUrl}/api${route}`, {
    method,
    headers: {
      ...(token && { authorization: `Bearer ${token}` }),
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...headers,
    },
    body: form ?? (typeof body === 'string' ? body : JSON.stringify(body)),
  });
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // Left as null; expectStatus reports a non-JSON response as a failure
  }
  const found = passwordKeys(json);
  if (found.length > 0 || /\$2[aby]\$\d\d\$/.test(text)) leaks.push(`${method} ${route} ${found}`);
  return { status: response.status, json, data: json?.data, text };
}

/** Sends a request, then checks its status code and the shared response envelope. */
async function expectStatus(status, label, method, route, options) {
  const result = await api(method, route, options);
  const envelopeOk =
    result.json?.success === status < 400 && typeof result.json?.message === 'string';
  check(
    `${label} -> ${status}`,
    result.status === status && envelopeOk,
    `got ${result.status}: ${result.text.slice(0, 300)}`,
  );
  return result;
}

function formOf(fields, image) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  if (image) form.append('image', new Blob([image.bytes], { type: image.type }), image.name);
  return form;
}

// A real 1×1 PNG, padded when a specific file size is needed
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const png = (size = PNG.length) => ({
  name: 'photo.png',
  type: 'image/png',
  bytes: Buffer.concat([PNG, Buffer.alloc(size - PNG.length)]),
});

// ---------------------------------------------------------------- tests

async function testGeneral() {
  section('General');
  await expectStatus(200, 'health', 'GET', '/health');
  const stats = await expectStatus(200, 'public stats', 'GET', '/stats');
  check(
    'stats match the seed',
    JSON.stringify(stats.data) === '{"doctors":12,"specialities":6,"appointments":12}',
    stats.text,
  );
  await expectStatus(404, 'unknown route', 'GET', '/nope');
  await expectStatus(400, 'malformed JSON', 'POST', '/users/login', { body: '{"email":' });
}

async function testPatientAuth() {
  section('Patient accounts');
  const created = await expectStatus(201, 'register', 'POST', '/users/register', {
    body: NEW_PATIENT,
  });
  check('register returns a token', Boolean(created.data?.token));
  await expectStatus(409, 'register duplicate email', 'POST', '/users/register', {
    body: { ...NEW_PATIENT, email: NEW_PATIENT.email.toUpperCase() },
  });
  const invalid = await expectStatus(400, 'register invalid fields', 'POST', '/users/register', {
    body: { name: 'A1', email: 'nope', password: 'short' },
  });
  check(
    'every invalid field gets a message',
    ['name', 'email', 'password'].every((field) => invalid.json?.errors?.[field]),
    JSON.stringify(invalid.json),
  );
  await expectStatus(400, 'password without a number', 'POST', '/users/register', {
    body: { ...NEW_PATIENT, email: 'other@medislot.test', password: 'OnlyLetters' },
  });

  const login = await expectStatus(200, 'login', 'POST', '/users/login', { body: PATIENT });
  await expectStatus(401, 'login wrong password', 'POST', '/users/login', {
    body: { ...PATIENT, password: 'Wrong@1234' },
  });
  await expectStatus(401, 'login unknown email', 'POST', '/users/login', {
    body: { ...PATIENT, email: 'nobody@medislot.test' },
  });
  await expectStatus(400, 'login with a NoSQL operator', 'POST', '/users/login', {
    body: { email: { $gt: '' }, password: { $gt: '' } },
  });
  return { token: login.data.token, newToken: created.data.token };
}

async function testPanelLogins() {
  section('Doctor and admin login');
  const doctor = await expectStatus(200, 'doctor login', 'POST', '/doctor/login', { body: DOCTOR });
  await expectStatus(401, 'doctor wrong password', 'POST', '/doctor/login', {
    body: { ...DOCTOR, password: 'Wrong@1234' },
  });
  await expectStatus(401, 'patient credentials on doctor login', 'POST', '/doctor/login', {
    body: PATIENT,
  });
  const admin = await expectStatus(200, 'admin login', 'POST', '/admin/login', { body: ADMIN });
  await expectStatus(401, 'admin wrong password', 'POST', '/admin/login', {
    body: { ...ADMIN, password: 'Wrong@1234' },
  });

  for (const [role, token, hours] of [
    ['doctor', doctor.data.token, 24],
    ['admin', admin.data.token, 8],
  ]) {
    const payload = jwt.decode(token);
    check(
      `${role} token holds only sub, role and a ${hours} h expiry`,
      Object.keys(payload).sort().join() === 'exp,iat,role,sub' &&
        payload.role === role &&
        payload.exp - payload.iat === hours * 3600,
      JSON.stringify(payload),
    );
  }
  return { doctor: doctor.data.token, admin: admin.data.token };
}

async function testAccessControl(tokens, secret) {
  section('Access control');
  for (const [method, route] of [
    ['GET', '/users/me'],
    ['POST', '/appointments'],
    ['GET', '/appointments/mine'],
    ['POST', `/payments/checkout/${UNKNOWN_ID}`],
    ['GET', '/doctor/dashboard'],
    ['GET', '/admin/dashboard'],
  ]) {
    await expectStatus(401, `no token: ${method} ${route}`, method, route);
  }

  const { sub } = jwt.decode(tokens.patient);
  const expired = jwt.sign({ sub, role: 'patient' }, secret, { expiresIn: -10 });
  const forged = jwt.sign({ sub: 'admin', role: 'admin' }, 'x'.repeat(40));
  const unsigned = jwt.sign({ sub: 'admin', role: 'admin' }, '', { algorithm: 'none' });
  await expectStatus(401, 'expired token', 'GET', '/users/me', { token: expired });
  await expectStatus(401, 'token signed with another key', 'GET', '/admin/dashboard', {
    token: forged,
  });
  await expectStatus(401, 'unsigned token', 'GET', '/admin/dashboard', { token: unsigned });

  for (const [who, token, route] of [
    ['patient', tokens.patient, '/admin/dashboard'],
    ['patient', tokens.patient, '/admin/doctors'],
    ['patient', tokens.patient, '/doctor/appointments'],
    ['doctor', tokens.doctor, '/admin/appointments'],
    ['doctor', tokens.doctor, '/appointments/mine'],
    ['admin', tokens.admin, '/doctor/me'],
    ['admin', tokens.admin, '/users/me'],
  ]) {
    await expectStatus(403, `${who} token on ${route}`, 'GET', route, { token });
  }
}

async function testProfile(token) {
  section('Patient profile');
  await expectStatus(200, 'view profile', 'GET', '/users/me', { token });
  const fields = {
    name: 'Smoke Tester Updated',
    phone: '03001112223',
    'address[line1]': 'House 1',
    'address[line2]': 'Karachi',
    gender: 'other',
    dob: '1990-05-17',
  };
  const updated = await expectStatus(200, 'update with an image', 'PUT', '/users/me', {
    token,
    form: formOf(fields, png()),
  });
  const { user } = (await api('GET', '/users/me', { token })).data;
  check(
    'changes persist',
    user.name === fields.name &&
      user.phone === fields.phone &&
      user.address.line1 === 'House 1' &&
      user.gender === 'other' &&
      user.dob.startsWith('1990-05-17'),
    JSON.stringify(user),
  );
  const image = await fetch(`${baseUrl}${updated.data.user.image}`);
  check('uploaded image is served', image.ok && image.headers.get('content-type') === 'image/png');

  const twoMb = 2 * 1024 * 1024;
  await expectStatus(200, 'image of exactly 2 MB', 'PUT', '/users/me', {
    token,
    form: formOf({}, png(twoMb)),
  });
  check(
    'replaced image is deleted',
    (await fetch(`${baseUrl}${updated.data.user.image}`)).status === 404,
  );
  await expectStatus(400, 'image over 2 MB', 'PUT', '/users/me', {
    token,
    form: formOf({}, png(twoMb + 1)),
  });
  await expectStatus(400, 'script disguised as a PNG', 'PUT', '/users/me', {
    token,
    form: formOf(
      {},
      { name: 'x.png', type: 'image/png', bytes: Buffer.from('<script>1</script>') },
    ),
  });
  for (const [label, body] of [
    ['bad phone', { phone: '12345' }],
    ['future date of birth', { dob: addDays(clinicNow().date, 1) }],
    ['impossible date of birth', { dob: '2001-02-30' }],
    ['age over 120', { dob: '1850-01-01' }],
    ['unknown gender', { gender: 'robot' }],
    ['digits in name', { name: 'R2 D2' }],
  ]) {
    await expectStatus(400, label, 'PUT', '/users/me', { token, body });
  }
  const sneaky = await api('PUT', '/users/me', {
    token,
    body: { email: 'x@y.com', role: 'admin' },
  });
  check('email can’t be changed here', sneaky.data?.user.email === NEW_PATIENT.email);
}

async function testDoctors() {
  section('Doctors and slots');
  const { data } = await expectStatus(200, 'list doctors', 'GET', '/doctors');
  check(
    '12 doctors, one unavailable',
    data.doctors.length === 12 && data.doctors.filter((d) => !d.available).length === 1,
  );
  check(
    'public list hides login emails',
    data.doctors.every((d) => !('email' in d)),
  );
  const filtered = await expectStatus(
    200,
    'filter by speciality',
    'GET',
    '/doctors?speciality=Dermatologist',
  );
  check(
    'filter returns only that speciality',
    filtered.data.doctors.length === 2 &&
      filtered.data.doctors.every((d) => d.speciality === 'Dermatologist'),
  );
  await expectStatus(400, 'filter by unknown speciality', 'GET', '/doctors?speciality=Wizard');

  const doctor = data.doctors.find((d) => d.name === 'Ayesha Siddiqui');
  const unavailable = data.doctors.find((d) => !d.available);
  await expectStatus(200, 'doctor detail', 'GET', `/doctors/${doctor._id}`);
  await expectStatus(404, 'unknown doctor', 'GET', `/doctors/${UNKNOWN_ID}`);
  await expectStatus(400, 'malformed doctor id', 'GET', '/doctors/abc');
  check('portrait is served', (await fetch(`${baseUrl}${doctor.image}`)).ok);

  const today = clinicNow().date;
  const slotsOn = (date, id = doctor._id) => `/doctors/${id}/slots?date=${date}`;
  const tomorrow = await expectStatus(200, 'slots for tomorrow', 'GET', slotsOn(addDays(today, 1)));
  check(
    'a seeded booking is missing from the free slots',
    tomorrow.data.slots.length === DAY_SLOTS.length - 1 && !tomorrow.data.slots.includes('10:30'),
  );
  const now = await expectStatus(200, 'slots for today', 'GET', slotsOn(today));
  check(
    'today lists only future slots',
    now.data.slots.every((slot) => slot > clinicNow().time),
  );
  await expectStatus(200, 'slots on the last open day', 'GET', slotsOn(addDays(today, 6)));
  await expectStatus(400, 'slots past the window', 'GET', slotsOn(addDays(today, 7)));
  await expectStatus(400, 'slots without a date', 'GET', `/doctors/${doctor._id}/slots`);
  const none = await expectStatus(
    200,
    'slots of an unavailable doctor',
    'GET',
    slotsOn(addDays(today, 1), unavailable._id),
  );
  check('unavailable doctor has no slots', none.data.slots.length === 0);
  return { doctor, unavailable };
}

async function testBooking(tokens, { doctor, unavailable }) {
  section('Booking');
  const today = clinicNow().date;
  const slot = { docId: doctor._id, slotDate: addDays(today, 2), slotTime: '16:00' };
  const book = (status, label, body, token = tokens.newPatient) =>
    expectStatus(status, label, 'POST', '/appointments', { token, body });
  const isFree = async () => {
    const { data } = await api('GET', `/doctors/${slot.docId}/slots?date=${slot.slotDate}`);
    return data.slots.includes(slot.slotTime);
  };

  const { data } = await book(201, 'book a free slot', slot);
  check(
    'booking snapshots the fee and starts as booked',
    data.appointment.amount === doctor.fees && data.appointment.displayStatus === 'booked',
  );
  check('booked slot is no longer free', !(await isFree()));
  await book(409, 'book the same slot again', slot, tokens.patient);
  await book(400, 'unavailable doctor', { ...slot, docId: unavailable._id });
  await book(404, 'unknown doctor', { ...slot, docId: UNKNOWN_ID });
  await book(400, 'past date', { ...slot, slotDate: addDays(today, -1) });
  await book(400, 'date past the window', { ...slot, slotDate: addDays(today, 7) });
  await book(400, 'time off the 30-minute grid', { ...slot, slotTime: '16:15' });
  await book(400, 'time before opening', { ...slot, slotTime: '09:30' });
  await book(400, 'time after the last slot', { ...slot, slotTime: '21:00' });
  await book(400, 'missing fields', {});
  await expectStatus(401, 'book without a token', 'POST', '/appointments', { body: slot });

  const id = data.appointment._id;
  const mine = await expectStatus(200, 'list my appointments', 'GET', '/appointments/mine', {
    token: tokens.newPatient,
  });
  check('list holds only my booking', mine.data.appointments.map((a) => a._id).join() === id);

  const cancel = (status, label, token) =>
    expectStatus(status, label, 'PATCH', `/appointments/${id}/cancel`, { token });
  await cancel(403, 'cancel someone else’s appointment', tokens.patient);
  const cancelled = await cancel(200, 'cancel my appointment', tokens.newPatient);
  check('cancellation records who did it', cancelled.data.appointment.cancelledBy === 'patient');
  await cancel(409, 'cancel twice', tokens.newPatient);
  await expectStatus(
    404,
    'cancel an unknown appointment',
    'PATCH',
    `/appointments/${UNKNOWN_ID}/cancel`,
    {
      token: tokens.patient,
    },
  );
  check('cancelling releases the slot', await isFree());
  await book(201, 'rebook the released slot', slot, tokens.patient);

  const contested = { ...slot, slotTime: '18:30' };
  const race = await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      api('POST', '/appointments', {
        token: i % 2 ? tokens.patient : tokens.newPatient,
        body: contested,
      }),
    ),
  );
  const statuses = race.map((r) => r.status);
  check(
    '20 simultaneous bookings of one slot: one 201, nineteen 409',
    statuses.filter((s) => s === 201).length === 1 &&
      statuses.filter((s) => s === 409).length === 19,
    statuses.join(),
  );
  return id;
}

async function testPayments(tokens, { doctor }, cancelledId, fakeStripe) {
  section('Payments (against a fake Stripe)');
  const { patient: token, newPatient } = tokens;
  const bookAt = async (slotTime) => {
    const body = { docId: doctor._id, slotDate: addDays(clinicNow().date, 4), slotTime };
    return (await api('POST', '/appointments', { token, body })).data.appointment;
  };
  const checkout = (status, label, id, as = token) =>
    expectStatus(status, label, 'POST', `/payments/checkout/${id}`, { token: as });
  const verify = (status, label, id, as = token) =>
    expectStatus(status, label, 'GET', `/payments/verify?session_id=${id}`, { token: as });
  const find = async (id) =>
    (await api('GET', '/appointments/mine', { token })).data.appointments.find((a) => a._id === id);
  const latestSession = () => [...fakeStripe.sessions.values()].at(-1);

  await checkout(404, 'pay for an unknown appointment', UNKNOWN_ID);
  await checkout(400, 'pay with a malformed ID', 'abc');
  await checkout(409, 'pay for a cancelled appointment', cancelledId, newPatient);

  const booking = await bookAt('10:00');
  await checkout(403, 'pay for someone else’s appointment', booking._id, newPatient);
  const first = await checkout(200, 'start checkout', booking._id);
  const session = latestSession();
  check('checkout returns the Stripe page', first.data.url === session.url, first.text);
  check(
    'Stripe is asked for the fee in paisa',
    session.currency === 'pkr' && session.amount_total === booking.amount * 100,
    JSON.stringify(session),
  );
  const again = await checkout(200, 'start checkout again', booking._id);
  check(
    'an open checkout is reused',
    again.data.url === first.data.url && fakeStripe.sessions.size === 1,
  );

  const early = await verify(200, 'verify before paying', session.id);
  check(
    'nothing is marked paid yet',
    early.data.paid === false && early.data.appointment.displayStatus === 'booked',
  );
  fakeStripe.pay(session.id);
  await verify(403, 'verify someone else’s payment', session.id, newPatient);
  const paid = await verify(200, 'verify after paying', session.id);
  check(
    'appointment becomes paid',
    paid.data.paid === true && paid.data.appointment.displayStatus === 'paid',
    paid.text,
  );
  const repeat = await verify(200, 'verify twice', session.id);
  check(
    'verifying twice changes nothing',
    repeat.data.appointment.paidAt === paid.data.appointment.paidAt,
  );
  check('the session ID is not exposed', !paid.text.includes('cs_test_'));
  await checkout(409, 'pay twice', booking._id);
  await verify(404, 'verify an unknown session', 'cs_test_unknown');
  await verify(400, 'verify a malformed session', 'nope');

  const dropped = await bookAt('10:30');
  await checkout(200, 'start checkout, then cancel', dropped._id);
  await api('PATCH', `/appointments/${dropped._id}/cancel`, { token });
  check('cancelling closes the payment page', latestSession().status === 'expired');

  const slow = await bookAt('11:30');
  await checkout(200, 'start checkout with a slow payment method', slow._id);
  const slowSession = fakeStripe.payLater(latestSession().id);
  const waiting = await verify(200, 'verify a payment in progress', slowSession.id);
  check('it is processing, not paid', waiting.data.processing && !waiting.data.paid);
  await checkout(409, 'pay again while it is processing', slow._id);

  const hooked = await bookAt('11:00');
  await checkout(200, 'start checkout for the webhook', hooked._id);
  const payload = JSON.stringify({
    id: 'evt_smoke',
    object: 'event',
    type: 'checkout.session.completed',
    data: { object: fakeStripe.pay(latestSession().id) },
  });
  const sendHook = (status, label, secret) =>
    expectStatus(status, label, 'POST', '/payments/webhook', {
      body: payload,
      headers: {
        'stripe-signature': Stripe.webhooks.generateTestHeaderString({ payload, secret }),
      },
    });
  await sendHook(400, 'webhook with a wrong signature', 'whsec_wrong');
  check('a forged webhook changes nothing', (await find(hooked._id)).displayStatus === 'booked');
  await sendHook(200, 'webhook', WEBHOOK_SECRET);
  const afterHook = await find(hooked._id);
  check('webhook marks the appointment paid', afterHook.displayStatus === 'paid');
  await sendHook(200, 'webhook delivered twice', WEBHOOK_SECRET);
  check('a repeat changes nothing', (await find(hooked._id)).paidAt === afterHook.paidAt);
}

async function testDoctorPanel(tokens, { doctor }, cancelledId) {
  section('Doctor panel');
  const { doctor: token } = tokens;
  const makeBooking = async (slotTime) => {
    const body = { docId: doctor._id, slotDate: addDays(clinicNow().date, 3), slotTime };
    return (await api('POST', '/appointments', { token: tokens.patient, body })).data.appointment
      ._id;
  };
  const toComplete = await makeBooking('11:00');
  const toCancel = await makeBooking('11:30');
  const act = (status, label, id, action) =>
    expectStatus(status, label, 'PATCH', `/doctor/appointments/${id}/${action}`, { token });

  const list = await expectStatus(200, 'list own appointments', 'GET', '/doctor/appointments', {
    token,
  });
  check(
    'list holds only this doctor’s',
    list.data.appointments.every((a) => a.docId === doctor._id),
  );

  const before = (await api('GET', '/doctor/dashboard', { token })).data;
  const done = await act(200, 'complete an appointment', toComplete, 'complete');
  check('status becomes completed', done.data.appointment.displayStatus === 'completed');
  await act(409, 'cancel a completed appointment', toComplete, 'cancel');
  const cancelled = await act(200, 'cancel an appointment', toCancel, 'cancel');
  check('cancellation records the doctor', cancelled.data.appointment.cancelledBy === 'doctor');
  await act(409, 'complete a cancelled appointment', cancelledId, 'complete');

  const all = await api('GET', '/admin/appointments', { token: tokens.admin });
  const foreign = all.data.appointments.find(
    (a) => a.docId !== doctor._id && a.status === 'booked',
  );
  await act(403, 'complete another doctor’s appointment', foreign._id, 'complete');

  const after = await expectStatus(200, 'dashboard', 'GET', '/doctor/dashboard', { token });
  const own = all.data.appointments.filter((a) => a.docId === doctor._id);
  const earned = own.filter((a) => ['paid', 'completed'].includes(a.displayStatus));
  check(
    'earnings rise by the completed fee',
    after.data.earnings === before.earnings + doctor.fees,
  );
  check(
    'dashboard matches the appointment list',
    after.data.appointments === own.length &&
      after.data.earnings === earned.reduce((sum, a) => sum + a.amount, 0) &&
      after.data.patients === new Set(own.map((a) => a.userId)).size &&
      after.data.latestAppointments.length === 5,
  );

  await expectStatus(200, 'view profile', 'GET', '/doctor/me', { token });
  const update = {
    fees: 2750,
    about: 'Updated by the smoke test.',
    address: { line1: 'Room 2' },
    available: false,
  };
  const saved = await expectStatus(200, 'update profile', 'PUT', '/doctor/me', {
    token,
    body: update,
  });
  check(
    'profile changes are saved',
    saved.data.doctor.fees === 2750 &&
      saved.data.doctor.available === false &&
      saved.data.doctor.address.line1 === 'Room 2' &&
      saved.data.doctor.address.line2 === doctor.address.line2,
    JSON.stringify(saved.data),
  );
  for (const [label, fees, status] of [
    ['fee below 500', 499, 400],
    ['fee of 500', 500, 200],
    ['fee of 50,000', 50_000, 200],
    ['fee above 50,000', 50_001, 400],
    ['fractional fee', 999.5, 400],
  ]) {
    await expectStatus(status, label, 'PUT', '/doctor/me', { token, body: { fees } });
  }
  await expectStatus(400, 'about over 1,000 characters', 'PUT', '/doctor/me', {
    token,
    body: { about: 'a'.repeat(1001) },
  });
}

async function testAdmin(tokens) {
  section('Admin panel');
  const { admin: token } = tokens;
  const fields = {
    name: 'Rabia Anwar',
    email: 'rabia.anwar@medislot.test',
    password: 'Doctor@1234',
    speciality: 'Neurologist',
    degree: 'MBBS, FCPS',
    experience: '7',
    about: 'Added by the smoke test.',
    fees: '3200',
    'address[line1]': '1 Test Road',
    'address[line2]': 'Lahore',
  };
  const add = (status, label, changes = {}, image = png()) =>
    expectStatus(status, label, 'POST', '/admin/doctors', {
      token,
      form: formOf({ ...fields, ...changes }, image),
    });

  const created = await add(201, 'add a doctor');
  const id = created.data.doctor._id;
  await add(409, 'add a duplicate email');
  await add(400, 'add without an image', { email: 'a@medislot.test' }, null);
  await add(400, 'add with an unknown speciality', { speciality: 'Wizard' });
  await add(400, 'add with a blank experience', { experience: '' });
  const empty = await expectStatus(400, 'add with an empty form', 'POST', '/admin/doctors', {
    token,
    form: formOf({ name: '' }),
  });
  check(
    'empty form reports every field',
    Object.keys(empty.json.errors).length === 10,
    JSON.stringify(empty.json),
  );
  await expectStatus(400, 'form field with a NoSQL operator', 'POST', '/admin/doctors', {
    token,
    form: formOf({ ...fields, 'email[$ne]': 'x' }, png()),
  });
  await expectStatus(403, 'patient adds a doctor', 'POST', '/admin/doctors', {
    token: tokens.patient,
    form: formOf(fields, png()),
  });
  const listed = await api('GET', '/doctors?speciality=Neurologist');
  check(
    'new doctor appears publicly',
    listed.data.doctors.some((d) => d._id === id),
  );
  await expectStatus(200, 'new doctor can log in', 'POST', '/doctor/login', {
    body: { email: fields.email, password: fields.password },
  });

  const all = await expectStatus(200, 'list doctors', 'GET', '/admin/doctors', { token });
  check('admin list has 13 doctors', all.data.doctors.length === 13);

  const toggle = (label, body) =>
    expectStatus(200, label, 'PATCH', `/admin/doctors/${id}/availability`, { token, body });
  const slot = { docId: id, slotDate: addDays(clinicNow().date, 1), slotTime: '12:30' };
  const book = (status, label) =>
    expectStatus(status, label, 'POST', '/appointments', { token: tokens.patient, body: slot });
  const off = await toggle('toggle availability');
  check('toggle turned it off', off.data.doctor.available === false);
  await book(400, 'book after toggling off');
  const on = await toggle('set availability explicitly', { available: true });
  check('explicit value turned it on', on.data.doctor.available === true);
  const booking = await book(201, 'book after toggling on');
  await expectStatus(
    404,
    'toggle an unknown doctor',
    'PATCH',
    `/admin/doctors/${UNKNOWN_ID}/availability`,
    { token },
  );

  const cancelRoute = `/admin/appointments/${booking.data.appointment._id}/cancel`;
  const cancelled = await expectStatus(200, 'cancel any appointment', 'PATCH', cancelRoute, {
    token,
  });
  check('cancellation records the admin', cancelled.data.appointment.cancelledBy === 'admin');
  await expectStatus(409, 'cancel it twice', 'PATCH', cancelRoute, { token });

  const { data } = await expectStatus(200, 'list appointments', 'GET', '/admin/appointments', {
    token,
  });
  const createdTimes = data.appointments.map((a) => a.createdAt);
  check(
    'appointments are newest first',
    createdTimes.join() === createdTimes.toSorted().reverse().join(),
  );
  const stats = (await expectStatus(200, 'dashboard', 'GET', '/admin/dashboard', { token })).data;
  const earned = data.appointments.filter((a) => ['paid', 'completed'].includes(a.displayStatus));
  check(
    'dashboard matches the lists',
    stats.doctors === 13 &&
      stats.patients === 4 &&
      stats.appointments === data.appointments.length &&
      stats.revenue === earned.reduce((sum, a) => sum + a.amount, 0) &&
      stats.latestAppointments.length === 5,
    JSON.stringify(stats),
  );
}

/** Runs last, because it uses up the patient login allowance for a minute. */
async function testRateLimit() {
  section('Login rate limit');
  const statuses = [];
  for (let i = 0; i <= LOGIN_LIMIT; i += 1) {
    const { status } = await api('POST', '/users/login', {
      body: { ...PATIENT, password: 'Wrong@1' },
    });
    statuses.push(status);
  }
  check('repeated logins are blocked with 429', statuses.at(-1) === 429, statuses.join());
}

// ---------------------------------------------------------------- environment

async function freePort() {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  server.close();
  await once(server, 'close');
  return port;
}

async function waitUntilUp(child) {
  for (let i = 0; i < 100; i += 1) {
    if (child.exitCode !== null)
      throw new Error('The API stopped while starting. See the log above.');
    const up = await fetch(`${baseUrl}/api/health`).then(
      (r) => r.ok,
      () => false,
    );
    if (up) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('The API did not start within 20 seconds.');
}

async function main() {
  const uploadDir = await mkdtemp(path.join(os.tmpdir(), 'medislot-smoke-'));
  const port = await freePort();
  const fakeStripe = await startFakeStripe();
  const secret = 'smoke-test-secret-that-is-long-enough-to-pass';
  const mongoUri = `${process.env.SMOKE_MONGO_URL ?? 'mongodb://127.0.0.1:27017'}/medislot_smoke`;
  // Real environment variables win over backend/.env, so the run is the same on every machine
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    PORT: String(port),
    MONGODB_URI: mongoUri,
    JWT_SECRET: secret,
    ADMIN_EMAIL: ADMIN.email,
    ADMIN_PASSWORD: ADMIN.password,
    LOGIN_RATE_LIMIT_MAX: String(LOGIN_LIMIT),
    UPLOAD_DIR: uploadDir,
    CLOUDINARY_CLOUD_NAME: '',
    CLOUDINARY_API_KEY: '',
    CLOUDINARY_API_SECRET: '',
    STRIPE_SECRET_KEY: 'sk_test_smoke',
    STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
    STRIPE_API_URL: fakeStripe.url,
  };
  baseUrl = `http://127.0.0.1:${port}`;

  let server;
  try {
    const seed = spawn(process.execPath, ['scripts/seed.mjs'], {
      cwd: ROOT,
      env,
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    const [code] = await once(seed, 'exit');
    if (code !== 0) throw new Error('Seeding failed. Is MongoDB running? (docker compose up -d)');

    server = spawn(process.execPath, ['backend/src/server.js'], {
      cwd: ROOT,
      env,
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    await waitUntilUp(server);

    await testGeneral();
    const patient = await testPatientAuth();
    const panel = await testPanelLogins();
    const tokens = { patient: patient.token, newPatient: patient.newToken, ...panel };
    await testAccessControl(tokens, secret);
    await testProfile(tokens.newPatient);
    const doctors = await testDoctors();
    const cancelledId = await testBooking(tokens, doctors);
    await testPayments(tokens, doctors, cancelledId, fakeStripe);
    await testDoctorPanel(tokens, doctors, cancelledId);
    await testAdmin(tokens);
    await testRateLimit();

    section('Secrets');
    check(
      'no response contained a password field or hash',
      leaks.length === 0,
      leaks.join('\n        '),
    );
  } finally {
    fakeStripe.close();
    if (server && server.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 }).then(
      async () => {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
      },
      () => {},
    );
    await rm(uploadDir, { recursive: true, force: true });
  }

  console.log(`\n${passed} passed, ${failures.length} failed`);
  for (const label of failures) console.log(`  FAIL  ${label}`);
  if (failures.length > 0) process.exitCode = 1;
}

try {
  await main();
} catch (error) {
  console.error(`\nSmoke test stopped early: ${error.message}`);
  process.exitCode = 1;
}
