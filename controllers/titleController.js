const asyncHandler = require('express-async-handler')
const Title = require('../models/Title')

// @desc    List/search titles with pagination
// @route   GET /api/titles?search=&genre=&page=&limit=
// @access  Public
const listTitles = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50)
  const skip = (page - 1) * limit

  const filter = {}
  if (req.query.genre) filter.genres = req.query.genre
  if (req.query.type) filter.type = req.query.type
  if (req.query.search) filter.$text = { $search: req.query.search }

  const [titles, total] = await Promise.all([
    Title.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Title.countDocuments(filter),
  ])

  res.status(200).json({
    success: true,
    data: { titles },
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  })
})

// @desc    Get the ranked "Trending Now" list for the carousel
// @route   GET /api/titles/trending
// @access  Public
const getTrending = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 20)

  const titles = await Title.find({ trendingRank: { $ne: null } })
    .sort({ trendingRank: 1 })
    .limit(limit)

  res.status(200).json({ success: true, data: { titles } })
})

// @desc    Get a single title by id
// @route   GET /api/titles/:id
// @access  Public
const getTitleById = asyncHandler(async (req, res) => {
  const title = await Title.findById(req.params.id)

  if (!title) {
    res.status(404)
    throw new Error('Title not found')
  }

  res.status(200).json({ success: true, data: { title } })
})

// @desc    Create a title (admin only)
// @route   POST /api/titles
// @access  Private/Admin
const createTitle = asyncHandler(async (req, res) => {
  const title = await Title.create(req.body)
  res.status(201).json({ success: true, data: { title } })
})

// @desc    Update a title (admin only)
// @route   PATCH /api/titles/:id
// @access  Private/Admin
const updateTitle = asyncHandler(async (req, res) => {
  const title = await Title.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })

  if (!title) {
    res.status(404)
    throw new Error('Title not found')
  }

  res.status(200).json({ success: true, data: { title } })
})

// @desc    Delete a title (admin only)
// @route   DELETE /api/titles/:id
// @access  Private/Admin
const deleteTitle = asyncHandler(async (req, res) => {
  const title = await Title.findByIdAndDelete(req.params.id)

  if (!title) {
    res.status(404)
    throw new Error('Title not found')
  }

  res.status(200).json({ success: true, message: 'Title deleted' })
})

module.exports = { listTitles, getTrending, getTitleById, createTitle, updateTitle, deleteTitle }
