import mongoose from 'mongoose'
import Task from '../models/Task.js'
import ApiError from '../utils/ApiError.js'
import { priorities, statuses, validateTaskInput } from '../utils/taskValidation.js'

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function startOfUtcDay(date = new Date()) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

export async function createTask(req, res) {
  const task = await Task.create(validateTaskInput(req.body))
  res.status(201).json({ success: true, data: task })
}

export async function getTasks(req, res) {
  const { search, status, priority, subject, sort = 'asc', overdue } = req.query

  if (search !== undefined && typeof search !== 'string') {
    throw new ApiError(400, 'search must be a string.')
  }
  if (subject !== undefined && typeof subject !== 'string') {
    throw new ApiError(400, 'subject must be a string.')
  }
  if (status && !statuses.includes(status)) {
    throw new ApiError(400, `status must be one of: ${statuses.join(', ')}.`)
  }
  if (priority && !priorities.includes(priority)) {
    throw new ApiError(400, `priority must be one of: ${priorities.join(', ')}.`)
  }
  if (!['asc', 'desc'].includes(sort)) {
    throw new ApiError(400, 'sort must be either asc or desc.')
  }
  if (overdue !== undefined && !['true', 'false'].includes(overdue)) {
    throw new ApiError(400, 'overdue must be true or false.')
  }

  const filter = {}
  if (status) filter.status = status
  if (priority) filter.priority = priority
  if (search?.trim()) filter.title = { $regex: escapeRegExp(search.trim()), $options: 'i' }
  if (subject?.trim()) {
    filter.subject = { $regex: `^${escapeRegExp(subject.trim())}$`, $options: 'i' }
  }

  const today = startOfUtcDay()
  if (overdue === 'true') {
    filter.dueDate = { $lt: today }
    filter.status = { ...(status ? { $eq: status } : {}), $ne: 'Completed' }
  } else if (overdue === 'false') {
    filter.$or = [{ dueDate: { $gte: today } }, { status: 'Completed' }]
  }

  const tasks = await Task.find(filter).sort({ dueDate: sort === 'asc' ? 1 : -1, createdAt: -1 })
  res.json({ success: true, data: tasks })
}

export async function getTaskById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Task ID is invalid.')
  }

  const task = await Task.findById(req.params.id)
  if (!task) throw new ApiError(404, 'Task not found.')
  res.json({ success: true, data: task })
}

export async function updateTask(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Task ID is invalid.')
  }

  const updates = validateTaskInput(req.body)
  const task = await Task.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  })

  if (!task) throw new ApiError(404, 'Task not found.')
  res.json({ success: true, data: task })
}

export async function deleteTask(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Task ID is invalid.')
  }

  const task = await Task.findByIdAndDelete(req.params.id)
  if (!task) throw new ApiError(404, 'Task not found.')
  res.json({ success: true, message: 'Task deleted successfully.' })
}

export async function getTaskStats(req, res) {
  const today = startOfUtcDay()
  const nextWeek = new Date(today)
  nextWeek.setUTCDate(nextWeek.getUTCDate() + 7)

  const [total, pending, inProgress, completed, overdue, upcoming, upcomingTasks] =
    await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: 'Pending' }),
    Task.countDocuments({ status: 'In Progress' }),
    Task.countDocuments({ status: 'Completed' }),
    Task.countDocuments({ dueDate: { $lt: today }, status: { $ne: 'Completed' } }),
    Task.countDocuments({
      dueDate: { $gte: today, $lt: nextWeek },
      status: { $ne: 'Completed' },
    }),
    Task.find({
      dueDate: { $gte: today, $lt: nextWeek },
      status: { $ne: 'Completed' },
    })
      .sort({ dueDate: 1 })
      .limit(5),
    ])

  res.json({
    success: true,
    data: {
      total,
      pending,
      inProgress,
      completed,
      overdue,
      upcoming,
      upcomingTasks,
    },
  })
}
