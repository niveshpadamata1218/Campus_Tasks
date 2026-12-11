import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Sidebar from './Sidebar.jsx'

function getPageTitle(pathname) {
  if (pathname === '/') return 'Dashboard'
  if (pathname === '/tasks') return 'All tasks'
  if (pathname === '/tasks/new') return 'Add a task'
  if (pathname.endsWith('/edit')) return 'Edit task'
  if (pathname.startsWith('/tasks/')) return 'Task details'
  return 'CampusTask'
}

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="app-shell">
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main-column">
        <Navbar title={getPageTitle(location.pathname)} onMenuClick={() => setMenuOpen(true)} />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
