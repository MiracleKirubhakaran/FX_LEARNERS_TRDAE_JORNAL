import { Link } from 'react-router-dom'
import { Logo } from './icons.jsx'

const links = [
  { label: 'Features', href: '#features' },
  { label: 'Analytics', href: '#analytics' },
  { label: 'How it works', href: '#how' },
]

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-base/80 backdrop-blur-md">
      <nav className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <Logo className="rounded-lg" />
          <span className="text-lg font-bold tracking-tight">
            FX <span className="text-primary">Learners</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-muted transition hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden text-sm font-semibold text-ink transition hover:text-primary sm:inline"
          >
            Log in
          </Link>
          <Link to="/register" className="btn-primary">
            Get started
          </Link>
        </div>
      </nav>
    </header>
  )
}
