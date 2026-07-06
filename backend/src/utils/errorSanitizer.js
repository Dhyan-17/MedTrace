/**
 * Utility to redact sensitive environment variables from logs and error messages.
 */

const SENSITIVE_VARS = [
  process.env.MONGO_URI,
  process.env.JWT_ACCESS_SECRET,
  process.env.JWT_REFRESH_SECRET,
  process.env.JWT_ADMIN_ACCESS_SECRET,
  process.env.JWT_ADMIN_REFRESH_SECRET
].filter(Boolean);

/**
 * Redact secrets and database credentials from a string.
 */
function sanitizeString(str) {
  if (!str || typeof str !== 'string') return str;
  let sanitized = str;

  // Redact any exact matches of sensitive variables
  for (const secret of SENSITIVE_VARS) {
    if (secret && secret.length > 3) { // Avoid redacting trivial/empty strings
      sanitized = sanitized.split(secret).join('[REDACTED]');
    }
  }

  // Redact MongoDB credentials pattern (username:password) in case they appear in other formats
  sanitized = sanitized.replace(/mongodb(?:\+srv)?:\/\/([^:]+):([^@]+)@/gi, 'mongodb$1://***:***@');

  return sanitized;
}

/**
 * Create a sanitized copy of an error object.
 */
function sanitizeError(err) {
  if (!err) return err;
  
  const sanitizedErr = new Error(sanitizeString(err.message));
  sanitizedErr.name = err.name;
  sanitizedErr.code = err.code;
  sanitizedErr.statusCode = err.statusCode;
  
  if (err.stack) {
    sanitizedErr.stack = sanitizeString(err.stack);
  }
  
  return sanitizedErr;
}

module.exports = {
  sanitizeString,
  sanitizeError
};
