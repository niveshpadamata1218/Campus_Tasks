import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'
import request from 'supertest'
import { createApp } from '../app.js'
import { connectDB } from '../config/db.js'
import Task from '../models/Task.js'
import mongoose from 'mongoose'

let mongoServer
let app

before(async () => {
  mongoServer = await MongoMemoryServer.create()
  await connectDB(mongoServer.getUri())
  app = createApp()
})

after(async () => {
  await mongoose.disconnect()
  await mongoServer.stop()
})

test('task API supports validation, CRUD, filters, stats, and empty results', async (t) => {
  let taskId
  let completedTaskId
  let overdueTaskId
  let upcomingTaskId

  await t.test('empty database returns an empty list and zeroed statistics', async () => {
    const listResponse = await request(app).get('/api/tasks').expect(200)
    assert.deepEqual(listResponse.body.data, [])

    const statsResponse = await request(app).get('/api/tasks/stats').expect(200)
    assert.equal(statsResponse.body.data.total, 0)
    assert.equal(statsResponse.body.data.upcoming, 0)
  })

  await t.test('validates required fields and invalid dates', async () => {
    const missingTitle = await request(app)
      .post('/api/tasks')
      .send({ subject: 'Biology', dueDate: '2027-01-20' })
      .expect(400)
    assert.match(missingTitle.body.error.message, /title is required/i)

    const missingDate = await request(app)
      .post('/api/tasks')
      .send({ title: 'Lab report', subject: 'Biology' })
      .expect(400)
    assert.match(missingDate.body.error.message, /dueDate is required/i)

    const missingSubject = await request(app)
      .post('/api/tasks')
      .send({ title: 'Lab report', dueDate: '2027-01-20' })
      .expect(400)
    assert.match(missingSubject.body.error.message, /subject is required/i)

    await request(app)
      .post('/api/tasks')
      .send({ title: 'Invalid date', subject: 'Biology', dueDate: '2027-02-31' })
      .expect(400)

    await request(app)
      .post('/api/tasks')
      .send({ title: '   ', subject: 'Biology', dueDate: '2027-01-20' })
      .expect(400)

    await request(app)
      .post('/api/tasks')
      .send({
        title: 'Invalid priority',
        subject: 'Biology',
        dueDate: '2027-01-20',
        priority: 'Urgent',
      })
      .expect(400)
  })

  await t.test('creates and retrieves a task', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Cell structure worksheet',
        subject: 'Biology',
        description: 'Complete questions 1-8',
        dueDate: '2027-01-20',
        priority: 'High',
      })
      .expect(201)

    assert.equal(response.body.data.title, 'Cell structure worksheet')
    assert.equal(response.body.data.status, 'Pending')
    assert.ok(response.body.data.createdAt)
    taskId = response.body.data._id

    const byId = await request(app).get(`/api/tasks/${taskId}`).expect(200)
    assert.equal(byId.body.data.subject, 'Biology')

    const invalidId = await request(app).get('/api/tasks/not-an-id').expect(400)
    assert.match(invalidId.body.error.message, /invalid/i)
  })

  await t.test('updates a task and rejects invalid status values', async () => {
    const response = await request(app)
      .put(`/api/tasks/${taskId}`)
      .send({
        title: 'Cell structure worksheet',
        subject: 'Biology',
        description: 'Revised instructions',
        dueDate: '2027-01-21',
        priority: 'Medium',
        status: 'In Progress',
      })
      .expect(200)

    assert.equal(response.body.data.status, 'In Progress')
    assert.equal(response.body.data.description, 'Revised instructions')

    await request(app)
      .put(`/api/tasks/${taskId}`)
      .send({
        title: 'Cell structure worksheet',
        subject: 'Biology',
        dueDate: '2027-01-21',
        status: 'Started',
      })
      .expect(400)
  })

  await t.test('filters task lists and returns dashboard statistics', async () => {
    const completed = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Essay',
        subject: 'History',
        dueDate: '2027-02-01',
        priority: 'Low',
        status: 'Completed',
      })
      .expect(201)
    completedTaskId = completed.body.data._id

    const overdue = await request(app)
      .post('/api/tasks')
      .send({ title: 'Past assignment', subject: 'History', dueDate: '2020-01-01' })
      .expect(201)
    overdueTaskId = overdue.body.data._id

    const nextDay = new Date()
    nextDay.setUTCDate(nextDay.getUTCDate() + 1)
    const upcoming = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Upcoming assignment',
        subject: 'History',
        dueDate: nextDay.toISOString().slice(0, 10),
      })
      .expect(201)
    upcomingTaskId = upcoming.body.data._id

    const filtered = await request(app)
      .get('/api/tasks?status=In%20Progress&priority=Medium&subject=Biology&search=cell&sort=desc')
      .expect(200)
    assert.equal(filtered.body.data.length, 1)
    assert.equal(filtered.body.data[0]._id, taskId)

    const stats = await request(app).get('/api/tasks/stats').expect(200)
    assert.equal(stats.body.data.total, 4)
    assert.equal(stats.body.data.pending, 2)
    assert.equal(stats.body.data.inProgress, 1)
    assert.equal(stats.body.data.completed, 1)
    assert.equal(stats.body.data.overdue, 1)
    assert.equal(stats.body.data.upcoming, 1)

    const overdueTasks = await request(app).get('/api/tasks?overdue=true').expect(200)
    assert.deepEqual(overdueTasks.body.data.map((task) => task._id), [overdueTaskId])
  })

  await t.test('deletes tasks and reports missing records', async () => {
    await request(app).delete(`/api/tasks/${completedTaskId}`).expect(200)
    await request(app).get(`/api/tasks/${completedTaskId}`).expect(404)
    await request(app).delete(`/api/tasks/${overdueTaskId}`).expect(200)
    await request(app).delete(`/api/tasks/${upcomingTaskId}`).expect(200)
    await request(app).delete(`/api/tasks/${taskId}`).expect(200)
    await request(app).get('/api/tasks').expect(200).then((response) => {
      assert.deepEqual(response.body.data, [])
    })
  })
})

test('health endpoint reports database readiness', async () => {
  const response = await request(app).get('/api/health').expect(200)
  assert.equal(response.body.data.status, 'ok')
})
