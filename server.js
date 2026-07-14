require('dotenv').config()

const app = require('./app')
const connectDB = require('./config/db')

const PORT = process.env.PORT || 5000

const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET']
const missing = requiredEnvVars.filter((key) => !process.env[key])
if (missing.length > 0) {
  console.error(`[server] Missing required environment variables: ${missing.join(', ')}`)
  console.error('[server] Copy .env.example to .env and fill in the values before starting.')
  process.exit(1)
}

let server

const start = async () => {
  await connectDB()

  server = app.listen(PORT, () => {
    console.log(`[server] Streamflix API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
  })
}

start()

// ---- Graceful shutdown & crash safety ----
const shutdown = (signal) => {
  console.log(`[server] ${signal} received, shutting down gracefully...`)
  if (server) {
    server.close(() => {
      console.log('[server] HTTP server closed')
      process.exit(0)
    })
  } else {
    process.exit(0)
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

process.on('unhandledRejection', (err) => {
  console.error('[server] Unhandled promise rejection:', err)
  if (server) {
    server.close(() => process.exit(1))
  } else {
    process.exit(1)
  }
})

process.on('uncaughtException', (err) => {
  console.error('[server] Uncaught exception:', err)
  process.exit(1)
})
