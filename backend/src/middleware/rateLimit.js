import { rateLimit } from 'express-rate-limit';
import { env } from '../utils/env.js';

/** Each login route gets its own counter, so patients can't lock the admin out. */
export const loginLimiter = () =>
  rateLimit({
    windowMs: 60_000,
    limit: env.LOGIN_RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many login attempts. Wait a minute, then try again.',
    },
  });
