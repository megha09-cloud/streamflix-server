const mongoose = require('mongoose')

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Profile name is required'],
      trim: true,
      maxlength: [40, 'Profile name cannot exceed 40 characters'],
    },
    avatarColor: {
      type: String,
      default: '#E50914',
    },
    isKids: {
      type: Boolean,
      default: false,
    },
    maturityLimit: {
      // used only when isKids is true, e.g. 'G', 'PG', 'PG-13'
      type: String,
      default: 'PG',
    },
    myList: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Title',
      },
    ],
  },
  { timestamps: true }
)

// A user can't have two profiles with the same name
profileSchema.index({ user: 1, name: 1 }, { unique: true })

module.exports = mongoose.model('Profile', profileSchema)
