const express = require('express')
const { body } = require('express-validator')
const {
  listTitles,
  getTrending,
  getTitleById,
  createTitle,
  updateTitle,
  deleteTitle,
} = require('../controllers/titleController')
const { protect, authorize } = require('../middleware/authMiddleware')
const validateRequest = require('../middleware/validateRequest')

const router = express.Router()

// public
router.get('/', listTitles)
router.get('/trending', getTrending)
router.get('/:id', getTitleById)

// admin only
router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('type').optional().isIn(['movie', 'series']),
  ],
  validateRequest,
  createTitle
)

router.patch('/:id', protect, authorize('admin'), updateTitle)
router.delete('/:id', protect, authorize('admin'), deleteTitle)

module.exports = router
