import EmptyState from './EmptyState.jsx'
import TaskCard from './TaskCard.jsx'

export default function TaskList({
  tasks,
  onDelete,
  onStatusChange,
  emptyTitle,
  emptyDescription,
  emptyAction = false,
}) {
  if (tasks.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No tasks match these filters'}
        description={emptyDescription || 'Try changing your search or filters.'}
        action={emptyAction}
      />
    )
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard key={task._id} task={task} onDelete={onDelete} onStatusChange={onStatusChange} />
      ))}
    </div>
  )
}
