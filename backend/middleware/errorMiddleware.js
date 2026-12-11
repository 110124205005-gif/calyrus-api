const { sendError } = require('../utils/response');

/**
 * 404 handler for unmatched API routes.
 */
function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

/**
 * Centralized Express error handler.
 */
function errorHandler(err, req, res, next) {
  console.error('[API Error]:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return sendError(res, statusCode, message, err.errors || null);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
