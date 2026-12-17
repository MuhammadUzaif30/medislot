// The same rules and messages as the API (docs/SPEC.md §6), so a form never disagrees with it
import { z } from 'zod';
import { addDays, clinicNow } from './schedule.js';

const EMAIL_MESSAGE = 'Enter a valid email address, like name@example.com.';
const PASSWORD_MESSAGE = 'Password must be 8–64 characters and include a letter and a number.';

export const name = z
  .string()
  .trim()
  .min(1, 'Name is required.')
  .min(2, 'Name must be at least 2 characters.')
  .max(50, 'Name must be 50 characters or fewer.')
  .regex(/^[\p{L}\p{M} ]*$/u, 'Name can only contain letters and spaces.');

export const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required.')
  .max(100, 'Email must be 100 characters or fewer.')
  .regex(z.regexes.email, EMAIL_MESSAGE);

export const password = z
  .string()
  .min(1, 'Password is required.')
  .min(8, 'Password must be at least 8 characters and include a letter and a number.')
  .max(64, 'Password must be 64 characters or fewer.')
  .regex(/\p{L}/u, PASSWORD_MESSAGE)
  .regex(/\d/, PASSWORD_MESSAGE);

const phone = z
  .string()
  .trim()
  .regex(/^(03\d{9})?$/, 'Enter an 11-digit mobile number starting with 03, like 03001234567.');

const dob = z.string().superRefine((value, ctx) => {
  if (value === '') return;
  const { min, max } = dobRange();
  const fail = (message) => ctx.addIssue({ code: 'custom', message });
  if (value > max) fail('Date of birth must be in the past.');
  else if (value < min) fail('Enter a date of birth within the last 120 years.');
});

export const addressLine = (label) =>
  z.string().trim().max(120, `${label} must be 120 characters or fewer.`);

/** Earliest and latest dates of birth: age 120 lasts until the day before the 121st birthday. */
export function dobRange() {
  const { date } = clinicNow();
  const turns121Today = `${Number(date.slice(0, 4)) - 121}${date.slice(4)}`;
  return { min: addDays(turns121Today, 1), max: addDays(date, -1) };
}

export const GENDERS = {
  unspecified: 'Prefer not to say',
  female: 'Female',
  male: 'Male',
  other: 'Other',
};

export const registerSchema = z.object({ name, email, password });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required.'),
});

export const profileSchema = z.object({
  name,
  phone,
  gender: z.enum(Object.keys(GENDERS)),
  dob,
  address: z.object({
    line1: addressLine('Address line 1'),
    line2: addressLine('Address line 2'),
  }),
});

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',');

/** Explains why a file can't be a profile photo, or returns null when it can. */
export function imageProblem(file) {
  if (!IMAGE_TYPES.includes(file.type)) return 'Image must be a JPG, PNG or WebP file.';
  if (file.size > MAX_IMAGE_BYTES) return 'Image must be 2 MB or smaller.';
  return null;
}
