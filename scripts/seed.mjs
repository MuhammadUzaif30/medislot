// Wipes the database and loads the demo data described in docs/SPEC.md §7.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Appointment } from '../backend/src/models/Appointment.js';
import { Doctor } from '../backend/src/models/Doctor.js';
import { User } from '../backend/src/models/User.js';
import { hashPassword } from '../backend/src/services/auth.js';
import { connectDb, disconnectDb } from '../backend/src/utils/db.js';
import { env } from '../backend/src/utils/env.js';
import { addDays, clinicNow } from '../backend/src/utils/slots.js';
import { drawPortrait } from './lib/doctor-portraits.mjs';
import {
  APPOINTMENTS,
  DOCTOR_PASSWORD,
  DOCTORS,
  PATIENT_PASSWORD,
  PATIENTS,
} from './lib/seed-data.mjs';

const HOUR_MS = 60 * 60 * 1000;
const slug = (name) => name.toLowerCase().replaceAll(' ', '.');

async function seedDoctors() {
  const imageDir = path.join(env.UPLOAD_DIR, 'seed');
  await mkdir(imageDir, { recursive: true });
  const password = await hashPassword(DOCTOR_PASSWORD);

  return Doctor.insertMany(
    await Promise.all(
      DOCTORS.map(async ({ portrait, ...doctor }) => {
        const file = `${slug(doctor.name)}.svg`;
        await writeFile(path.join(imageDir, file), drawPortrait({ name: doctor.name, portrait }));
        return {
          ...doctor,
          email: `${slug(doctor.name)}@medislot.test`,
          password,
          image: `/uploads/seed/${file}`,
        };
      }),
    ),
  );
}

async function seedPatients() {
  const password = await hashPassword(PATIENT_PASSWORD);
  return User.insertMany(PATIENTS.map((patient) => ({ ...patient, password })));
}

function buildAppointment(entry, patients, doctors) {
  const user = patients[entry.patient];
  const doctor = doctors[entry.doctor];
  const createdAt = new Date(Date.now() - entry.made * 24 * HOUR_MS);
  const slotDate = addDays(clinicNow().date, entry.day);

  let status = 'booked';
  let updatedAt = createdAt;
  if (entry.cancelledBy) {
    status = 'cancelled';
    updatedAt = new Date(createdAt.getTime() + 5 * HOUR_MS);
  } else if (entry.completed) {
    status = 'completed';
    updatedAt = new Date(`${slotDate}T${entry.time}:00+05:00`);
  }

  return {
    userId: user._id,
    docId: doctor._id,
    userData: { name: user.name, email: user.email, image: user.image },
    docData: {
      name: doctor.name,
      speciality: doctor.speciality,
      image: doctor.image,
      fees: doctor.fees,
    },
    slotDate,
    slotTime: entry.time,
    amount: doctor.fees,
    status,
    paymentStatus: entry.paid ? 'paid' : 'unpaid',
    paidAt: entry.paid ? new Date(createdAt.getTime() + HOUR_MS / 12) : undefined,
    cancelledBy: entry.cancelledBy,
    createdAt,
    updatedAt,
  };
}

async function seed() {
  if (env.NODE_ENV === 'production') {
    throw new Error('Seeding wipes the database, so it is disabled when NODE_ENV=production.');
  }
  await connectDb();
  const models = [User, Doctor, Appointment];
  await Promise.all(models.map((Model) => Model.deleteMany({})));
  await Promise.all(models.map((Model) => Model.syncIndexes()));

  const [doctors, patients] = await Promise.all([seedDoctors(), seedPatients()]);
  const appointments = await Appointment.insertMany(
    APPOINTMENTS.map((entry) => buildAppointment(entry, patients, doctors)),
    { timestamps: false },
  );

  console.log(
    `Seeded ${doctors.length} doctors, ${patients.length} patients and ` +
      `${appointments.length} appointments.`,
  );
  console.log(`  Admin    ${env.ADMIN_EMAIL} (password from backend/.env)`);
  console.log(`  Doctor   ${doctors[0].email} / ${DOCTOR_PASSWORD} (same password for all)`);
  console.log(`  Patient  ${patients[0].email} / ${PATIENT_PASSWORD} (also patient2, patient3)`);
}

try {
  await seed();
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}
