const { validationResult } = require('express-validator')

/**
 * Runs after an array of express-validator checks. If any failed,
 * responds 400 with a list of field errors; otherwise calls next().
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    })
  }
  next()
}

module.exports = validateRequest
