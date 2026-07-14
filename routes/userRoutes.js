const express = require('express')
const { body } = require('express-validator')
const { updateMe, changePassword, deleteMe, listUsers } = require('../controllers/userController')
const { protect, authorize } = require('../middleware/authMiddleware')
const validateRequest = require('../middleware/validateRequest')

const router = express.Router()

router.use(protect) // every route below requires a valid access token

router.patch(
  '/me',
  [body('name').optional().trim().notEmpty().withMessage('Name cannot be empty')],
  validateRequest,
  updateMe
)

router.patch(
  '/me/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters')
      .matches(/\d/)
      .withMessage('New password must contain at least one number'),
  ],
  validateRequest,
  changePassword
)

router.delete('/me', deleteMe)

// admin-only
router.get('/', authorize('admin'), listUsers)

module.exports = router
