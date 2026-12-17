# MediSlot

MediSlot is a doctor appointment booking app with three roles:

- **Patients** find a doctor, book a free time, pay online, and manage their appointments and profile.
- **Doctors** see their appointments, complete or cancel them, and edit their public details.
- **Admins** add doctors, control who can be booked, and oversee every appointment.

It was built for a university Software Quality Engineering project.

| Patient website                                                               | Booking                                                                                 | Admin dashboard                                                                           |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![The doctors page with speciality filters](docs/screens/p5/doctors-1440.jpg) | ![A doctor's page with dates, times and a booking bar](docs/screens/p5/doctor-1440.jpg) | ![The admin dashboard with figures and a chart](docs/screens/p4/admin-dashboard-1440.jpg) |

## What you need

- [Node.js](https://nodejs.org) 20 or newer
- [Docker](https://www.docker.com/products/docker-desktop/), running, for the database

Stripe and Cloudinary accounts are optional.

## Set up

Run these in the project folder:

```bash
npm install
cp backend/.env.example backend/.env
docker compose up -d
```

Open `backend/.env` and replace the value of `JWT_SECRET` with the output of:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Then load the demo data and start everything:

```bash
npm run seed
npm run dev
```

| What                   | Address                              |
| ---------------------- | ------------------------------------ |
| Patient website        | http://localhost:5173                |
| Admin and doctor panel | http://localhost:5174                |
| API                    | http://localhost:4000/api            |
| MongoDB                | `mongodb://127.0.0.1:27017/medislot` |

`npm run seed` **wipes the database** before loading the demo data. Its appointments are relative to today, so run it again when they look old.

## Demo accounts

| Role    | Log in at | Email                                                                  | Password       |
| ------- | --------- | ---------------------------------------------------------------------- | -------------- |
| Patient | Website   | `patient1@medislot.test` (or `patient2`, `patient3`)                   | `Patient@1234` |
| Doctor  | Panel     | `ayesha.siddiqui@medislot.test` (or any doctor's `firstname.lastname`) | `Doctor@1234`  |
| Admin   | Panel     | `admin@medislot.test`                                                  | `Admin@1234`   |

The admin account is set by `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`.

## Online payment (optional)

Without a Stripe key everything else works, and **Pay online** says that payment isn't set up. To turn it on:

1. In the [Stripe dashboard](https://dashboard.stripe.com), open a sandbox and copy its secret key from the API keys page. It starts with `sk_test_`. A restricted test key (`rk_test_`) that can write Checkout Sessions also works. The API refuses to start with a live key.
2. Add it to `backend/.env` as `STRIPE_SECRET_KEY=...`, then restart `npm run dev`.
3. Pay for an appointment with card `4242 4242 4242 4242`, any future expiry date and any CVC.

The payment is confirmed when Stripe sends the patient back to the website. A webhook also covers patients who close the tab first, and any real deployment should use it. To try it with the [Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe listen --forward-to localhost:4000/api/payments/webhook
```

Copy the `whsec_...` value it prints into `STRIPE_WEBHOOK_SECRET` and restart.

## Commands

| Command                              | What it does                                                            |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `npm run dev`                        | Starts the API, website and panel together                              |
| `npm run seed`                       | Wipes the database and loads the demo data                              |
| `npm run smoke`                      | Tests every API route on its own temporary database, with a fake Stripe |
| `npm run lint`                       | Checks the code in all apps                                             |
| `npm run build --workspace frontend` | Builds the website (use `admin` for the panel)                          |

## Settings

All settings are in `backend/.env`, and `backend/.env.example` explains each one. Uploaded images are saved in `backend/uploads` unless the Cloudinary keys are filled in. The website and panel need no settings of their own.

## If something goes wrong

- **"Could not connect to MongoDB"**: start Docker, then run `docker compose up -d`.
- **"Port 5173 is already in use"** (or 4000, 5174): another copy is running. Stop it first.
- **"Invalid backend configuration"**: `backend/.env` is missing or has a wrong value. The message names it.
- **"Too many login attempts"**: wait a minute. The limit is 10 logins a minute.

## Project layout

```
backend/    Express API and MongoDB models
frontend/   Patient website (React)
admin/      Admin and doctor panel (React), sharing the website's design
scripts/    Demo data, API smoke test and image processing
docs/       Specification, design guide, phases and progress log
```
