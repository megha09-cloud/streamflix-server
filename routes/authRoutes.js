const express = require('express')
const { body } = require('express-validator')
const { register, login, refresh, logout, getMe } = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')
const validateRequest = require('../middleware/validateRequest')
const { authLimiter } = require('../middleware/rateLimiters')

const router = express.Router()

const registerValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
]

const loginValidators = [
  body('email').isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
]

router.post('/register', authLimiter, registerValidators, validateRequest, register)
router.post('/login', authLimiter, loginValidators, validateRequest, login)
router.post('/refresh', authLimiter, refresh)
router.post('/logout', logout)
router.get('/me', protect, getMe)

module.exports = router
