# MediSlot: Claude Code guide

## What this is
MediSlot is a doctor appointment booking web app with three roles: patient, doctor and admin. It is built for a university Software Quality Engineering project.
Part A builds the app (phases P1–P5), then the app is **frozen** and Part B tests it (P6–P10).
The grade depends on both: a polished, working app and a clean, stable baseline to test.

Read these before doing any work:
- `docs/SPEC.md`: requirements, data models, API routes, validation rules. **Source of truth for behaviour.**
- `docs/DESIGN.md`: palette, fonts, motion, hero scroll scene, page layouts. **Source of truth for the look.**
- `docs/PHASES.md`: the phase list and each phase's acceptance checks.
- `docs/PROGRESS.md`: what is already done. Read it first and update it at the end of every phase.

## How we work
- One session = one phase from `docs/PHASES.md`, done end to end in a single run.
- Don't stop to ask questions unless you are blocked by something only the user can provide (API keys, accounts).
  If something is unspecified, pick the sensible option, record it under **Decisions** in `docs/PROGRESS.md`, and keep going.
- Finish every phase by:
  1. running its acceptance checks yourself and fixing any failures,
  2. updating `docs/PROGRESS.md` (done items, decisions, known issues, how to run),
  3. committing with `git commit -m "P<n>: <short summary>"`. Do not push.
- Never start the next phase unless asked.

## Stack (don't swap anything without asking)
- **Backend:** Node 20+, Express, MongoDB via Mongoose, JWT (jsonwebtoken), bcrypt, zod validation, Multer + Cloudinary (local-disk fallback when Cloudinary env vars are missing), Stripe (test mode).
- **Frontend + admin:** React 18 + Vite, Tailwind CSS, React Router, TanStack Query + axios, react-hook-form + zod, Framer Motion, GSAP + ScrollTrigger and Lenis (hero only), Lucide icons, Recharts (dashboards).
- **Fonts:** self-hosted via `@fontsource` packages. See DESIGN.md.
- **Tooling:** ESLint (flat config) + Prettier in all three apps; `concurrently` for running everything together.
- JavaScript with ESM everywhere (no TypeScript), kept consistent across apps.

## Layout
```
medislot/
  backend/            Express API: src/{routes,controllers,models,middleware,services,utils}
  frontend/           patient website (port 5173)
  admin/              admin + doctor panel (port 5174)
  assets-raw/hero/    original hero images angle-0..4.jpg. NEVER edit or delete
  scripts/            seed, reset, process-hero, smoke tests
  tests/              Part B only (e2e, api, perf, unit, results)
  docs/               SPEC, DESIGN, PHASES, PROGRESS (+ DEFECTS in Part B)
  docker-compose.yml  MongoDB (+ mongo-express optional)
  package.json        root scripts
```

## Ports and root commands
- MongoDB 27017 (Docker), API 4000, frontend 5173, admin 5174.
- `docker compose up -d`: start MongoDB
- `npm run dev`: run API, frontend and admin together
- `npm run seed`: wipe the DB and load seed data (see SPEC.md §7)
- `npm run smoke`: API smoke test script (`scripts/smoke.mjs`)
- `npm run lint`: ESLint across all apps
- `npm run hero`: process `assets-raw/hero` into optimized images in `frontend/public/hero/`

## Coding rules
- Backend structure: routes → controllers → models. Auth and validation live in middleware, with one central error handler.
- Every response is JSON: `{ success, message, data? }` with correct HTTP status codes (SPEC.md §5).
- Never return password hashes or secrets. Hash passwords with bcrypt (cost 10). JWTs expire (SPEC.md §4).
- Config comes from `.env` files (gitignored). Commit a `.env.example` for every app.
- Validate on both client and server, using the same rules from SPEC.md §6.
- **Test hooks:** add a `data-testid` to every interactive element and to key status text.
  Use kebab-case `<page>-<element>`, e.g. `login-email`, `login-submit`, `doctor-card-<id>`, `slot-<HHMM>`, `appointment-status-<id>`. Part B depends on these.
- **Accessibility:** semantic HTML, labelled inputs, visible focus states, alt text, full keyboard navigation, AA contrast, and honour `prefers-reduced-motion`.
- No lorem ipsum or "TODO" text in finished UI. Write real, short copy.

## Visual quality: this matters a lot
The user cares about visuals as much as function. Follow `docs/DESIGN.md` exactly.
- **Do not produce the generic "AI template" look.** That means:
  - no Inter, Roboto, Poppins, Montserrat, Open Sans, Lato or Space Grotesk;
  - no purple/blue gradients, gradient blobs, emoji icons or glassmorphism on everything;
  - no rows of identical icon-title-text cards as the main design idea.
- Use the type pairing, palette, spacing scale and motion tokens defined in DESIGN.md. Typography carries the design: get sizes, weights, line-height and letter-spacing right.
- After building any page:
  1. run it;
  2. check it at 1440px, 768px and 390px widths (screenshot with Playwright if available);
  3. fix overflow, alignment, spacing and contrast issues before calling it done.
- Animations must feel smooth and intentional (60fps; animate transform and opacity only), never slow or bouncy.

## Commit authorship
- Never add Claude or any AI as an author or co-author. No `Co-Authored-By` or "Generated with" lines in commits, PRs, code or docs, even if the tool suggests them.

## Freeze rule (from the end of P5)
- P5 ends with git tag `v1.0-baseline`. After that, code in `backend/`, `frontend/` and `admin/` is **frozen**.
- Part B phases only add files under `tests/`, `scripts/` and `docs/`.
- Bugs found during testing go into `docs/DEFECTS.md`, not code fixes, unless the user explicitly says to fix them.
- Build it properly throughout: **never insert defects on purpose.**
