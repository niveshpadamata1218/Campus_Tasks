import { AlertTriangle } from 'lucide-react'

export default function DeleteConfirmation({ title, isDeleting, onCancel, onConfirm }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isDeleting) onCancel()
    }}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-title">
        <span className="confirm-icon"><AlertTriangle size={22} /></span>
        <h2 id="delete-title">Delete this task?</h2>
        <p><strong>{title}</strong> will be permanently removed. This action cannot be undone.</p>
        <div className="dialog-actions">
          <button type="button" className="button button-secondary" onClick={onCancel} disabled={isDeleting}>
            Keep task
          </button>
          <button type="button" className="button button-danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </section>
    </div>
  )
}
