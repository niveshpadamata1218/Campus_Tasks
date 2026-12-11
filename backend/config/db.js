import mongoose from 'mongoose'

export async function connectDB(uri = process.env.MONGODB_URI, options = {}) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.')
  }

  await mongoose.connect(uri, options)
  console.log('Connected to MongoDB.')
  return mongoose.connection
}
