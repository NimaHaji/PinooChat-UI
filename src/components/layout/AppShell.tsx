import { ContactRound, LogOut, MessageCircleMore, Settings, UserRound } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { Logo } from '../ui/Logo'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useAppStore } from '../../store/appStore'

const navItems = [
  { to: '/chat', label: 'گفت‌وگوها', icon: MessageCircleMore },
  { to: '/contacts', label: 'مخاطبین', icon: ContactRound },
  { to: '/profile', label: 'پروفایل', icon: UserRound },
  { to: '/settings', label: 'تنظیمات', icon: Settings },
]

export function AppShell() {
  const { user, logout } = useAppStore()
  const navigate = useNavigate()

  if (!user) return null

  const handleLogout = () => {
    logout().then(() => {
      if (!useAppStore.getState().isAuthenticated) navigate('/auth/login')
    })
  }

  return (
    <div className="app-shell">
      <aside className="nav-rail">
        <Logo compact />
        <nav aria-label="منوی اصلی">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `rail-link ${isActive ? 'active' : ''}`}>
              <Icon size={21} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="rail-footer">
          <ThemeToggle />
          <button className="icon-button danger-hover" type="button" onClick={handleLogout} aria-label="خروج">
            <LogOut size={19} />
          </button>
          <NavLink to="/profile" aria-label="پروفایل من">
            <Avatar name={user.fullName} status={user.status} size="sm" />
          </NavLink>
        </div>
      </aside>
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="mobile-nav" aria-label="منوی موبایل">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon size={21} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
