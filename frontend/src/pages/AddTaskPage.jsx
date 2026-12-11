import { useNavigate } from 'react-router-dom'
import TaskForm from '../components/TaskForm.jsx'
import useTasks from '../hooks/useTasks.js'
import useToast from '../hooks/useToast.js'
import { createTask } from '../services/taskService.js'

export default function AddTaskPage() {
  const navigate = useNavigate()
  const { refreshAll } = useTasks()
  const { notify } = useToast()

  async function handleSave(values) {
    const task = await createTask(values)
    await refreshAll()
    notify('Task created successfully.')
    navigate(`/tasks/${task._id}`)
  }

  return (
    <div className="page-stack narrow-page">
      <section className="page-intro">
        <p className="eyebrow">CAPTURE THE DETAILS</p>
        <h2>Add a new task</h2>
        <p className="muted-copy">Add the essentials now; you can update the task any time.</p>
      </section>
      <div className="surface-card">
        <TaskForm onSave={handleSave} submitLabel="Create task" />
      </div>
    </div>
  )
}
