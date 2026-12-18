# Defects

Found by running MS-TCS-001 against `v1.0-baseline` on 18-12-2026. The app code is frozen, so nothing here is fixed.

Severity and priority use the levels in section 2.7 of the test case document. They are proposed and need the group's review. The "Likely cause" column says whether the app or the test case looks wrong: where the app follows `docs/SPEC.md`, correcting the test case may be the right answer.

| ID | Test case, step | Expected | Actual | Severity | Priority | Likely cause | Status |
|---|---|---|---|---|---|---|---|
| DEF-01 | TC-AUTH-01, 3 | After registering, the user goes to the home page | Goes to `/doctors` | Low | P3 | App design; SPEC doesn't say | Open |
| DEF-02 | TC-AUTH-01, 4 | User menu shows "Ali Raza" | Shows only "Ali" | Low | P3 | App design; SPEC doesn't say | Open |
| DEF-03 | TC-AUTH-06, 2 | After logging in, the user goes to the home page | Goes to `/appointments` | Low | P3 | App design; SPEC doesn't say | Open |
| DEF-04 | TC-APPT-01, 1 | Patient's appointments are listed newest first | "Coming up" is soonest first, then "Past and cancelled" is latest first | Low | P3 | App design; SPEC asks for newest first only in the admin list | Open |
| DEF-05 | TC-APPT-03, 2 and 3 | HTTP 400 when cancelling a cancelled or completed appointment | HTTP 409. The change is still refused | Low | P3 | Either; SPEC uses 409 for conflicts but doesn't list this one | Open |
| DEF-06 | TC-PAY-03, 2 | HTTP 400 when paying for a cancelled appointment | HTTP 409. The payment is still refused | Low | P3 | Same as DEF-05 | Open |
| DEF-07 | TC-PROF-04, 2 | Today's date is accepted as a date of birth | Rejected: "Date of birth must be in the past." | Low | P3 | Unclear; SPEC says "past date, age 0–120", which can be read both ways | Open |
| DEF-08 | TC-ADM-01, 3 | Sidebar lists Add Doctor | It's a button on the Doctors page | Low | P3 | App design | Open |
| DEF-09 | TC-ADM-02, 2 and 3 | "Dr. Sana Malik" is accepted as a doctor's name | Rejected: only letters and spaces are allowed. "Sana Malik" works, and the app adds "Dr." itself | Medium | P3 | Test data; SPEC allows only letters and spaces | Open |
| DEF-10 | TC-ADM-06, 2 | Revenue equals the total of paid appointments | Also counts completed visits that weren't paid online (Rs 18,300 shown, Rs 13,300 paid) | Medium | P2 | Unclear; SPEC doesn't define revenue. The card says "Paid and completed visits" | Open |

## Seen outside the test cases

- Going Back to a protected page after logging out ends on `/login` correctly, but the address is replaced about 40 to 80 times in half a second while the page fades out (`RequireAuth`). Nothing is visible to the user.
- Once, logging out from the profile page ended on `/login` instead of the home page. It didn't happen again in 43 repeats, so it isn't confirmed.

## Found by the P8 and P9 automated suites (18-12-2026)

Same columns. "Test, step" names the automated test or NFR check. Raw evidence is under `tests/results/`.

| ID | Test, step | Expected | Actual | Severity | Priority | Likely cause | Status |
|---|---|---|---|---|---|---|---|
| DEF-11 | P8 UI-01 (patient register), submit | Clicking Create account registers the patient and opens `/doctors` | In run 1 only, the click sent no request: the form stayed filled on `/register` with no error. Passed in run 2 and in 20 extra repeats (`tests/results/run-1/artifacts/`) | Low | P3 | Unclear, not reproduced. It was the first test after the builds started, so it may be a click landing while the cold page was still settling | Open (intermittent) |
| DEF-12 | P9 k6, 50 VUs × 2 min | p95 response time under 500 ms on every load-tested endpoint | Login p95 887 ms (median 532 ms). Overall p95 735 ms. Doctor list p95 56 ms and slots p95 54 ms pass. 0% errors | Medium | P2 | App design: bcrypt cost 10 (required by SPEC) runs on the single API process, so concurrent logins queue | Open |
| DEF-13 | P9 Lighthouse, mobile preset, median of 3 | Performance ≥ 90 and LCP ≤ 2.5 s | Performance 33 (home), 68 (doctors), 46 (doctor detail), 60 (login), 72 (dashboard). LCP 4.8 to 8.0 s on the four website pages; dashboard 1.4 s passes | Medium | P2 | Mostly JavaScript work under 4× CPU slowdown (home TBT 7.0 s from the hero animation). The test server (`vite preview`) also sends files uncompressed, which slows first paint (FCP ≈ 3.1 s everywhere) | Open |
| DEF-14 | P9 Lighthouse, desktop preset, median of 3 | Performance ≥ 90 | Home scores 75 (TBT 459 ms). The other four pages score 98–99, and LCP is under 1.4 s everywhere | Low | P3 | The landing hero's animation work on load | Open |
| DEF-15 | P9 OWASP ZAP baseline, website | No medium-risk alerts | 2 medium: no Content-Security-Policy header, no anti-clickjacking header. 1 low: no `X-Content-Type-Options`. The API has none of these alerts | Medium | P2 | Deployment config: the website's files are served without security headers (the API sets them with Helmet). The repo has no production web server config to add them | Open |
