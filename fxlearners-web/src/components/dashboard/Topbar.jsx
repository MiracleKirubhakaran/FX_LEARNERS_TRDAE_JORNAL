import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus, Bell, ChevronDown } from '../icons.jsx'
import { useTrades } from '../../context/TradesContext.jsx'
import { useToast } from '../ui/Toast.jsx'

const TITLES = {
  '/dashboard': 'Dashboard',
  '/dashboard/trades': 'Trades',
  '/dashboard/journal': 'Journal',
  '/dashboard/calendar': 'Calendar',
  '/dashboard/accounts': 'Accounts',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/import-export': 'Import / Export',
}

export default function Topbar() {
  const { accounts, openAddTrade, selectedAccountId, setSelectedAccountId } = useTrades()
  const toast = useToast()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const title = TITLES[location.pathname] || 'Dashboard'
  const current = accounts.find((a) => a.id === selectedAccountId)
  const currentLabel = current ? current.accountName : 'All accounts'

  const choose = (id) => {
    setSelectedAccountId(id)
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-base/80 px-6 backdrop-blur-md">
      <div>
        <h1 className="text-lg font-bold tracking-tight">{title}</h1>
        <p className="hidden text-xs text-muted sm:block">
          {current ? `Viewing ${current.accountName}` : 'Viewing all accounts'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-ink transition hover:border-primary/50"
          >
            {currentLabel}
            <ChevronDown width={16} height={16} className="text-muted" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-lg border border-border bg-surface shadow-card">
              <button
                onClick={() => choose('')}
                className={`block w-full px-4 py-2 text-left text-sm transition hover:bg-surface-2 ${!selectedAccountId ? 'text-primary' : 'text-muted hover:text-ink'}`}
              >
                All accounts
              </button>
              {accounts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => choose(a.id)}
                  className={`block w-full px-4 py-2 text-left text-sm transition hover:bg-surface-2 ${selectedAccountId === a.id ? 'text-primary' : 'text-muted hover:text-ink'}`}
                >
                  {a.accountName}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => toast('No new notifications')}
          className="relative rounded-lg border border-border bg-surface p-2 text-muted transition hover:text-ink"
        >
          <Bell width={18} height={18} />
        </button>

        <button onClick={openAddTrade} className="btn-primary">
          <Plus width={18} height={18} /> Add Trade
        </button>
      </div>
    </header>
  )
}
