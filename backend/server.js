import 'dotenv/config'
import { createApp } from './app.js'
import { connectDB } from './config/db.js'

const port = Number(process.env.PORT) || 5000

try {
  await connectDB()
  createApp().listen(port, () => {
    console.log(`CampusTask API listening on port ${port}.`)
  })
} catch (error) {
  console.error(`Server startup failed: ${error.message}`)
  process.exitCode = 1
}
