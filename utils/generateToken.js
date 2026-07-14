const jwt = require('jsonwebtoken')

/**
 * Sign a short-lived access token carrying the user id + role.
 */
const generateAccessToken = (userId, role = 'user') => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  })
}

/**
 * Sign a longer-lived refresh token carrying only the user id.
 */
const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  })
}

/**
 * Set the refresh token as an httpOnly cookie.
 */
const setRefreshTokenCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production'
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true' || isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/api/auth', // only sent to auth routes (refresh/logout)
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days, keep in sync with JWT_REFRESH_EXPIRES_IN
  })
}

const clearRefreshTokenCookie = (res) => {
  res.clearCookie('refreshToken', { path: '/api/auth' })
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
}
