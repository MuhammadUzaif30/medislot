import { AppError } from '../utils/AppError.js';

/**
 * Parses `body`, `query` and `params` with zod schemas. Handlers read the cleaned result from
 * `req.valid`, never the raw input; unknown fields are dropped. With `imageRequired`, a missing
 * upload is reported together with the other field errors.
 */
export const validate =
  (schemas, { imageRequired = false } = {}) =>
  (req, _res, next) => {
    const errors = {};
    req.valid = {};

    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        req.valid[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          errors[issue.path.join('.') || part] ??= issue.message;
        }
      }
    }

    if (imageRequired && !req.file) errors.image = 'Add a profile image.';

    const messages = Object.values(errors);
    if (messages.length > 0) {
      const message = messages.length === 1 ? messages[0] : 'Please fix the highlighted fields.';
      throw new AppError(400, message, errors);
    }
    next();
  };
