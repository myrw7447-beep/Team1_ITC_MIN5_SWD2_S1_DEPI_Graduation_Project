const AppError = require('../utils/AppError');

/**
 * Validate req.body using a Zod schema, stripping unknown fields to prevent mass assignment.
 * @param {import('zod').ZodTypeAny} schema
 */
module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues
      .map((i) => `${i.path.join('.') || 'body'}: ${i.message}`)
      .join(', ');
    return next(new AppError(message, 400));
  }
  req.body = result.data;
  next();
};
