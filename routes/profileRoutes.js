const express = require('express')
const { body } = require('express-validator')
const {
  listProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  toggleMyList,
} = require('../controllers/profileController')
const { protect } = require('../middleware/authMiddleware')
const validateRequest = require('../middleware/validateRequest')

const router = express.Router()

router.use(protect)

router
  .route('/')
  .get(listProfiles)
  .post(
    [body('name').trim().notEmpty().withMessage('Profile name is required')],
    validateRequest,
    createProfile
  )

router.route('/:id').patch(updateProfile).delete(deleteProfile)

router.patch(
  '/:id/my-list',
  [
    body('titleId').isMongoId().withMessage('titleId must be a valid id'),
    body('action').isIn(['add', 'remove']).withMessage("action must be 'add' or 'remove'"),
  ],
  validateRequest,
  toggleMyList
)

module.exports = router
