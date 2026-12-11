export default function LoadingSpinner({ label = 'Loading tasks...' }) {
  return (
    <div className="loading-state" role="status">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}
