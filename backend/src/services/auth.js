import { createHash, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../utils/env.js';
import { AppError } from '../utils/AppError.js';
import { ROLES } from '../utils/constants.js';

const BCRYPT_COST = 10;
const TOKEN_LIFETIME = { patient: '1d', doctor: '1d', admin: '8h' };
const INVALID_CREDENTIALS = 'Email or password is incorrect. Check both and try again.';

export const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST);

export const signToken = (sub, role) =>
  jwt.sign({ sub: String(sub), role }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: TOKEN_LIFETIME[role],
  });

/** Returns the payload, or throws a 401 that says whether the session expired. */
export function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    throw new AppError(
      401,
      error.name === 'TokenExpiredError'
        ? 'Your session has expired. Log in again to continue.'
        : 'Your session is not valid. Log in again to continue.',
    );
  }
}

// Compared against when the email is unknown, so response time doesn't reveal which emails exist
const decoyHash = hashPassword('no-account-has-this-password');

/** Finds an account by email and checks its password. Both failures look identical. */
export async function authenticate(Model, email, password) {
  const account = await Model.findOne({ email }).select('+password');
  const matches = await bcrypt.compare(password, account?.password ?? (await decoyHash));
  if (!account || !matches) throw new AppError(401, INVALID_CREDENTIALS);
  return account;
}

const digest = (value) => createHash('sha256').update(value).digest();

export function authenticateAdmin(email, password) {
  const emailMatches = timingSafeEqual(digest(email), digest(env.ADMIN_EMAIL));
  const passwordMatches = timingSafeEqual(digest(password), digest(env.ADMIN_PASSWORD));
  if (!emailMatches || !passwordMatches) throw new AppError(401, INVALID_CREDENTIALS);
  return { name: 'Administrator', email: env.ADMIN_EMAIL, role: ROLES.ADMIN };
}
