import mongoose from 'mongoose'
import config from './environment.js'

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }
  try {
    await mongoose.connect(config.mongoUrl)
    console.log(`[GreenBot] Connected to MongoDB at ${config.mongoUrl}`)
    return mongoose.connection
  } catch (err) {
    console.warn(`[GreenBot] MongoDB connection warning: ${err.message}`)
    return null
  }
}

export default connectDatabase
