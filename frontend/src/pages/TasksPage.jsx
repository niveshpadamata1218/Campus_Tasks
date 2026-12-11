import { useMemo, useState } from 'react'
import { ListFilter, RotateCcw } from 'lucide-react'
import DeleteConfirmation from '../components/DeleteConfirmation.jsx'
import FilterPanel from '../components/FilterPanel.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import SearchBar from '../components/SearchBar.jsx'
import TaskList from '../components/TaskList.jsx'
import useTasks from '../hooks/useTasks.js'
import useToast from '../hooks/useToast.js'
import { deleteTask, updateTask } from '../services/taskService.js'
import { getErrorMessage } from '../utils/errors.js'
import { filterTasks, toTaskInput } from '../utils/taskUtils.js'

const initialFilters = {
  search: '',
  status: '',
  priority: '',
  subject: '',
  sort: 'asc',
  overdueOnly: false,
}

export default function TasksPage() {
  const { tasks, loading, tasksError, refreshAll, refreshTasks } = useTasks()
  const { notify } = useToast()
  const [filters, setFilters] = useState(initialFilters)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState('')

  const subjects = useMemo(
    () => [...new Set(tasks.map((task) => task.subject))].sort((a, b) => a.localeCompare(b)),
    [tasks],
  )
  const visibleTasks = useMemo(() => filterTasks(tasks, filters), [tasks, filters])

  function updateFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }))
  }

  async function handleDelete() {
    if (!taskToDelete) return
    setDeleting(true)
    setActionError('')
    try {
      await deleteTask(taskToDelete._id)
      setTaskToDelete(null)
      notify('Task deleted.')
      await refreshAll()
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function handleStatusChange(task, status) {
    try {
      await updateTask(task._id, { ...toTaskInput(task), status })
      notify('Task status updated.')
      await refreshAll()
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    }
  }

  if (loading) return <LoadingSpinner />
  if (tasksError && tasks.length === 0) {
    return (
      <div className="error-banner" role="alert">
        <span>{tasksError}</span>
        <button type="button" className="text-button" onClick={refreshTasks}>Try again</button>
      </div>
    )
  }

  return (
    <div className="page-stack">
      {(tasksError || actionError) && (
        <div className="error-banner" role="alert">
          <span>{actionError || tasksError}</span>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setActionError('')
              refreshAll()
            }}
          >
            Try again
          </button>
        </div>
      )}
      <section className="page-intro-row">
        <div>
          <p className="eyebrow">YOUR WORKLOAD</p>
          <h2>All tasks <span className="count-pill">{tasks.length}</span></h2>
          <p className="muted-copy">Search, filter, and update your assignments.</p>
        </div>
      </section>

      <div className="tasks-toolbar">
        <SearchBar value={filters.search} onChange={(value) => updateFilter('search', value)} />
        <button
          type="button"
          className="button button-secondary reset-button"
          onClick={() => setFilters(initialFilters)}
          disabled={JSON.stringify(filters) === JSON.stringify(initialFilters)}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <FilterPanel filters={filters} subjects={subjects} onChange={updateFilter} />
      <div className="results-heading">
        <span><ListFilter size={16} /> Showing <strong>{visibleTasks.length}</strong> of {tasks.length} tasks</span>
        <span>Sorted by due date</span>
      </div>

      {tasks.length === 0 ? (
        <TaskList
          tasks={[]}
          onDelete={setTaskToDelete}
          onStatusChange={handleStatusChange}
          emptyTitle="No tasks yet"
          emptyDescription="Add your first assignment to start organizing your deadlines."
          emptyAction
        />
      ) : (
        <TaskList tasks={visibleTasks} onDelete={setTaskToDelete} onStatusChange={handleStatusChange} />
      )}

      {taskToDelete && (
        <DeleteConfirmation
          title={taskToDelete.title}
          isDeleting={deleting}
          onCancel={() => setTaskToDelete(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
