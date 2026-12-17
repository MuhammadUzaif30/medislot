/** An expected failure whose message is safe to show to the user. */
export class AppError extends Error {
  /**
   * @param {number} status HTTP status code
   * @param {string} message human-readable explanation
   * @param {Record<string, string>} [errors] messages keyed by field name
   */
  constructor(status, message, errors) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.errors = errors;
  }
}
