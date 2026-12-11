import { ArrowRight, CalendarDays, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardStats from '../components/DashboardStats.jsx'
import EmptyState from '../components/EmptyState.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import useTasks from '../hooks/useTasks.js'
import { formatDate, isOverdue } from '../utils/taskUtils.js'

export default function DashboardPage() {
  const { stats, statsLoading, statsError, refreshStats } = useTasks()

  if (statsLoading && !stats) return <LoadingSpinner label="Loading your dashboard..." />
  if (!stats && statsError) {
    return (
      <div className="error-banner" role="alert">
        <span>{statsError}</span>
        <button type="button" className="text-button" onClick={refreshStats}>Try again</button>
      </div>
    )
  }

  const upcomingTasks = stats?.upcomingTasks || []

  return (
    <div className="page-stack">
      {statsError && (
        <div className="error-banner" role="alert">
          <span>{statsError}</span>
          <button type="button" className="text-button" onClick={refreshStats}>Try again</button>
        </div>
      )}
      <section className="welcome-panel">
        <div>
          <p className="eyebrow">YOUR ACADEMIC OVERVIEW</p>
          <h2>Make room for what matters.</h2>
          <p>Keep assignments, projects, and deadlines organized in one place.</p>
        </div>
        <div className="welcome-decoration" aria-hidden="true">
          <div className="welcome-decoration-circle"><CalendarDays size={34} /></div>
        </div>
      </section>

      <section aria-labelledby="stats-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">AT A GLANCE</p>
            <h2 id="stats-heading">Your progress</h2>
          </div>
          <span className="updated-note"><Clock3 size={15} /> Live from your task list</span>
        </div>
        <DashboardStats stats={stats || {}} />
      </section>

      <section className="upcoming-section" aria-labelledby="upcoming-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PLAN AHEAD</p>
            <h2 id="upcoming-heading">Upcoming deadlines</h2>
          </div>
          <Link className="subtle-link" to="/tasks">View all tasks <ArrowRight size={16} /></Link>
        </div>
        {upcomingTasks.length === 0 ? (
          <EmptyState
            title={stats?.total ? 'No deadlines in the next 7 days' : 'Your task list is clear'}
            description={stats?.total ? 'You are all caught up for this week.' : 'Add a task when you have an assignment to track.'}
            action={!stats?.total}
          />
        ) : (
          <div className="upcoming-list">
            {upcomingTasks.map((task) => (
              <Link to={`/tasks/${task._id}`} className="upcoming-item" key={task._id}>
                <span className={`upcoming-date ${isOverdue(task) ? 'upcoming-date-overdue' : ''}`}>
                  <CalendarDays size={18} />
                </span>
                <span className="upcoming-copy">
                  <strong>{task.title}</strong>
                  <small>{task.subject} · {formatDate(task.dueDate)}</small>
                </span>
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
