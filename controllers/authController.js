const crypto = require('crypto')
const asyncHandler = require('express-async-handler')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const {
  generateAccessToken,
  generateRefreshToken,
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} = require('../utils/generateToken')

// Store only a hash of each refresh token server-side, never the raw value
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    res.status(409)
    throw new Error('An account with this email already exists')
  }

  const user = await User.create({ name, email, password })

  const accessToken = generateAccessToken(user._id, user.role)
  const refreshToken = generateRefreshToken(user._id)

  user.refreshTokens.push(hashToken(refreshToken))
  user.lastLogin = new Date()
  await user.save()

  setRefreshTokenCookie(res, refreshToken)

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: user.toJSON(),
      accessToken,
    },
  })
})

// @desc    Log in an existing user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshTokens')

  if (!user || !(await user.comparePassword(password))) {
    res.status(401)
    throw new Error('Invalid email or password')
  }

  if (!user.isActive) {
    res.status(403)
    throw new Error('This account has been deactivated')
  }

  const accessToken = generateAccessToken(user._id, user.role)
  const refreshToken = generateRefreshToken(user._id)

  // cap stored refresh tokens per user (simple multi-device support)
  user.refreshTokens = [...user.refreshTokens.slice(-4), hashToken(refreshToken)]
  user.lastLogin = new Date()
  await user.save()

  setRefreshTokenCookie(res, refreshToken)

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: {
      user: user.toJSON(),
      accessToken,
    },
  })
})

// @desc    Exchange a valid refresh token (cookie) for a new access token
// @route   POST /api/auth/refresh
// @access  Public (requires refreshToken cookie)
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken

  if (!token) {
    res.status(401)
    throw new Error('No refresh token provided')
  }

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
  } catch (err) {
    clearRefreshTokenCookie(res)
    res.status(401)
    throw new Error('Refresh token invalid or expired, please log in again')
  }

  const user = await User.findById(decoded.id).select('+refreshTokens')
  const hashed = hashToken(token)

  if (!user || !user.refreshTokens.includes(hashed)) {
    clearRefreshTokenCookie(res)
    res.status(401)
    throw new Error('Refresh token not recognized, please log in again')
  }

  // rotate the refresh token
  const newRefreshToken = generateRefreshToken(user._id)
  user.refreshTokens = user.refreshTokens.filter((t) => t !== hashed)
  user.refreshTokens.push(hashToken(newRefreshToken))
  await user.save()

  setRefreshTokenCookie(res, newRefreshToken)

  const accessToken = generateAccessToken(user._id, user.role)

  res.status(200).json({
    success: true,
    data: { accessToken },
  })
})

// @desc    Log out — revoke the refresh token
// @route   POST /api/auth/logout
// @access  Public
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken

  if (token) {
    const decoded = jwt.decode(token)
    if (decoded?.id) {
      const hashed = hashToken(token)
      await User.findByIdAndUpdate(decoded.id, { $pull: { refreshTokens: hashed } })
    }
  }

  clearRefreshTokenCookie(res)
  res.status(200).json({ success: true, message: 'Logged out successfully' })
})

// @desc    Get the currently authenticated user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user.toJSON() } })
})

module.exports = { register, login, refresh, logout, getMe }
