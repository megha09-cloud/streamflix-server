const jwt = require('jsonwebtoken')
const asyncHandler = require('express-async-handler')
const User = require('../models/User')

/**
 * Verifies the Bearer access token and attaches req.user.
 * Expects: Authorization: Bearer <token>
 */
const protect = asyncHandler(async (req, res, next) => {
  let token

  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1]
  }

  if (!token) {
    res.status(401)
    throw new Error('Not authorized, no token provided')
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.id)
    if (!user || !user.isActive) {
      res.status(401)
      throw new Error('Not authorized, user no longer exists or is deactivated')
    }

    req.user = user
    next()
  } catch (err) {
    res.status(401)
    if (err.name === 'TokenExpiredError') {
      throw new Error('Access token expired')
    }
    throw new Error('Not authorized, token invalid')
  }
})

/**
 * Restricts a route to specific roles. Use after `protect`.
 * Example: router.delete('/:id', protect, authorize('admin'), handler)
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403)
      throw new Error('Forbidden: insufficient permissions')
    }
    next()
  }
}

module.exports = { protect, authorize }
