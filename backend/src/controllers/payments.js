import { AppError } from '../utils/AppError.js';

/** Stripe Checkout arrives in phase P5. Until then every payment route answers 501. */
export function notImplemented() {
  throw new AppError(501, 'Online payment isn’t available yet.');
}
