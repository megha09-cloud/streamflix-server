const asyncHandler = require('express-async-handler')
const Profile = require('../models/Profile')

const MAX_PROFILES_PER_USER = 5

// @desc    List profiles belonging to the logged-in user
// @route   GET /api/profiles
// @access  Private
const listProfiles = asyncHandler(async (req, res) => {
  const profiles = await Profile.find({ user: req.user._id }).sort({ createdAt: 1 })
  res.status(200).json({ success: true, data: { profiles } })
})

// @desc    Create a new profile (e.g. a kids profile) for the logged-in user
// @route   POST /api/profiles
// @access  Private
const createProfile = asyncHandler(async (req, res) => {
  const count = await Profile.countDocuments({ user: req.user._id })
  if (count >= MAX_PROFILES_PER_USER) {
    res.status(400)
    throw new Error(`You can have at most ${MAX_PROFILES_PER_USER} profiles`)
  }

  const { name, avatarColor, isKids, maturityLimit } = req.body

  const profile = await Profile.create({
    user: req.user._id,
    name,
    avatarColor,
    isKids,
    maturityLimit,
  })

  res.status(201).json({ success: true, data: { profile } })
})

// @desc    Update one of the logged-in user's profiles
// @route   PATCH /api/profiles/:id
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ _id: req.params.id, user: req.user._id })

  if (!profile) {
    res.status(404)
    throw new Error('Profile not found')
  }

  const allowedFields = ['name', 'avatarColor', 'isKids', 'maturityLimit']
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) profile[field] = req.body[field]
  })

  await profile.save()
  res.status(200).json({ success: true, data: { profile } })
})

// @desc    Delete one of the logged-in user's profiles
// @route   DELETE /api/profiles/:id
// @access  Private
const deleteProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOneAndDelete({ _id: req.params.id, user: req.user._id })

  if (!profile) {
    res.status(404)
    throw new Error('Profile not found')
  }

  res.status(200).json({ success: true, message: 'Profile deleted' })
})

// @desc    Add or remove a title from a profile's "My List"
// @route   PATCH /api/profiles/:id/my-list
// @access  Private
const toggleMyList = asyncHandler(async (req, res) => {
  const { titleId, action } = req.body // action: 'add' | 'remove'

  const profile = await Profile.findOne({ _id: req.params.id, user: req.user._id })
  if (!profile) {
    res.status(404)
    throw new Error('Profile not found')
  }

  if (action === 'add') {
    if (!profile.myList.some((id) => id.toString() === titleId)) {
      profile.myList.push(titleId)
    }
  } else if (action === 'remove') {
    profile.myList = profile.myList.filter((id) => id.toString() !== titleId)
  } else {
    res.status(400)
    throw new Error("action must be 'add' or 'remove'")
  }

  await profile.save()
  res.status(200).json({ success: true, data: { profile } })
})

module.exports = { listProfiles, createProfile, updateProfile, deleteProfile, toggleMyList }
