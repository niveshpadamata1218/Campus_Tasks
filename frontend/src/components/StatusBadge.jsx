const statusClassNames = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Completed: 'badge-completed',
}

export default function StatusBadge({ status }) {
  return <span className={`badge ${statusClassNames[status] || 'badge-pending'}`}>{status}</span>
}
