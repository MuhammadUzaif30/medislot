# MediSlot: non-functional test results (P9)

Measured against `v1.0-baseline` on 18-12-2026. Raw results are in `tests/results/nfr/`. Failures are logged in `docs/DEFECTS.md` and were not fixed (the app is frozen).

**Targets.** SPEC.md only fixes Lighthouse accessibility ≥ 90 and "ESLint clean"; the full NFR-01 to NFR-12 wording is in the group's report, which isn't in this repo. The other targets below are the usual industry thresholds (Google's "good" LCP, Lighthouse's green band, a 500 ms API p95, zero high-risk ZAP alerts). Check them against the report and adjust the verdicts if the report says otherwise.

## Test environment
- One laptop: Windows + WSL2 (Linux 6.18), Node 24, MongoDB 7 in Docker Desktop. Everything runs on the same machine, so the load generator and browsers compete with the API for CPU.
- The stack as `tests/nfr/serve.sh` starts it: freshly seeded `medislot_e2e` database, API with `NODE_ENV=test` and the login rate limit raised (otherwise k6 would only measure 429s), production builds of the website and panel served by `vite preview`. `vite preview` does not compress files, unlike a real production server.
- Tools: k6 2.4.0 (Docker), Lighthouse 12.8.2 with Playwright's Chromium 160, axe-core 4.14.1 via `@axe-core/playwright`, Playwright 1.66.0 with Chromium 160, Firefox 162 and Microsoft Edge 159, OWASP ZAP stable (Docker), ESLint 10.17.

## Pass/fail summary
| NFR / metric | Check | Target | Result | Verdict |
|---|---|---|---|---|
| NFR-02, M8 | API p95, all requests, 50 VUs × 2 min | < 500 ms | 735 ms | **Fail** (DEF-12) |
| NFR-02, M8 | p95 `GET /api/doctors` | < 500 ms | 56 ms | Pass |
| NFR-02, M8 | p95 `GET /api/doctors/:id/slots` | < 500 ms | 54 ms | Pass |
| NFR-02, M8 | p95 `POST /api/users/login` | < 500 ms | 887 ms | **Fail** (DEF-12) |
| NFR-02, M9 | Error rate under load | < 1% | 0.00% (0 of 11,092) | Pass |
| NFR-02, M9 | Throughput | reported | 89.1 requests/s, 29.7 iterations/s | n/a |
| NFR-01 | Lighthouse performance, mobile, median | ≥ 90 on each page | 33 / 68 / 46 / 60 / 72 | **Fail**, 0 of 5 (DEF-13) |
| NFR-01 | Lighthouse performance, desktop, median | ≥ 90 on each page | 75 / 98 / 98 / 98 / 99 | **Fail**, 4 of 5 (DEF-14) |
| NFR-01 | LCP, mobile, median | ≤ 2.5 s | 8.0 / 4.9 / 4.8 / 5.2 / 1.4 s | **Fail**, 1 of 5 (DEF-13) |
| NFR-01 | LCP, desktop, median | ≤ 2.5 s | 1.35 / 1.05 / 0.94 / 1.06 / 0.46 s | Pass, 5 of 5 |
| NFR-08 | Lighthouse accessibility, both presets | ≥ 90 | 100 on all 5 pages | Pass |
| NFR-01 | Lighthouse best practices, both presets | ≥ 90 | 100 on all 5 pages | Pass |
| NFR-08 | axe-core WCAG 2.0/2.1 A + AA violations | 0 | 0 on all 5 pages | Pass |
| M12 | OWASP ZAP baseline, high-risk alerts | 0 | 0 (website and API) | Pass |
| M12 | OWASP ZAP baseline, medium-risk alerts | 0 | Website 2, API 0 | **Fail** (DEF-15) |
| NFR-09, M16 | Smoke: 3 browsers × 3 viewports | 9 of 9 pass | 9 of 9 | Pass |
| NFR-12, M18 | ESLint errors in `backend/`, `frontend/`, `admin/` | 0 | 0 errors, 0 warnings (152 files) | Pass |

Page order everywhere: home, /doctors, doctor detail, /login, admin dashboard.

## 1. Load test (k6)
`tests/perf/load.js`: 50 constant virtual users for 2 minutes. Each iteration lists doctors, reads one random doctor's slots for a random day in the window, logs in as a random seeded patient, then sleeps 1 s. Raw: `tests/results/nfr/k6/summary.json`, `output.txt`.

| Endpoint | Median | Average | p95 | p99 | Max |
|---|---|---|---|---|---|
| `GET /api/doctors` | 13 ms | 43 ms | 56 ms | 1.29 s | 2.90 s |
| `GET /api/doctors/:id/slots` | 13 ms | 22 ms | 54 ms | 178 ms | 492 ms |
| `POST /api/users/login` | 532 ms | 564 ms | 887 ms | 1.06 s | 1.31 s |
| All requests | 21 ms | 210 ms | 735 ms | 1.01 s | 3.13 s |

11,092 requests (89.1/s), 3,697 iterations, 11,091 of 11,091 checks passed, 0 failed requests. Reads stay fast; login is slow because every login runs a bcrypt comparison at cost 10 on the single Node process, so 50 users logging in about every 1.6 s queue behind each other. The read endpoints' long tail (p99 1.3 s on the doctor list) is the same queue.

## 2. Lighthouse
`tests/nfr/lighthouse.mjs`, 3 runs per page per preset, median of each metric. Raw JSON and HTML for every run: `tests/results/nfr/lighthouse/{mobile,desktop}/`, medians in each `summary.json`. The dashboard is audited logged in as the admin, with `--disable-storage-reset`, so its cache may be warm.

**Mobile** (Lighthouse default: simulated slow 4G, 4× CPU slowdown)
| Page | Performance | Accessibility | Best practices | SEO | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Home | 33 | 100 | 100 | 92 | 8.0 s | 3.1 s | 7,011 ms | 0 |
| Doctors | 68 | 100 | 100 | 92 | 4.9 s | 3.1 s | 350 ms | 0 |
| Doctor detail | 46 | 100 | 100 | 92 | 4.8 s | 3.2 s | 2,138 ms | 0 |
| Login | 60 | 100 | 100 | 91 | 5.2 s | 3.3 s | 521 ms | 0 |
| Admin dashboard | 72 | 100 | 100 | 58 | 1.4 s | 1.1 s | 1,874 ms | 0 |

**Desktop** (`--preset=desktop`)
| Page | Performance | Accessibility | Best practices | SEO | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Home | 75 | 100 | 100 | 92 | 1.35 s | 0.66 s | 459 ms | 0 |
| Doctors | 98 | 100 | 100 | 92 | 1.05 s | 0.66 s | 17 ms | 0 |
| Doctor detail | 98 | 100 | 100 | 92 | 0.94 s | 0.69 s | 43 ms | 0 |
| Login | 98 | 100 | 100 | 91 | 1.06 s | 0.67 s | 42 ms | 0 |
| Admin dashboard | 99 | 100 | 100 | 58 | 0.46 s | 0.31 s | 101 ms | 0 |

Notes: mobile scores varied between runs (home 30–43), which is why the median is used. The home page's blocking time comes from the hero animation. FCP of about 3 s on every mobile page is partly the uncompressed `vite preview` server. The panel's low SEO score is expected for a login-only admin tool and has no target.

## 3. Accessibility scan (axe-core)
`tests/nfr/axe.spec.js`, Chromium 1440×900, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, scanned once the page's main content is visible and the network is idle. Raw: `tests/results/nfr/axe/<page>.json`.

| Page | Violations | Rules passed | Needs review |
|---|---|---|---|
| Home | 0 | 26 | 1 |
| Doctors | 0 | 25 | 1 |
| Doctor detail | 0 | 27 | 1 |
| Login | 0 | 27 | 1 |
| Admin dashboard | 0 | 29 | 1 |

"Needs review" items are ones axe can't decide automatically. The known landing issue (its `h1` is hidden once the visitor scrolls past the opening animation, `docs/PROGRESS.md`) isn't caught, because the scan runs before scrolling.

## 4. Security scan (OWASP ZAP baseline)
`tests/nfr/zap.sh`: `zap-baseline.py` from the `zaproxy/zap-stable` Docker image, 2-minute spider plus passive scan, no attacks. Website target: the same production build on a second `vite preview` (port 4173). API target: `GET /api/doctors`. Raw: `tests/results/nfr/zap/{frontend,api}.{html,json,md,log}`.

| Risk | Website | API |
|---|---|---|
| High | 0 | 0 |
| Medium | 2 | 0 |
| Low | 1 | 0 |
| Informational | 2 | 0 |
| Rules passed | 57 | 62 |

Website alerts:
| Risk (confidence) | Alert | URLs | CWE |
|---|---|---|---|
| Medium (High) | Content Security Policy header not set | 3 | 693 |
| Medium (Medium) | Missing anti-clickjacking header (`X-Frame-Options` or CSP `frame-ancestors`) | 2 | 1021 |
| Low (Medium) | `X-Content-Type-Options` header missing | 5 | 693 |
| Informational | Suspicious comments in the JavaScript bundle (library code) | 2 | 615 |
| Informational | Modern web application (it's a single-page app) | 3 | n/a |

The API sends Helmet's security headers, so it has no alerts. The website's HTML and assets are served without any security headers. That is partly the test server (`vite preview`), but the repo has no production hosting config that would add them either, so it's logged as DEF-15. ZAP ran with `-silent` (no add-on updates on start), using the scan rules bundled in the image.

## 5. Compatibility smoke
`tests/nfr/compat.spec.js` via `tests/nfr/nfr.config.js`. Each browser × viewport opens home, /doctors and a doctor's page, checks the main content and the slot list are visible and that the page is no wider than the screen, logs a patient in and checks the appointments page, and fails on any uncaught page error. Raw: `tests/results/nfr/playwright-nfr.json`, `playwright-html/`, `playwright-nfr.txt`.

| Browser | Desktop 1440×900 | Tablet 768×1024 | Mobile 390×844 |
|---|---|---|---|
| Chromium 160 | Pass (4.7 s) | Pass (3.8 s) | Pass (7.7 s) |
| Firefox 162 | Pass (35.1 s) | Pass (20.6 s) | Pass (10.6 s) |
| Microsoft Edge 159 | Pass (13.2 s) | Pass (10.7 s) | Pass (10.9 s) |

The viewports are emulated by size only, without a mobile user agent or touch. Edge couldn't be installed with `npx playwright install msedge` (it needs sudo), so its official Linux package was unpacked without installing it and passed in with `EDGE_PATH`.

## 6. Static analysis (ESLint)
Each app's flat config (`eslint .` in `backend/`, `frontend/`, `admin/`), plus `scripts/` and the new `tests/` code. Raw: `tests/results/nfr/eslint/*.json`, `npm-run-lint.txt`.

| Scope | Files | Errors | Warnings |
|---|---|---|---|
| backend | 38 | 0 | 0 |
| frontend | 82 | 0 | 0 |
| admin | 32 | 0 | 0 |
| scripts + tests (Part B code) | 32 | 0 | 0 |

## How to rerun
```bash
docker compose up -d
tests/nfr/serve.sh                      # in its own terminal; seeds medislot_e2e and serves the stack
HOST_IP=$(ip -4 addr show eth0 | grep -oP 'inet \K[0-9.]+')
docker run --rm --user "$(id -u):$(id -g)" -e API_URL=http://$HOST_IP:4000 -v "$PWD/tests:/tests" \
  grafana/k6 run --summary-export /tests/results/nfr/k6/summary.json /tests/perf/load.js
node tests/nfr/lighthouse.mjs mobile && node tests/nfr/lighthouse.mjs desktop
EDGE_PATH=/path/to/msedge npx playwright test -c tests/nfr/nfr.config.js   # axe + compatibility
tests/nfr/zap.sh
(cd backend && npx eslint . -f json -o ../tests/results/nfr/eslint/backend.json)   # same for frontend, admin
```
On Docker Desktop + WSL, containers can't reach this machine's `localhost`, so k6 and ZAP use its eth0 address.
