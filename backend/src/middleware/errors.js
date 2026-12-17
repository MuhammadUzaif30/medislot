import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(404, `No API route matches ${req.method} ${req.path}.`));
}

/** Turns known library errors into safe ones. Anything unrecognised returns undefined. */
function translate(error) {
  if (error instanceof AppError) return error;
  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'The request body is not valid JSON.');
  }
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'The request is too large.');
  }
  if (error.code === 11000 && error.keyPattern?.email) {
    const message = 'An account with this email already exists. Log in or use another email.';
    return new AppError(409, message, { email: message });
  }
  if (error instanceof URIError || (error.expose && error.status >= 400 && error.status < 500)) {
    return new AppError(error.status ?? 400, 'The request couldn’t be understood.');
  }
  return undefined;
}

// Express recognises error handlers by their four parameters
export function errorHandler(error, req, res, _next) {
  const known = translate(error);
  if (!known) console.error(`${req.method} ${req.originalUrl}`, error);

  res.status(known?.status ?? 500).json({
    success: false,
    message: known?.message ?? 'Something went wrong on our side. Please try again.',
    ...(known?.errors && { errors: known.errors }),
  });
}
