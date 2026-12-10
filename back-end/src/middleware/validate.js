const AppError = require('../utils/AppError');

// Checks req.body (or req.query) against a Zod schema. Valid data replaces
// the input with unknown fields removed; invalid data becomes a 400 with a
// message for each field.
module.exports = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(source === 'query' ? { ...req.query } : req.body ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      fields[issue.path.join('.') || '_'] ??= issue.message;
    }
    throw new AppError(400, 'VALIDATION_ERROR', 'Check the highlighted fields.', fields);
  }
  if (source === 'query') req.validQuery = result.data;
  else req.body = result.data;
  next();
};
