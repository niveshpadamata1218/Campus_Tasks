import { useState } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '../utils/errors.js'
import { toTaskInput } from '../utils/taskUtils.js'

const emptyTask = {
  title: '',
  subject: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  status: 'Pending',
}

function toFormValues(task) {
  if (!task) return emptyTask
  return toTaskInput(task)
}

export default function TaskForm({ task, onSave, submitLabel }) {
  const [values, setValues] = useState(() => toFormValues(task))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await onSave(values)
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <div className="form-grid">
        <label className="form-field form-field-wide">
          <span>Task title <b>*</b></span>
          <input
            name="title"
            value={values.title}
            onChange={updateField}
            maxLength="120"
            placeholder="e.g. Complete biology lab report"
            required
          />
        </label>
        <label className="form-field">
          <span>Subject <b>*</b></span>
          <input
            name="subject"
            value={values.subject}
            onChange={updateField}
            maxLength="80"
            placeholder="e.g. Biology"
            required
          />
        </label>
        <label className="form-field">
          <span>Due date <b>*</b></span>
          <input name="dueDate" type="date" value={values.dueDate} onChange={updateField} required />
        </label>
        <label className="form-field">
          <span>Priority</span>
          <select name="priority" value={values.priority} onChange={updateField}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <label className="form-field">
          <span>Status</span>
          <select name="status" value={values.status} onChange={updateField}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </label>
        <label className="form-field form-field-wide">
          <span>Description <small>(optional)</small></span>
          <textarea
            name="description"
            value={values.description}
            onChange={updateField}
            maxLength="1000"
            rows="4"
            placeholder="Add notes, requirements, or helpful details..."
          />
          <small className="character-count">{values.description.length}/1000</small>
        </label>
      </div>
      <div className="form-actions">
        <Link to={task ? `/tasks/${task._id}` : '/tasks'} className="button button-secondary">
          <ArrowLeft size={17} /> Cancel
        </Link>
        <button type="submit" className="button button-primary" disabled={saving}>
          <Save size={17} />{saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
