const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')
const mongoSanitize = require('express-mongo-sanitize')

const authRoutes = require('./routes/authRoutes')
const userRoutes = require('./routes/userRoutes')
const profileRoutes = require('./routes/profileRoutes')
const titleRoutes = require('./routes/titleRoutes')
const { notFound, errorHandler } = require('./middleware/errorMiddleware')
const { apiLimiter } = require('./middleware/rateLimiters')

const app = express()

// trust first proxy (needed on Render/Railway/Heroku/behind nginx for correct req.ip + secure cookies)
app.set('trust proxy', 1)

// ---- Security & parsing middleware ----
app.use(helmet())
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))
app.use(cookieParser())
app.use(mongoSanitize())

// ---- CORS ----
const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      // allow requests with no origin (curl, mobile apps, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  })
)

// ---- Logging ----
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
} else {
  app.use(morgan('combined'))
}

// ---- Rate limiting (applies to all /api routes) ----
app.use('/api', apiLimiter)

// ---- Health check ----
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Streamflix API is healthy', timestamp: new Date().toISOString() })
})

// ---- Routes ----
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/profiles', profileRoutes)
app.use('/api/titles', titleRoutes)

// ---- 404 + error handler (must be last) ----
app.use(notFound)
app.use(errorHandler)

module.exports = app
