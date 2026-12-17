import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

export const BACKEND_ROOT = fileURLToPath(new URL('../../', import.meta.url));

dotenv.config({ path: path.join(BACKEND_ROOT, '.env'), quiet: true });

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
  ADMIN_EMAIL: z.email().transform((value) => value.toLowerCase()),
  ADMIN_PASSWORD: z.string().min(8),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://localhost:5174')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  LOGIN_RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(10),
  UPLOAD_DIR: z
    .string()
    .default('uploads')
    .transform((dir) => path.resolve(BACKEND_ROOT, dir)),
  CLOUDINARY_CLOUD_NAME: z.string().default(''),
  CLOUDINARY_API_KEY: z.string().default(''),
  CLOUDINARY_API_SECRET: z.string().default(''),
  // Real money must never move through this project, so live keys are refused
  STRIPE_SECRET_KEY: z
    .string()
    .regex(/^((sk|rk)_test_\w+)?$/, 'must be a Stripe test key, starting with sk_test_')
    .default(''),
  STRIPE_WEBHOOK_SECRET: z.string().default(''),
  STRIPE_API_URL: z.union([z.literal(''), z.url()]).default(''),
  SITE_URL: z
    .url()
    .default('http://localhost:5173')
    .transform((url) => url.replace(/\/$/, '')),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
  console.error(
    `Invalid backend configuration:\n${problems.join('\n')}\n` +
      'Copy backend/.env.example to backend/.env and fill in the missing values.',
  );
  process.exit(1);
}

export const env = parsed.data;

export const stripeEnabled = Boolean(env.STRIPE_SECRET_KEY);

export const cloudinaryEnabled = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
);
