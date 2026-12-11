export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isOverdue(task, today = getLocalDateString()) {
  return task.status !== 'Completed' && task.dueDate.slice(0, 10) < today
}

export function formatDate(dateValue) {
  if (!dateValue) return 'No due date'
  const [year, month, day] = dateValue.slice(0, 10).split('-').map(Number)
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

export function toTaskInput(task) {
  return {
    title: task.title,
    subject: task.subject,
    description: task.description || '',
    dueDate: task.dueDate.slice(0, 10),
    priority: task.priority,
    status: task.status,
  }
}

export function filterTasks(tasks, filters, today = getLocalDateString()) {
  const search = filters.search.trim().toLowerCase()

  return tasks
    .filter((task) => !search || task.title.toLowerCase().includes(search))
    .filter((task) => !filters.status || task.status === filters.status)
    .filter((task) => !filters.priority || task.priority === filters.priority)
    .filter((task) => !filters.subject || task.subject === filters.subject)
    .filter((task) => !filters.overdueOnly || isOverdue(task, today))
    .sort((a, b) => {
      const direction = filters.sort === 'desc' ? -1 : 1
      return a.dueDate.localeCompare(b.dueDate) * direction
    })
}
