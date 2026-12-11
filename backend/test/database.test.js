import assert from 'node:assert/strict'
import { test } from 'node:test'
import { connectDB } from '../config/db.js'

test('connection helper reports a failed MongoDB connection', async () => {
  await assert.rejects(
    connectDB('mongodb://127.0.0.1:1/campustask', { serverSelectionTimeoutMS: 100 }),
  )
})
