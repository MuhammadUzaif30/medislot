import { AppError } from '../utils/AppError.js';

function hasOperatorKey(value) {
  if (value === null || typeof value !== 'object') return false;
  return Object.entries(value).some(([key, child]) => key.includes('$') || hasOperatorKey(child));
}

/** Blocks NoSQL injection: no request may carry a key containing `$`, at any depth. */
export function rejectOperators(req, _res, next) {
  if (hasOperatorKey(req.body) || hasOperatorKey(req.query)) {
    throw new AppError(400, 'The request contains characters that aren’t allowed.');
  }
  next();
}
