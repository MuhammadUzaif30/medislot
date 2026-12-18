# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/01-patient-register.spec.js >> UI-01 patient can register and is logged in
- Location: tests/e2e/01-patient-register.spec.js:4:1

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/doctors$/
Received string:  "http://localhost:5173/register"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    23 × locator resolved to <html lang="en">…</html>
       - unexpected value "http://localhost:5173/register"

```

```yaml
- link "Skip to content":
  - /url: "#main"
- banner:
  - navigation "Main":
    - link "MediSlot home":
      - /url: /
      - text: MediSlot
    - list:
      - listitem:
        - link "Doctors":
          - /url: /doctors
      - listitem:
        - link "Specialities":
          - /url: /#specialities
      - listitem:
        - link "How it works":
          - /url: /#how-it-works
    - link "Log in":
      - /url: /login
    - link "Create account":
      - /url: /register
- main:
  - heading "Create your account" [level=1]
  - paragraph: One account for every booking. It takes about a minute.
  - text: Full name
  - textbox "Full name": Ali Raza
  - text: Email
  - textbox "Email": register.17975623956305671@medislot.test
  - text: Password
  - textbox "Password": Patient@1234
  - button "Show password"
  - paragraph: At least 8 characters, with a letter and a number.
  - button "Create account"
  - paragraph:
    - text: Already have an account?
    - link "Log in":
      - /url: /login
- contentinfo:
  - text: MediSlot
  - paragraph: Book trusted specialists across Pakistan, without the phone calls.
  - navigation "Patients":
    - heading "Patients" [level=2]
    - list:
      - listitem:
        - link "Find a doctor":
          - /url: /doctors
      - listitem:
        - link "How it works":
          - /url: /#how-it-works
      - listitem:
        - link "Create account":
          - /url: /register
      - listitem:
        - link "Log in":
          - /url: /login
  - navigation "Specialities":
    - heading "Specialities" [level=2]
    - list:
      - listitem:
        - link "General Physician":
          - /url: /doctors?speciality=General%20Physician
      - listitem:
        - link "Gynecologist":
          - /url: /doctors?speciality=Gynecologist
      - listitem:
        - link "Dermatologist":
          - /url: /doctors?speciality=Dermatologist
      - listitem:
        - link "Pediatrician":
          - /url: /doctors?speciality=Pediatrician
      - listitem:
        - link "Neurologist":
          - /url: /doctors?speciality=Neurologist
      - listitem:
        - link "Gastroenterologist":
          - /url: /doctors?speciality=Gastroenterologist
  - heading "Contact" [level=2]
  - link "hello@medislot.test":
    - /url: mailto:hello@medislot.test
  - paragraph: Every day, 10:00 to 21:00
  - paragraph: Karachi, Pakistan
  - paragraph: © MediSlot — a university project
- status
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | import { PATIENT_PASSWORD, uniqueEmail } from '../helpers.js';
  3  | 
  4  | test('UI-01 patient can register and is logged in', async ({ page }) => {
  5  |   const email = uniqueEmail('register');
  6  |   await page.goto('/register');
  7  |   await page.getByTestId('register-name').fill('Ali Raza');
  8  |   await page.getByTestId('register-email').fill(email);
  9  |   await page.getByTestId('register-password').fill(PATIENT_PASSWORD);
  10 |   await page.getByTestId('register-submit').click();
  11 | 
> 12 |   await expect(page).toHaveURL(/\/doctors$/);
     |                      ^ Error: expect(page).toHaveURL(expected) failed
  13 |   await expect(page.getByTestId('nav-account')).toBeVisible();
  14 |   await expect(page.getByTestId('nav-account-name')).toContainText('Ali');
  15 |   expect(await page.evaluate(() => localStorage.getItem('medislot-token'))).toBeTruthy();
  16 | });
  17 | 
```