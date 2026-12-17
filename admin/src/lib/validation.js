// The same rules and messages as the API (docs/SPEC.md §6)
import { SPECIALITIES } from '@site/lib/specialities.js';
import { addressLine, email, imageProblem, name, password } from '@site/lib/validation.js';
import { z } from 'zod';

export { loginSchema } from '@site/lib/validation.js';

/** Stays text while it is typed; the API turns the digits into a number. */
const wholeNumber = (label, min, max, message) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .refine((value) => value === '' || (/^\d+$/.test(value) && +value >= min && +value <= max), {
      message,
    });

const fees = wholeNumber(
  'Fee',
  500,
  50_000,
  'Fee must be a whole number between 500 and 50,000 PKR.',
);

export const ABOUT_MAX = 1000;
const about = z
  .string()
  .trim()
  .min(1, 'Write a short introduction for the doctor.')
  .max(ABOUT_MAX, 'About must be 1,000 characters or fewer.');

const image = z.any().superRefine((file, ctx) => {
  const message = file ? imageProblem(file) : 'Add a profile image.';
  if (message) ctx.addIssue({ code: 'custom', message });
});

export const doctorSchema = z.object({
  image,
  name,
  email,
  password,
  speciality: z.enum(SPECIALITIES, { error: 'Choose a speciality.' }),
  degree: z
    .string()
    .trim()
    .min(1, 'Degree is required.')
    .min(2, 'Degree must be at least 2 characters.')
    .max(100, 'Degree must be 100 characters or fewer.'),
  experience: wholeNumber(
    'Experience',
    0,
    50,
    'Experience must be a whole number of years between 0 and 50.',
  ),
  fees,
  address: z.object({
    line1: addressLine('Address line 1').min(1, 'Address line 1 is required.'),
    line2: addressLine('Address line 2'),
  }),
  about,
});

export const profileSchema = z.object({
  fees,
  address: z.object({
    line1: addressLine('Address line 1'),
    line2: addressLine('Address line 2'),
  }),
  about,
});
