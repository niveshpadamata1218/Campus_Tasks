import { Menu, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Navbar({ title, onMenuClick }) {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button className="icon-button mobile-menu-button" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={21} />
        </button>
        <div>
          <p className="eyebrow">STUDENT WORKSPACE</p>
          <h1>{title}</h1>
        </div>
      </div>
      <Link
        to="/tasks/new"
        className="button button-primary topbar-action"
        aria-label="Create a new task"
      >
        <Plus size={18} />
        <span>New task</span>
      </Link>
    </header>
  )
}
