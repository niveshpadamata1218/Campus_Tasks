import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <span className="not-found-code">404</span>
      <h2>We couldn&apos;t find that page</h2>
      <p className="muted-copy">It may have moved, or the link may be incorrect.</p>
      <Link to="/" className="button button-primary">Return to dashboard</Link>
    </div>
  )
}
