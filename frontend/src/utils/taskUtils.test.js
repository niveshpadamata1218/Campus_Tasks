import { describe, expect, it } from 'vitest'
import { filterTasks, isOverdue, toTaskInput } from './taskUtils.js'

const tasks = [
  { _id: '1', title: 'Math worksheet', subject: 'Math', dueDate: '2027-01-12', priority: 'High', status: 'Pending' },
  { _id: '2', title: 'History essay', subject: 'History', dueDate: '2027-01-08', priority: 'Low', status: 'Completed' },
  { _id: '3', title: 'Math project', subject: 'Math', dueDate: '2027-01-15', priority: 'Medium', status: 'In Progress' },
]

describe('task date and list helpers', () => {
  it('marks only unfinished tasks with earlier due dates as overdue', () => {
    expect(isOverdue(tasks[0], '2027-01-13')).toBe(true)
    expect(isOverdue(tasks[1], '2027-01-13')).toBe(false)
    expect(isOverdue(tasks[2], '2027-01-15')).toBe(false)
  })

  it('combines search and filters while sorting by the selected due-date direction', () => {
    const result = filterTasks(
      tasks,
      {
        search: 'math',
        status: '',
        priority: '',
        subject: 'Math',
        sort: 'desc',
        overdueOnly: false,
      },
      '2027-01-01',
    )

    expect(result.map((task) => task._id)).toEqual(['3', '1'])
  })

  it('returns only overdue tasks when the overdue filter is enabled', () => {
    const result = filterTasks(
      tasks,
      {
        search: '',
        status: '',
        priority: '',
        subject: '',
        sort: 'asc',
        overdueOnly: true,
      },
      '2027-01-13',
    )

    expect(result.map((task) => task._id)).toEqual(['1'])
  })

  it('converts an API task date to the date-only format expected by update requests', () => {
    expect(toTaskInput({
      ...tasks[0],
      dueDate: '2027-01-12T00:00:00.000Z',
    }).dueDate).toBe('2027-01-12')
  })
})
