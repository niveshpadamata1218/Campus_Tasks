import ApiError from './ApiError.js'

export const priorities = ['Low', 'Medium', 'High']
export const statuses = ['Pending', 'In Progress', 'Completed']

const taskFields = ['title', 'subject', 'description', 'dueDate', 'priority', 'status']

export function validateTaskInput(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'Request body must be a JSON object.')
  }

  const task = {}
  const requiredFields = partial ? [] : ['title', 'subject', 'dueDate']

  for (const field of requiredFields) {
    if (input[field] === undefined || input[field] === null || input[field] === '') {
      throw new ApiError(400, `${field} is required.`)
    }
  }

  for (const field of taskFields) {
    if (input[field] === undefined) continue

    const value = input[field]
    if (field === 'title' || field === 'subject') {
      if (typeof value !== 'string' || value.trim().length === 0) {
        throw new ApiError(400, `${field} must be a non-empty string.`)
      }
      const maxLength = field === 'title' ? 120 : 80
      if (value.trim().length > maxLength) {
        throw new ApiError(400, `${field} must be ${maxLength} characters or fewer.`)
      }
      task[field] = value.trim()
    } else if (field === 'description') {
      if (typeof value !== 'string') {
        throw new ApiError(400, 'description must be a string.')
      }
      if (value.length > 1000) {
        throw new ApiError(400, 'description must be 1000 characters or fewer.')
      }
      task[field] = value.trim()
    } else if (field === 'dueDate') {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new ApiError(400, 'dueDate must be a valid date in YYYY-MM-DD format.')
      }
      const parsedDate = new Date(`${value}T00:00:00.000Z`)
      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== value
      ) {
        throw new ApiError(400, 'dueDate must be a valid date in YYYY-MM-DD format.')
      }
      task[field] = parsedDate
    } else if (field === 'priority') {
      if (!priorities.includes(value)) {
        throw new ApiError(400, `priority must be one of: ${priorities.join(', ')}.`)
      }
      task[field] = value
    } else if (field === 'status') {
      if (!statuses.includes(value)) {
        throw new ApiError(400, `status must be one of: ${statuses.join(', ')}.`)
      }
      task[field] = value
    }
  }

  return task
}
