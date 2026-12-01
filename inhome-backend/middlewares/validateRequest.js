const AppError = require('../utils/AppError');

/**
 * Wraps a validation function: validator(req) -> { fields } or null/empty.
 */
function validateRequest(validator) {
  return (req, _res, next) => {
    const fields = validator(req);
    if (fields && Object.keys(fields).length > 0) {
      throw new AppError('Veuillez vérifier les champs saisis.', 400, fields);
    }
    next();
  };
}

module.exports = validateRequest;
