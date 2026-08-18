import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Logo, Grid, Journal, Calendar, Layers, Chart, FileExport, Book, Replay } from '../icons.jsx'
import { useAuth } from '../../auth/AuthContext.jsx'

const nav = [
  { label: 'Dashboard', to: '/dashboard', end: true, icon: Grid },
  { label: 'Trades', to: '/dashboard/trades', icon: Journal },
  { label: 'Journal', to: '/dashboard/journal', icon: Book },
  { label: 'Replay', to: '/dashboard/replay', icon: Replay },
  { label: 'Calendar', to: '/dashboard/calendar', icon: Calendar },
  { label: 'Accounts', to: '/dashboard/accounts', icon: Layers },
  { label: 'Analytics', to: '/dashboard/analytics', icon: Chart },
  { label: 'Import / Export', to: '/dashboard/import-export', icon: FileExport },
]

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
    isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-2 hover:text-ink'
  }`

function initials(name) {
  if (!name) return 'U'
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-surface/60 lg:flex">
      <Link to="/" className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <Logo className="rounded-lg" />
        <span className="text-lg font-bold tracking-tight">
          FX <span className="text-primary">Learners</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {nav.map(({ label, to, end, icon: Icon }) => (
          <NavLink key={to} to={to} end={end} className={linkClass}>
            <Icon width={19} height={19} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 rounded-lg bg-surface-2 px-3 py-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
            {initials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{user?.name || 'User'}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-loss"
        >
          Log out
        </button>
      </div>
    </aside>
  )
}
