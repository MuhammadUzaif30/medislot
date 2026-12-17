# MediSlot: phases

Each phase is one Claude Code session. At the end of a phase:
1. run its acceptance checks yourself and fix any failures;
2. update `docs/PROGRESS.md`;
3. commit with `P<n>: …`.

---

## PART A: Build

### P1. Foundation + backend
- Root `package.json` with scripts (dev, seed, smoke, lint, hero) and `concurrently`. Add a `.gitignore` (node_modules, .env, dist, uploads, tests/results), `.editorconfig` and Prettier config.
- `docker-compose.yml` with MongoDB 7 and a named volume.
- Backend per SPEC.md: all models (with the unique partial index), auth middleware (roles + expiry), zod validation, sanitization against NoSQL injection, rate-limited logins, Multer + Cloudinary with a local-disk fallback, central error handler, and every route in SPEC §5 except Stripe (stub `/payments/*` with 501).
- `scripts/seed.mjs` per SPEC §7, including generated doctor avatar images.
- `scripts/smoke.mjs` exercises every endpoint, including negative cases.
- `.env.example` for backend.

**Acceptance**
- [ ] `docker compose up -d && npm run seed` succeeds.
- [ ] `npm run smoke` passes, covering: register (+ duplicate → 409), login (+ wrong password → 401), list and filter doctors, slots, book (+ same slot → 409, unavailable doctor → 400, past date → 400, no token → 401), cancel releases the slot, doctor complete/cancel, admin add doctor, toggle availability, dashboards, and a patient token on an admin route → 403.
- [ ] No API response contains a password field.
- [ ] `npm run lint` shows 0 errors in backend.

### P2. Design system + landing page (`frontend/`)
- Vite + React + Tailwind set up with DESIGN.md tokens (colours, fonts via @fontsource, spacing, radius, shadows, motion).
- Base components: Button, Input, Select, Badge, Card, Skeleton, Toast, Dialog, Navbar, Footer, Logo.
- `scripts/process-hero.mjs` + `npm run hero`.
- The hero scroll scene exactly as in DESIGN.md §6 (data-driven, video-ready, reduced-motion fallback).
- All landing sections from DESIGN.md §7, wired to real API data (specialities counts, top doctors).

**Acceptance**
- [ ] The hero scrolls smoothly through all 5 scenes; text and CTA appear correctly; the progress rail and skip link work.
- [ ] Mobile (390px) uses the mobileFocus crops and looks intentional.
- [ ] Reduced-motion fallback works (test with the emulated media feature).
- [ ] DESIGN.md §10 quality bar is met; `npm run build` passes.
- [ ] Screenshots of the landing at 1440 and 390 are saved to `docs/screens/p2/`.

### P3. Patient app (`frontend/`)
- Auth pages: register and login with validation and error messages per SPEC §6. The token is stored and attached automatically, there's a logout, and protected routes redirect to login and back.
- /doctors (filters), /doctors/:id (booking module), /appointments (status, pay button (wired in P5), cancel with confirm), /profile (edit + image upload).

**Acceptance**
- [ ] Full flow in the browser: register → login → filter doctors → book a slot → appears in /appointments → cancel → slot is bookable again.
- [ ] Booking a taken slot shows a friendly message, and unavailable doctors can't be booked.
- [ ] Profile update with an image works and persists after reload.
- [ ] Every form shows inline validation errors from SPEC §6.
- [ ] `data-testid` hooks are present; DESIGN.md §10 quality bar is met; screenshots go to `docs/screens/p3/`.

### P4. Admin + doctor panel (`admin/`)
- Shares the design tokens and base components with the frontend (copy or a shared package, your choice; record it in Decisions).
- One login with a role switch.
- Admin: dashboard, doctors list + add doctor + availability switch, all appointments + cancel.
- Doctor: dashboard, my appointments + complete/cancel, profile edit (fees, address, about, available).

**Acceptance**
- [ ] Admin adds a doctor with an image, and they appear on the patient site.
- [ ] Toggling availability off blocks booking on the patient site.
- [ ] Doctor completes and cancels appointments; dashboard numbers match the database.
- [ ] A patient token can't open the panel; doctor and admin can't reach each other's pages.
- [ ] DESIGN.md §10 quality bar is met; screenshots go to `docs/screens/p4/`.

### P5. Stripe + polish + freeze
- Stripe Checkout (test mode) per SPEC §6: checkout endpoint, a verify endpoint (primary, works locally with no webhook), and an optional webhook (idempotent). Add a payment success state on /appointments.
- Polish pass across all pages:
  - empty, loading and error states;
  - 404 page;
  - meta titles and favicon;
  - responsive fixes;
  - an accessibility pass (labels, focus, contrast, alt);
  - a check for missing `data-testid` hooks.
- `README.md`: setup from zero (Node, Docker, env vars, Stripe test keys, seed, run), default accounts, ports and screenshots.

**Acceptance**
- [ ] Paying with test card 4242 4242 4242 4242 marks the appointment **paid** in the UI and DB; cancelled appointments can't be paid.
- [ ] A fresh clone + README steps → the app runs.
- [ ] `npm run lint` shows 0 errors in all apps; all builds pass; `npm run smoke` passes.
- [ ] Commit, then `git tag v1.0-baseline`. **The app is frozen after this.**

---

## PART B: Testing (no app code changes; log bugs in `docs/DEFECTS.md`)

### P6. Requirements update + test case design: done in Claude chat (Word docs)
### P7. Manual test execution: done by the user (screenshots + timings)

### P8. Automation (`tests/`)
- Playwright (JavaScript) config with the baseURL and a global setup that runs the seed before each full run.
- **10 UI tests** in `tests/e2e/`: patient register, patient login (+ invalid), filter doctors, book slot, double-booking blocked, cancel releases slot, profile validation, admin add doctor, admin availability blocks booking, doctor completes appointment.
- **5 API tests** in `tests/api/` (Playwright request): no token → 401, patient token on admin route → 403, tampered token → 401, NoSQL-injection login payload rejected, duplicate email → 409.
- Run the full suite twice and save HTML reports + JSON + timings to `tests/results/run-1/` and `run-2/`. Write `tests/results/SUMMARY.md` (pass/fail per test, durations, flaky tests).
- Any failures → entries in `docs/DEFECTS.md` (format in that file's header).

### P9. Non-functional testing (`tests/perf`, `tests/nfr`)
- **k6:** 50 virtual users for 2 minutes against the doctor list, slots and login endpoints. Report p95, error rate and throughput (NFR-02, M8, M9).
- **Lighthouse:** home, /doctors, doctor detail, /login and admin dashboard. 3 runs each, report the median of performance, accessibility, best practices and LCP (NFR-01, NFR-08).
- **axe-core** scan of the same pages via Playwright.
- **OWASP ZAP** baseline scan via Docker against the frontend and API. Summarize alerts by risk (M12).
- **Compatibility:** Playwright smoke across chromium, firefox and msedge × desktop 1440, tablet 768, mobile 390 (NFR-09, M16).
- **Static analysis:** ESLint report (NFR-12, M18).
- Output all raw results under `tests/results/nfr/` plus `docs/NFR-RESULTS.md`, which compares each metric to its target, with a pass/fail table.

### P10. Reports: done in Claude chat (defect report, NFR report, comparison, final report, slides)
