# MediSlot: progress log

Update this at the end of every phase. Keep it short and factual.

## Status
| Phase | Status | Commit / tag | Notes |
|---|---|---|---|
| P1 Foundation + backend | done | `P1: …` | All acceptance checks pass; smoke 146/146 (148 since P2) |
| P2 Design system + landing | done | `P2: …` | All acceptance checks pass; screenshots in `docs/screens/p2/` |
| P3 Patient app | done | `P3: …` | All acceptance checks pass; screenshots in `docs/screens/p3/` |
| P4 Admin + doctor panel | done | `P4: …` | All acceptance checks pass; screenshots in `docs/screens/p4/` |
| P5 Stripe + polish + freeze | not started | | |
| P8 Automation | not started | | |
| P9 Non-functional | not started | | |

## How to run (keep current)
```bash
npm install                                # once; installs every workspace
cp backend/.env.example backend/.env       # once; then set JWT_SECRET
docker compose up -d                       # MongoDB on 27017
npm run seed                               # wipe the DB and load demo data
npm run dev                                # website on http://localhost:5173, panel on http://localhost:5174, API on http://localhost:4000
```
- `npm run smoke`: needs only MongoDB. It starts its own API on a free port with a throwaway `medislot_smoke` database.
- `npm run lint`, `npm run format`, `npm run build --workspace frontend` (or `admin`)
- `npm run hero`: only needed after changing `assets-raw/hero`; the processed images are committed. Takes a few minutes.
- http://localhost:5173/styleguide shows every base component (development only, not in the build).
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

## Frontend notes for the next phases
- Tokens live in `frontend/src/index.css` (`@theme`). Tailwind's default colours, sizes, radii and shadows are cleared, so only design tokens work.
- Headings use `heading-lg` (titles) or `heading-sm` (cards) plus a size: `text-h1`, `text-h2`, `text-h3`, `text-h4`. Page width is `container-page`. Wrap dark areas in `on-dark` for the light focus ring.
- Base components are in `components/ui/`. Use `useToast()` for toasts and `StateMessage` for empty and error states.
- API reads are query definitions in `lib/queries.js`. `imageUrl()` and `errorMessage()` are in `lib/api.js`.
- Hero copy and framing are edited in `components/landing/hero-scenes.js`; the desktop flight's timing and push-in are in `hero-flight.js`.
- `npm run hero:flight` rebuilds the hero video and is only needed if the clips in `assets-raw/hero/video` change. Needs ffmpeg with libx264 and libvpx-vp9 (set `FFMPEG_PATH` if it isn't on the PATH).
- Login state is in `lib/session.js` (read it with `useSession()`); `lib/api.js` attaches the token and ends the session when the API refuses it. Put pages that need a login under `RequireAuth` in `App.jsx`.
- Queries for the patient's own data start with `PRIVATE_KEY`, so they are cleared on logout.
- Form rules are in `lib/validation.js` (same messages as the API). `showServerErrors()` puts API field errors next to their inputs. A field's message has the id `<input id>-message`, e.g. `login-email-message`.
- Clinic dates and times are in `lib/schedule.js`.
- P5 Stripe: the `pay` mutation in `pages/Appointments.jsx` already calls `/payments/checkout/:id`; add the redirect in `onSuccess`, and the `/payments/verify` call on return.

## Panel notes (`admin/`)
- `@site/…` is an alias for `frontend/src/…`. Tokens, base components and helpers come from there; a change to them affects both apps. If the panel starts using another shared component folder, add it to the `@source` lines in `admin/src/index.css`, or its classes won't be generated.
- Pages are under `/admin` and `/doctor`, each wrapped in `PanelLayout`, which checks the role. Sidebar links and page titles are in `lib/nav.js`.
- Tables become cards below 1024px. Only one version is in the page at a time, so test ids are unique.
- Row actions are in a menu: open `appointment-actions-<id>`, then `appointment-complete-<id>` or `appointment-cancel-<id>`, then `confirm-submit`.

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

**P2**
- Tailwind CSS 4, configured in CSS. `frontend` is now a workspace and part of `npm run dev`.
- Added a public `GET /api/stats` (counts of doctors, specialities and appointments) for the landing stats band; SPEC §5 has no public source for them.
- Desktop hero reworked after P2 at the user's request: one continuous scroll-scrubbed drone shot instead of crossfades (DESIGN.md §6). The footage was generated with Kling 4.0 from the original photos.
- Only two of the four camera moves could be generated for free, so the second half is a push-in on the angle-2 photo. angle-3 and angle-4 appear only in the crossfade version.
- The video is fetched whole before it is shown, because seeking in a streamed file stalls.
- Hero crossfade blur (portrait screens): the outgoing photo fades to a small pre-blurred copy instead of animating `filter`. It looks the same, halves the frame cost and keeps to "animate transform and opacity only".
- Hero copy changes when a scene becomes active rather than being scrubbed, so text is never left half faded when scrolling stops.
- Tabbing to a button in a later hero scene scrolls to that scene. Progress rail ticks are buttons.
- Besides the side gradient, the hero has a soft radial shade behind the copy and light shading at the screen edges, for contrast over the bright façade.
- On phones the middle scenes place copy at the bottom, clear of the building.
- Coral buttons use ink-900 text and status badges use ink-900 text with a coloured dot, because lighter or coloured text fails AA.
- "Top doctors" are the 8 most experienced doctors who are available.
- The "<60 seconds to book" figure is fixed copy. Testimonials carry a line saying they are illustrative.
- Playwright and axe-core are root dev dependencies now, for UI checks. Part B uses them too.

**P3**
- The token is kept in `localStorage`, so a login survives a reload and logging out applies to every tab.
- Login goes to the page that asked for it, otherwise /appointments. Registering goes to /doctors. Logging out of a protected page goes to the home page.
- Choosing a time doesn't need a login; the date and time are kept through login or registration.
- The speciality filter runs in the browser on the loaded list, and is stored in the address (`?speciality=`).
- Only free times are shown. The date starts on tomorrow once today's last slot has started.
- The related-doctors row lists the same speciality first, then other available doctors, because there are only two per speciality.
- /appointments has two groups: "Coming up" (soonest first) and "Past and cancelled" (latest first).
- Profile photos are cropped to a 512px square JPEG in the browser. The 2 MB and file type rules apply to the chosen file.
- The email can't be changed on the profile, because the API doesn't accept it.
- Pages other than the landing page load on demand, to keep the landing page light.

**P4**
- The panel imports the design tokens and base components straight from `frontend/src` instead of keeping a copy or a third package, so the two apps can't drift apart.
- One login is active at a time per browser. The role is read from the token to pick the pages, and the API still checks it on every request.
- Opening the other role's page goes to your own dashboard. Opening any page without a login goes to the login page and back.
- Completing and cancelling both ask for confirmation, because neither can be undone.
- A doctor's availability switch saves at once; the fee, address and about text are saved with the form.
- Doctors can't change their name, photo, speciality or degree, because the API doesn't accept it (FR-17).
- The doctor photo is uploaded as chosen, without a crop step; the preview shows the 4:5 shape used on the website.
- Dashboards also show counts by status. The chart's numbers are available to screen readers as a table.
- Table rows are 58px or a little taller rather than exactly 56px, because most cells hold two lines.

## Known issues / limitations
_Anything incomplete or worth noting for testing._
- `/payments/*` returns 501 until P5 (planned). "Pay online" shows that message until then.
- All patient pages share one browser tab title until the P5 polish pass (planned).
- A booked appointment whose time has passed can still be cancelled or paid; the spec doesn't forbid it.
- The desktop flight looks a little soft in the fast part of the first move (720p source footage).
- Hero smoothness was measured without a GPU (about 1 ms of script per frame); check it by eye on a real screen.
- In development with reduced motion on, Framer Motion logs a console notice. Production builds don't.
- Cloudinary uploads are implemented but untested, because no keys are configured. Local disk storage is tested.
- A patient can book two different doctors at the same date and time; the spec doesn't forbid it.
- A doctor can complete an appointment before its slot time; the spec doesn't forbid it.
- Logging out is client-side only: a token stays valid until it expires.
- List endpoints are not paginated.
