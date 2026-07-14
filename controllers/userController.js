const asyncHandler = require('express-async-handler')
const User = require('../models/User')

// @desc    Update the logged-in user's own account (name, plan)
// @route   PATCH /api/users/me
// @access  Private
const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'plan']
  const updates = {}

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field]
  })

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  })

  res.status(200).json({ success: true, data: { user: user.toJSON() } })
})

// @desc    Change the logged-in user's password
// @route   PATCH /api/users/me/password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body

  const user = await User.findById(req.user._id).select('+password')

  if (!(await user.comparePassword(currentPassword))) {
    res.status(401)
    throw new Error('Current password is incorrect')
  }

  user.password = newPassword
  // force re-login on all other devices for security
  user.refreshTokens = []
  await user.save()

  res.status(200).json({ success: true, message: 'Password updated successfully, please log in again' })
})

// @desc    Deactivate (soft-delete) the logged-in user's account
// @route   DELETE /api/users/me
// @access  Private
const deleteMe = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false, refreshTokens: [] })
  res.status(200).json({ success: true, message: 'Account deactivated' })
})

// @desc    List all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100)
  const skip = (page - 1) * limit

  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(),
  ])

  res.status(200).json({
    success: true,
    data: { users },
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  })
})

module.exports = { updateMe, changePassword, deleteMe, listUsers }
