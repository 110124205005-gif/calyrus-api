/**
 * Standardized JSON response helpers for Calyra API.
 */
function sendSuccess(res, statusCode, message, data = null, meta = null) {
  const payload = {
    success: true,
    message,
  };
  if (data !== null && data !== undefined) {
    payload.data = data;
  }
  if (meta !== null && meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
}

function sendError(res, statusCode, message, errors = null) {
  const payload = {
    success: false,
    message,
  };
  if (errors !== null && errors !== undefined) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
  sendError,
};
