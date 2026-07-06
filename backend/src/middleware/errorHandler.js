/**
 * Centralized error handler middleware.
 * All errors in the app should be passed to next(err) to reach this handler.
 * Response shape is always: { success: false, message: string, code: string }
 *
 * Never logs passwords, tokens, or full request bodies containing sensitive fields.
 */
const { sanitizeString } = require('../utils/errorSanitizer');

const errorHandler = (err, req, res, _next) => {
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join('; ');
    return res.status(400).json({ success: false, message, code: 'VALIDATION_ERROR' });
  }

  // Mongoose duplicate key (unique constraint violation)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
      code: 'DUPLICATE_KEY',
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token', code: 'INVALID_TOKEN' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired', code: 'TOKEN_EXPIRED' });
  }

  // Zod validation errors (forwarded from validate middleware)
  if (err.name === 'ZodError') {
    const message = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    return res.status(400).json({ success: false, message, code: 'VALIDATION_ERROR' });
  }

  // App-level errors with a statusCode attached
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code || 'APP_ERROR',
    });
  }

  // Fallback — log unexpected errors but NEVER log sensitive fields
  console.error('[ERROR]', {
    method: req.method,
    path: req.path,
    message: sanitizeString(err.message),
    stack: process.env.NODE_ENV !== 'production' ? sanitizeString(err.stack) : undefined,
  });

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
};

/**
 * Helper to create a structured app error that the error handler understands.
 */
function createError(statusCode, message, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

module.exports = { errorHandler, createError };
