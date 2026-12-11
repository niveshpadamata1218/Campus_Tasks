import { BookOpen, CalendarDays, MoreHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import PriorityBadge from './PriorityBadge.jsx'
import StatusBadge from './StatusBadge.jsx'
import { formatDate, isOverdue } from '../utils/taskUtils.js'

export default function TaskCard({ task, onDelete, onStatusChange }) {
  const overdue = isOverdue(task)

  return (
    <article className={`task-card ${overdue ? 'task-card-overdue' : ''}`}>
      <div className="task-card-main">
        <div className="task-card-title-row">
          <Link to={`/tasks/${task._id}`} className="task-title">{task.title}</Link>
          <PriorityBadge priority={task.priority} />
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <span><BookOpen size={15} />{task.subject}</span>
          <span className={overdue ? 'due-date overdue-text' : 'due-date'}>
            <CalendarDays size={15} />{overdue ? 'Overdue · ' : 'Due '}{formatDate(task.dueDate)}
          </span>
        </div>
      </div>
      <div className="task-card-actions">
        <StatusBadge status={task.status} />
        <label className="sr-only" htmlFor={`status-${task._id}`}>Update status for {task.title}</label>
        <select
          id={`status-${task._id}`}
          className="status-select"
          value={task.status}
          onChange={(event) => onStatusChange(task, event.target.value)}
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <Link to={`/tasks/${task._id}`} className="icon-button task-more" aria-label={`View ${task.title}`}>
          <MoreHorizontal size={19} />
        </Link>
        <button
          type="button"
          className="text-button delete-link"
          onClick={() => onDelete(task)}
          aria-label={`Delete ${task.title}`}
        >
          Delete
        </button>
      </div>
    </article>
  )
}
