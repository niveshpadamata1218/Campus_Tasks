import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import taskRoutes from './routes/taskRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js'

export function createApp() {
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  const app = express()

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
        const error = new Error('Origin is not allowed by CORS.')
        error.statusCode = 403
        return callback(error)
      },
    }),
  )
  app.use(express.json({ limit: '10kb' }))

  app.get('/api/health', (req, res) => {
    const connected = mongoose.connection.readyState === 1
    res.status(connected ? 200 : 503).json({
      success: connected,
      data: { status: connected ? 'ok' : 'database unavailable' },
    })
  })

  app.use('/api/tasks', taskRoutes)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
