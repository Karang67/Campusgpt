/**
 * Async wrapper to catch errors from async route handlers
 * Eliminates the need for try/catch in every controller
 * @param {Function} fn - async route handler
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
