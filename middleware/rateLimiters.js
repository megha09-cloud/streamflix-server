const rateLimit = require('express-rate-limit')

/**
 * Tighter limiter for auth endpoints (login/register/refresh) to slow down
 * credential-stuffing / brute-force attempts.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts from this IP, please try again after 15 minutes.',
  },
})

/**
 * General-purpose looser limiter for the rest of the API.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
})

module.exports = { authLimiter, apiLimiter }
