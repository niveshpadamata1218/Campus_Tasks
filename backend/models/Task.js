import mongoose from 'mongoose'
import { priorities, statuses } from '../utils/taskValidation.js'

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      maxlength: [120, 'Title must be 120 characters or fewer.'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required.'],
      trim: true,
      maxlength: [80, 'Subject must be 80 characters or fewer.'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description must be 1000 characters or fewer.'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required.'],
    },
    priority: {
      type: String,
      enum: priorities,
      default: 'Medium',
    },
    status: {
      type: String,
      enum: statuses,
      default: 'Pending',
    },
  },
  { timestamps: true },
)

taskSchema.index({ dueDate: 1, status: 1 })

const Task = mongoose.model('Task', taskSchema)

export default Task
