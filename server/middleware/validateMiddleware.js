const { validationResult } = require('express-validator');

/**
 * Reusable express-validator result middleware.
 * Forwards a 400 validation error when any field check fails.
 */
function validateRequest(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const error = new Error('Validation failed');
  error.statusCode = 400;
  error.details = result.array().map((item) => ({
    field: item.path,
    message: item.msg,
  }));

  return next(error);
}

module.exports = { validateRequest };
