import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { NotificationsPanel } from './NotificationsPanel'

export function Layout() {
  const { user, logout } = useAuth()

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-left">
          <Link to="/projects" className="brand">
            Projemento
          </Link>
          <nav className="header-nav">
            <NavLink to="/projects" className={({ isActive }) => (isActive ? 'active' : '')}>
              Проекты
            </NavLink>
          </nav>
        </div>
        <div className="header-right">
          <NotificationsPanel />
          <span className="user-badge">{user?.username}</span>
          <button type="button" className="btn btn-ghost" onClick={() => void logout()}>
            Выйти
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
