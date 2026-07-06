const { ZodError } = require('zod');

/**
 * Validation middleware factory.
 * Usage: validate(schema) — schema is a Zod schema object.
 * Validates req.body against the schema and strips unknown fields.
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.errors
      .map((e) => `${e.path.join('.')}: ${e.message}`)
      .join('; ');
    return res.status(400).json({ success: false, message, code: 'VALIDATION_ERROR' });
  }
  req.body = result.data; // Replace body with parsed (stripped of unknown fields)
  next();
};

/**
 * Query validation middleware factory.
 * Validates req.query against a Zod schema.
 */
const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const message = result.error.errors
      .map((e) => `${e.path.join('.')}: ${e.message}`)
      .join('; ');
    return res.status(400).json({ success: false, message, code: 'VALIDATION_ERROR' });
  }
  req.query = result.data;
  next();
};

module.exports = { validate, validateQuery };
