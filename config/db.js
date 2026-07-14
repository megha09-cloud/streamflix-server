const mongoose = require('mongoose')
const dns=require('dns');
dns.setServers(['8.8.8.8','1.1.1.1']);

const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true)

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Modern mongoose (>=6) no longer needs useNewUrlParser / useUnifiedTopology,
      // they're kept here as no-ops for clarity if you're on an older driver.
    })

    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`)

    mongoose.connection.on('error', (err) => {
      console.error(`[db] MongoDB connection error: ${err.message}`)
    })

    mongoose.connection.on('disconnected', () => {
      console.warn('[db] MongoDB disconnected')
    })
  } catch (error) {
    console.error(`[db] Failed to connect to MongoDB: ${error.message}`)
    process.exit(1)
  }
}

module.exports = connectDB
