import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import TaskForm from '../components/TaskForm.jsx'
import useTasks from '../hooks/useTasks.js'
import useToast from '../hooks/useToast.js'
import { getTask, updateTask } from '../services/taskService.js'
import { getErrorMessage } from '../utils/errors.js'

export default function EditTaskPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { refreshAll } = useTasks()
  const { notify } = useToast()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  async function handleSave(values) {
    await updateTask(id, values)
    await refreshAll()
    notify('Task updated successfully.')
    navigate(`/tasks/${id}`)
  }

  if (loading) return <LoadingSpinner label="Loading task..." />
  if (error) return <div className="error-banner" role="alert">{error}</div>
  if (!task) return null

  return (
    <div className="page-stack narrow-page">
      <section className="page-intro">
        <p className="eyebrow">KEEP IT UP TO DATE</p>
        <h2>Edit task</h2>
        <p className="muted-copy">Change the assignment details, due date, or status.</p>
      </section>
      <div className="surface-card">
        <TaskForm task={task} onSave={handleSave} submitLabel="Save changes" />
      </div>
    </div>
  )
}
