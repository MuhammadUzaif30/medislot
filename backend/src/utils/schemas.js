import { z } from 'zod';
import { GENDERS, SPECIALITIES } from './constants.js';
import { clinicNow, isCalendarDate } from './slots.js';

/** Uses one message for a missing value and another for a wrong type. */
const text = (label) =>
  z.string({
    error: (issue) =>
      issue.input === undefined ? `${label} is required.` : `${label} must be text.`,
  });

const EMAIL_MESSAGE = 'Enter a valid email address, like name@example.com.';
const PASSWORD_MESSAGE = 'Password must be 8–64 characters and include a letter and a number.';

const name = text('Name')
  .trim()
  .min(2, 'Name must be at least 2 characters.')
  .max(50, 'Name must be 50 characters or fewer.')
  .regex(/^[\p{L}\p{M} ]+$/u, 'Name can only contain letters and spaces.');

const email = text('Email')
  .trim()
  .toLowerCase()
  .min(1, 'Email is required.')
  .max(100, 'Email must be 100 characters or fewer.')
  .regex(z.regexes.email, EMAIL_MESSAGE);

const password = text('Password')
  .min(8, 'Password must be at least 8 characters and include a letter and a number.')
  .max(64, 'Password must be 64 characters or fewer.')
  .regex(/\p{L}/u, PASSWORD_MESSAGE)
  .regex(/\d/, PASSWORD_MESSAGE);

const phone = text('Phone')
  .trim()
  .regex(/^(03\d{9})?$/, 'Enter an 11-digit mobile number starting with 03, like 03001234567.');

const dob = text('Date of birth')
  .trim()
  .superRefine((value, ctx) => {
    if (value === '') return; // clears the saved date
    const fail = (message) => ctx.addIssue({ code: 'custom', message });
    if (!isCalendarDate(value)) return fail('Enter a real date in the format YYYY-MM-DD.');
    const today = clinicNow().date;
    if (value >= today) return fail('Date of birth must be in the past.');
    // Age 120 lasts until the day before the 121st birthday
    const turns121Today = `${Number(today.slice(0, 4)) - 121}${today.slice(4)}`;
    if (value <= turns121Today) return fail('Enter a date of birth within the last 120 years.');
  });

const addressLine = (label) =>
  text(label).trim().max(120, `${label} must be 120 characters or fewer.`);

/** Multipart forms may send `address[line1]` fields or one JSON string. Accept both. */
const address = (shape) =>
  z.preprocess(
    (value) => {
      if (typeof value !== 'string') return value;
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    },
    z.object(shape, { error: 'Enter the address as line 1 and line 2.' }),
  );

const optionalAddress = address({
  line1: addressLine('Address line 1').optional(),
  line2: addressLine('Address line 2').optional(),
});

const requiredAddress = address({
  line1: addressLine('Address line 1').min(1, 'Address line 1 is required.'),
  line2: addressLine('Address line 2').default(''),
});

/** Form fields arrive as strings. Only plain digits convert, so '' and '12abc' stay invalid. */
const wholeNumber = (label, min, max, message) =>
  z.preprocess(
    (value) => (typeof value === 'string' && /^\s*-?\d+\s*$/.test(value) ? Number(value) : value),
    z
      .number({
        error: (issue) =>
          issue.input === undefined || issue.input === '' ? `${label} is required.` : message,
      })
      .int(message)
      .min(min, message)
      .max(max, message),
  );

const fees = wholeNumber(
  'Fee',
  500,
  50_000,
  'Fee must be a whole number between 500 and 50,000 PKR.',
);
const experience = wholeNumber(
  'Experience',
  0,
  50,
  'Experience must be a whole number of years between 0 and 50.',
);

const about = text('About')
  .trim()
  .min(1, 'Write a short introduction for the doctor.')
  .max(1000, 'About must be 1,000 characters or fewer.');

const speciality = z.enum(SPECIALITIES, {
  error: `Choose one of: ${SPECIALITIES.join(', ')}.`,
});

const available = z.boolean({ error: 'Availability must be true or false.' });

const calendarDate = text('Date').refine(
  isCalendarDate,
  'Use a real date in the format YYYY-MM-DD.',
);

const objectId = (label) =>
  text(label).regex(/^[a-f\d]{24}$/i, `That ${label.toLowerCase()} is not valid.`);

export const registerBody = z.object({ name, email, password });

// Login only checks the shape: the password rules must not hint at what a stored password looks like
export const loginBody = z.object({
  email,
  password: text('Password').min(1, 'Password is required.'),
});

export const updateUserBody = z
  .object({
    name,
    phone,
    address: optionalAddress,
    gender: z.enum(GENDERS, { error: `Choose one of: ${GENDERS.join(', ')}.` }),
    dob,
  })
  .partial();

export const createDoctorBody = z.object({
  name,
  email,
  password,
  speciality,
  degree: text('Degree')
    .trim()
    .min(2, 'Degree must be at least 2 characters.')
    .max(100, 'Degree must be 100 characters or fewer.'),
  experience,
  about,
  fees,
  address: requiredAddress,
});

export const updateDoctorBody = z
  .object({ fees, about, available, address: optionalAddress })
  .partial();

export const availabilityBody = z.object({ available: available.optional() });

export const bookBody = z.object({
  docId: objectId('Doctor ID'),
  slotDate: calendarDate,
  slotTime: text('Time').regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour time, like 14:30.'),
});

export const idParams = z.object({ id: objectId('ID') });
export const appointmentIdParams = z.object({ appointmentId: objectId('Appointment ID') });
export const verifyPaymentQuery = z.object({
  session_id: text('Payment session').regex(
    /^cs_[A-Za-z0-9_]{1,200}$/,
    'That payment session is not valid.',
  ),
});
export const doctorsQuery = z.object({ speciality: speciality.optional() });
export const slotsQuery = z.object({ date: calendarDate });
