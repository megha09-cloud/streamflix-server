const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never returned by default in queries
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    plan: {
      type: String,
      enum: ['mobile', 'basic', 'standard', 'premium'],
      default: 'basic',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshTokens: {
      // hashed refresh tokens currently valid for this user (supports multi-device logout)
      type: [String],
      default: [],
      select: false,
    },
    lastLogin: {
      type: Date,
    },
  },
  { timestamps: true }
)

//userSchema.index({ email: 1 }, { unique: true })

// Hash password before saving, only if it was modified
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// Instance method: compare plaintext password against stored hash
userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password)
}

// Never leak password/refreshTokens even if select() was overridden upstream
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password
    delete ret.refreshTokens
    delete ret.__v
    return ret
  },
})

module.exports = mongoose.model('User', userSchema)
