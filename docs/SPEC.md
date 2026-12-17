# MediSlot: functional spec

## 1. Roles
| Role | How they sign in | Can do |
|---|---|---|
| Patient | Register + login (email/password) | Browse doctors, book, pay, cancel, manage profile |
| Doctor | Login (account created by admin) | See own appointments, complete or cancel them, dashboard, edit own profile |
| Admin | Login with credentials from env (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) | Add doctors, toggle availability, see and cancel all appointments, dashboard |

## 2. Functional requirements (from the submitted report; keep the IDs)
| ID | Requirement |
|---|---|
| FR-01 | A new patient can register with name, email and password. |
| FR-02 | Registration validates input (email format, password ≥ 8 chars) and rejects duplicate emails with a clear message. |
| FR-03 | Patients, doctors and admins authenticate separately; a successful login issues a token. |
| FR-04 | Login with invalid credentials is rejected with an error message. |
| FR-05 | The site lists doctors and supports filtering by speciality. |
| FR-06 | Doctor details show speciality, degree, experience, fee and about. |
| FR-07 | A logged-in patient can book an appointment by choosing an available date and time slot. |
| FR-08 | The same doctor slot cannot be double-booked. |
| FR-09 | Doctors marked unavailable cannot be booked. |
| FR-10 | Booking requires login. |
| FR-11 | A patient sees their appointments with status (booked, paid, cancelled, completed). |
| FR-12 | A patient can cancel an appointment, and the slot is released. |
| FR-13 | A patient can pay the fee online (Stripe test mode) and the payment status updates. |
| FR-14 | A patient can view and update their profile (name, phone, address, gender, date of birth, image). |
| FR-15 | A doctor can view their appointments and mark them completed or cancelled. |
| FR-16 | The doctor dashboard shows earnings, appointment count and patient count. |
| FR-17 | A doctor can update their fee, address, about and availability. |
| FR-18 | An admin can add a doctor with all required fields and a profile image. |
| FR-19 | An admin can change a doctor's availability. |
| FR-20 | An admin can view and cancel all appointments and view dashboard statistics. |
| FR-21 | Features are restricted by role (e.g. a patient token gets 403 on admin or doctor routes). |

NFRs (performance, security, usability, accessibility, compatibility, reliability, maintainability) are NFR-01 to NFR-12 in the report. Build with them in mind:
- fast pages, Lighthouse accessibility ≥ 90 as the goal;
- hashed passwords and no NoSQL injection (sanitize query/body and reject `$` keys);
- XSS-safe rendering;
- consistent appointment and payment data;
- ESLint clean.

## 3. Data models (Mongoose)
**User (patient)**: `name` (2–50), `email` (unique, lowercase), `password` (bcrypt hash, `select: false`), `image` (url, default avatar), `phone`, `address { line1, line2 }`, `gender` (`male|female|other|unspecified`), `dob` (Date), timestamps.

**Doctor**:
- Account: `name`, `email` (unique), `password` (hash, `select: false`), `image`.
- Profile: `speciality` (enum below), `degree`, `experience` (years, 0–50), `about` (≤ 1000 chars), `fees` (PKR), `address { line1, line2 }`.
- Status: `available` (bool, default true), timestamps.

**Appointment**:
- References: `userId`, `docId`, plus snapshots `userData { name, email, image }` and `docData { name, speciality, image, fees }`.
- Slot: `slotDate` (`YYYY-MM-DD`), `slotTime` (`HH:mm`), `amount`.
- Status: `status` (`booked|cancelled|completed`), `paymentStatus` (`unpaid|paid`), `stripeSessionId`, `paidAt`, `cancelledBy` (`patient|doctor|admin`), timestamps.
- **Unique partial index** on `{ docId, slotDate, slotTime }` where `status != 'cancelled'`. This guarantees FR-08 at the database level, even under concurrent requests (return 409).
- Display status shown to users is one of booked, paid, cancelled or completed. It is derived: completed > cancelled > paid (booked + paid) > booked.

**Specialities (fixed enum):** General Physician, Gynecologist, Dermatologist, Pediatrician, Neurologist, Gastroenterologist.

## 4. Auth
- Header: `Authorization: Bearer <token>`. JWT payload `{ sub, role }` with role `patient|doctor|admin`.
- Expiry: patient and doctor 1 day, admin 8 hours. Missing, invalid or expired token → 401. Wrong role → 403.
- Admin credentials come from env; the admin token payload must never contain the password.
- Rate-limit the login endpoints (e.g. 10 per minute per IP).

## 5. API (base `/api`)
Responses use `{ success, message, data }`. Status codes:
- 200/201 on success
- 400 for validation (with field errors)
- 401, 403 and 404 as usual
- 409 for conflict (duplicate email, slot taken)
- 500 is caught by the central handler, which never leaks stack traces

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /users/register | – | FR-01/02 |
| POST | /users/login | – | FR-03/04 |
| GET | /users/me | patient | profile |
| PUT | /users/me | patient | update profile, multipart `image` (FR-14) |
| GET | /doctors?speciality= | – | list available + unavailable (flag shown), no secrets (FR-05) |
| GET | /doctors/:id | – | detail (FR-06) |
| GET | /doctors/:id/slots?date=YYYY-MM-DD | – | free slots for that date |
| POST | /appointments | patient | book `{ docId, slotDate, slotTime }` (FR-07–10) |
| GET | /appointments/mine | patient | list (FR-11) |
| PATCH | /appointments/:id/cancel | patient (owner) | cancel and release the slot (FR-12) |
| POST | /payments/checkout/:appointmentId | patient (owner) | create a Stripe Checkout Session, return its URL (FR-13) |
| GET | /payments/verify?session_id= | patient | retrieve the session, mark paid if `payment_status=paid` |
| POST | /payments/webhook | Stripe signature | optional; same effect as verify, idempotent |
| POST | /doctor/login | – | doctor login |
| GET | /doctor/appointments | doctor | own appointments (FR-15) |
| PATCH | /doctor/appointments/:id/complete | doctor (own) | FR-15 |
| PATCH | /doctor/appointments/:id/cancel | doctor (own) | FR-15 |
| GET | /doctor/dashboard | doctor | earnings (paid + completed), counts, latest 5 (FR-16) |
| GET / PUT | /doctor/me | doctor | view and update fees, address, about, available (FR-17) |
| POST | /admin/login | – | admin login |
| POST | /admin/doctors | admin | add doctor, multipart `image` (FR-18) |
| GET | /admin/doctors | admin | all doctors |
| PATCH | /admin/doctors/:id/availability | admin | toggle (FR-19) |
| GET | /admin/appointments | admin | all, newest first (FR-20) |
| PATCH | /admin/appointments/:id/cancel | admin | FR-20 |
| GET | /admin/dashboard | admin | counts of doctors, patients, appointments, revenue, latest 5 (FR-20) |

## 6. Business and validation rules
- **Booking window:** today + the next 6 days. Times are in Asia/Karachi.
- **Slots:** 30 min, 10:00–21:00 (last slot 20:30). For today, only show future slots.
- The server rejects:
  - past dates or times;
  - dates outside the window;
  - times that are off the 30-minute grid;
  - unavailable doctors (400 + message);
  - slots already taken (409).
- Only `booked` appointments can be cancelled, paid or completed. A `cancelled` or `completed` appointment can't change again. A paid appointment can still be cancelled (refunds are out of scope; show a note).
- Patients can't pay for cancelled appointments. Doctors and admins can't complete a cancelled one.
- **Validation:**

  | Field | Rule |
  |---|---|
  | name | 2–50 letters/spaces |
  | email | RFC-ish format, ≤ 100 chars |
  | password | 8–64 chars, at least one letter and one number |
  | phone | Pakistani mobile `03XXXXXXXXX` (11 digits) or empty |
  | dob | past date, age 0–120 |
  | fees | integer 500–50,000 PKR |
  | experience | integer 0–50 |
  | about | ≤ 1000 |
  | image | jpg/png/webp, ≤ 2 MB |
- Error messages are human and say how to fix the problem ("Password must be at least 8 characters and include a number").
- **Stripe:** use Checkout Sessions with currency `pkr` (if the account rejects PKR, use `usd` and record it in PROGRESS Decisions). The success URL returns to `/appointments?session_id=...` and the page calls `/payments/verify`. Use test keys only from env.

## 7. Seed data (`npm run seed`, wipes the DB first)
- **Admin:** from env (default `admin@medislot.test` / `Admin@1234`).
- **Doctors:** 12 doctors, 2 per speciality, with realistic Pakistani names, degrees, 2–25 years' experience, fees 1,500–6,000, and well-written "about" text.
  - Password for all: `Doctor@1234`. Emails `<firstname>.<lastname>@medislot.test`.
  - One doctor is set `available: false`.
- **Patients:** 3, `patient1..3@medislot.test` / `Patient@1234`, with filled profiles.
- **Appointments:** about 10, covering every status combination (booked unpaid, booked paid, cancelled, completed), spread across doctors and dates.
- **Doctor images:** tasteful generated portrait-style illustrations or monogram avatars made locally (SVG/PNG in the brand palette). Use no stock photos of real people and no network dependency.
