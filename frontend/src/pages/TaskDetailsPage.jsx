import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, CalendarDays, Pencil, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DeleteConfirmation from '../components/DeleteConfirmation.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import useTasks from '../hooks/useTasks.js'
import useToast from '../hooks/useToast.js'
import { deleteTask, getTask, updateTask } from '../services/taskService.js'
import { getErrorMessage } from '../utils/errors.js'
import { formatDate, isOverdue, toTaskInput } from '../utils/taskUtils.js'

export default function TaskDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { refreshAll } = useTasks()
  const { notify } = useToast()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    getTask(id)
      .then((result) => {
        if (active) setTask(result)
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [id])

  async function handleStatusChange(event) {
    const status = event.target.value
    try {
      const updated = await updateTask(id, { ...toTaskInput(task), status })
      setTask(updated)
      await refreshAll()
      notify('Task status updated.')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteTask(id)
      await refreshAll()
      notify('Task deleted.')
      navigate('/tasks')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
      setDeleting(false)
    }
  }

  if (loading) return <LoadingSpinner label="Loading task..." />
  if (error) return <div className="error-banner" role="alert">{error}</div>
  if (!task) return null

  const overdue = isOverdue(task)

  return (
    <div className="page-stack narrow-page">
      <Link to="/tasks" className="back-link"><ArrowLeft size={17} /> Back to all tasks</Link>
      <article className="details-card">
        <div className="details-topline">
          <span className="eyebrow">{task.subject}</span>
          <PriorityBadge priority={task.priority} />
        </div>
        <h2>{task.title}</h2>
        <div className="details-badges">
          <StatusBadge status={task.status} />
          <span className={overdue ? 'detail-due overdue-text' : 'detail-due'}>
            <CalendarDays size={16} />{overdue ? 'Overdue · ' : 'Due '}{formatDate(task.dueDate)}
          </span>
        </div>
        <div className="details-divider" />
        <div className="detail-section">
          <h3><BookOpen size={17} /> Description</h3>
          <p className={task.description ? '' : 'muted-copy'}>
            {task.description || 'No description provided.'}
          </p>
        </div>
        <div className="detail-section status-update">
          <label htmlFor="detail-status">Update status</label>
          <select id="detail-status" value={task.status} onChange={handleStatusChange}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </div>
        <div className="details-footer">
          <div className="timestamp-copy">
            <span>Created {formatDate(task.createdAt)}</span>
            <span>Updated {formatDate(task.updatedAt)}</span>
          </div>
          <div className="detail-actions">
            <Link to={`/tasks/${id}/edit`} className="button button-secondary">
              <Pencil size={16} /> Edit
            </Link>
            <button type="button" className="button button-danger-outline" onClick={() => setConfirmDelete(true)}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </article>
      {confirmDelete && (
        <DeleteConfirmation
          title={task.title}
          isDeleting={deleting}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
