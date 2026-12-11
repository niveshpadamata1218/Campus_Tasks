const priorityClassNames = {
  Low: 'priority-low',
  Medium: 'priority-medium',
  High: 'priority-high',
}

export default function PriorityBadge({ priority }) {
  return (
    <span className={`priority-label ${priorityClassNames[priority] || 'priority-medium'}`}>
      <span className="priority-dot" />
      {priority}
    </span>
  )
}
