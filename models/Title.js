const mongoose = require('mongoose')

const titleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['movie', 'series'],
      default: 'movie',
    },
    synopsis: {
      type: String,
      trim: true,
      maxlength: [1000, 'Synopsis cannot exceed 1000 characters'],
    },
    genres: [{ type: String, trim: true }],
    releaseYear: {
      type: Number,
    },
    maturityRating: {
      type: String,
      default: 'U/A 13+',
    },
    posterColor: {
      // placeholder color swatch — swap for a real posterUrl once you have artwork
      type: String,
      default: '#7c2d12',
    },
    posterUrl: {
      type: String,
      trim: true,
    },
    trendingRank: {
      // 1-N; only titles with a rank set show in the Trending Now carousel, sorted ascending
      type: Number,
      min: 1,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

titleSchema.index({ trendingRank: 1 })
titleSchema.index({ title: 'text', synopsis: 'text' })

module.exports = mongoose.model('Title', titleSchema)
