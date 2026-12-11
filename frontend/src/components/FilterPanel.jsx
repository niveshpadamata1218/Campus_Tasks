import { SlidersHorizontal } from 'lucide-react'

export default function FilterPanel({ filters, subjects, onChange }) {
  return (
    <div className="filter-panel">
      <div className="filter-title"><SlidersHorizontal size={17} /> Filters</div>
      <label className="filter-field">
        <span>Status</span>
        <select value={filters.status} onChange={(event) => onChange('status', event.target.value)}>
          <option value="">All statuses</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </label>
      <label className="filter-field">
        <span>Priority</span>
        <select value={filters.priority} onChange={(event) => onChange('priority', event.target.value)}>
          <option value="">All priorities</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </label>
      <label className="filter-field">
        <span>Subject</span>
        <select value={filters.subject} onChange={(event) => onChange('subject', event.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((subject) => <option key={subject}>{subject}</option>)}
        </select>
      </label>
      <label className="filter-field">
        <span>Due date</span>
        <select value={filters.sort} onChange={(event) => onChange('sort', event.target.value)}>
          <option value="asc">Soonest first</option>
          <option value="desc">Latest first</option>
        </select>
      </label>
      <label className="overdue-toggle">
        <input
          type="checkbox"
          checked={filters.overdueOnly}
          onChange={(event) => onChange('overdueOnly', event.target.checked)}
        />
        <span>Overdue only</span>
      </label>
    </div>
  )
}
