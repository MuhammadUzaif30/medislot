import { Doctor } from '../models/Doctor.js';
import { User } from '../models/User.js';
import { verifyToken } from '../services/auth.js';
import { AppError } from '../utils/AppError.js';
import { ROLES } from '../utils/constants.js';

const ACCOUNT_MODELS = { [ROLES.PATIENT]: User, [ROLES.DOCTOR]: Doctor };

/** Requires a valid token for `role`, then loads that account onto `req.account`. */
export const requireRole = (role) => async (req, _res, next) => {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme.toLowerCase() !== 'bearer' || !token) {
    throw new AppError(401, 'Log in to continue.');
  }

  const payload = verifyToken(token);
  if (payload.role !== role) {
    throw new AppError(403, 'Your account doesn’t have access to this.');
  }

  const Model = ACCOUNT_MODELS[role];
  if (Model) {
    req.account = await Model.findById(payload.sub);
    if (!req.account) throw new AppError(401, 'This account no longer exists.');
  }
  next();
};
