import { ArrowDownRight, ArrowUpRight, Check, Clock3, ListTodo, Timer } from 'lucide-react'

const cards = [
  { key: 'total', label: 'Total tasks', icon: ListTodo, tone: 'stat-blue', note: 'Across all subjects' },
  { key: 'pending', label: 'Pending', icon: Clock3, tone: 'stat-amber', note: 'Ready to get started' },
  { key: 'inProgress', label: 'In progress', icon: Timer, tone: 'stat-violet', note: 'Currently underway' },
  { key: 'completed', label: 'Completed', icon: Check, tone: 'stat-green', note: 'Nice work!' },
]

export default function DashboardStats({ stats }) {
  return (
    <div className="stats-grid">
      {cards.map(({ key, label, icon: Icon, tone, note }) => (
        <article className="stat-card" key={key}>
          <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
          <p className="stat-label">{label}</p>
          <div className="stat-value">{stats[key] ?? 0}</div>
          <p className="stat-note">{note}</p>
        </article>
      ))}
      <article className="stat-card stat-card-alert">
        <div className="stat-icon stat-red"><ArrowDownRight size={19} /></div>
        <p className="stat-label">Overdue</p>
        <div className="stat-value">{stats.overdue ?? 0}</div>
        <p className="stat-note">Needs your attention</p>
      </article>
      <article className="stat-card">
        <div className="stat-icon stat-teal"><ArrowUpRight size={19} /></div>
        <p className="stat-label">Upcoming this week</p>
        <div className="stat-value">{stats.upcoming ?? 0}</div>
        <p className="stat-note">Due in the next 7 days</p>
      </article>
    </div>
  )
}
