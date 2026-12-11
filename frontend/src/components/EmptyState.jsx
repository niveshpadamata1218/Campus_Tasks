import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Add a task to keep your deadlines in one place.',
  action = true,
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><ClipboardList size={23} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && (
        <Link to="/tasks/new" className="button button-primary">
          Add your first task
        </Link>
      )}
    </div>
  )
}
