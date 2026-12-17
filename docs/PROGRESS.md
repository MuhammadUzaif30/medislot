# MediSlot: progress log

Update this at the end of every phase. Keep it short and factual.

## Status
| Phase | Status | Commit / tag | Notes |
|---|---|---|---|
| P1 Foundation + backend | done | `P1: …` | All acceptance checks pass; smoke 146/146 |
| P2 Design system + landing | not started | | |
| P3 Patient app | not started | | |
| P4 Admin + doctor panel | not started | | |
| P5 Stripe + polish + freeze | not started | | |
| P8 Automation | not started | | |
| P9 Non-functional | not started | | |

## How to run (keep current)
```bash
npm install                                # once; installs every workspace
cp backend/.env.example backend/.env       # once; then set JWT_SECRET
docker compose up -d                       # MongoDB on 27017
npm run seed                               # wipe the DB and load demo data
npm run dev                                # API on http://localhost:4000
```
- `npm run smoke`: needs only MongoDB. It starts its own API on a free port with a throwaway `medislot_smoke` database.
- `npm run lint`, `npm run format`
- Optional DB browser: `docker compose --profile tools up -d`, then http://localhost:8081
- Seeded appointments are relative to the day you seed, so re-run `npm run seed` if they look stale.

## Default accounts
| Role | Email | Password |
|---|---|---|
| Admin | `admin@medislot.test` (from `backend/.env`) | `Admin@1234` |
| Doctor (12) | `ayesha.siddiqui@medislot.test`, or any `<firstname>.<lastname>@medislot.test` | `Doctor@1234` |
| Patient (3) | `patient1@medislot.test` to `patient3@medislot.test` | `Patient@1234` |

Kamran Malik (Gastroenterologist) is the doctor seeded as unavailable.

## API notes for the UI phases
- Validation errors: `{ success: false, message, errors: { <field>: <message> } }`. Nested fields use dots (`address.line1`).
- Data keys: `{ token, user | doctor | admin }` on login, `{ user }`, `{ doctor }`, `{ doctors }`, `{ appointment }`, `{ appointments }`, and slots as `{ date, available, slots: ["10:00", …] }`.
- Use `displayStatus` (`booked|paid|cancelled|completed`) for badges.
- Local image URLs are relative (`/uploads/…`, `/static/…`); Cloudinary URLs are absolute. Proxy `/api`, `/uploads` and `/static` to port 4000 in Vite.
- Dashboards also return `byStatus` and `trend` (appointments per day by slot date: the past 7 days, today and the next 6) for the P4 chart.
- Names are stored without "Dr."; the UI adds it.

## Decisions
_Record any choice not fixed by the docs: what was chosen and why (one line each)._

**P1**
- npm workspaces with one root lockfile, so one `npm install` sets up everything. `frontend` and `admin` join `workspaces` and `npm run dev` when they are created.
- zod schemas, env loading and the DB connection live in `backend/src/utils/`, to keep to the folder layout in CLAUDE.md.
- Express 5, because it forwards async errors to the central handler without wrappers.
- The double-booking index filters on `status in [booked, completed]`, because MongoDB partial indexes don't support `$ne`. The effect is the same as `!= cancelled`.
- Changing an already cancelled or completed appointment returns 409. Acting on someone else's appointment returns 403. Malformed IDs return 400.
- Earnings and revenue count appointments whose display status is paid or completed. Cancelled ones never count, even if they were paid.
- A doctor's patient count is the number of distinct patients across all their appointments, whatever the status.
- Registering also logs the patient in (returns a token).
- Public doctor endpoints leave out the doctor's email, because it is their login.
- `GET /doctors/:id/slots` returns 400 for dates outside the window and an empty list for an unavailable doctor.
- `PATCH /admin/doctors/:id/availability` flips the value, or sets it when the body has `{ available }`.
- Adding a doctor requires an image and address line 1. Limits the spec doesn't give: degree 2–100 characters, address lines ≤ 120.
- Names accept letters from any alphabet. Uploaded images are checked by their content, not only their extension or MIME type.
- The login limit is 10 per minute per IP for each login route. `LOGIN_RATE_LIMIT_MAX` can raise it for automated or load tests in Part B.
- Seeding refuses to run when `NODE_ENV=production`.
- Extra route `GET /api/health`, used by the smoke test.

## Known issues / limitations
_Anything incomplete or worth noting for testing._
- `/payments/*` returns 501 until P5 (planned). `npm run hero` has no script behind it until P2 (planned).
- Cloudinary uploads are implemented but untested, because no keys are configured. Local disk storage is tested.
- A patient can book two different doctors at the same date and time; the spec doesn't forbid it.
- A doctor can complete an appointment before its slot time; the spec doesn't forbid it.
- Logging out is client-side only: a token stays valid until it expires.
- List endpoints are not paginated.
