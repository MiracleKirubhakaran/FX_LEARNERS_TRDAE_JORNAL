import { useState } from 'react'
import { useTrades } from '../context/TradesContext.jsx'
import { fmtMoney } from '../lib/format.js'
import { Plus, Layers, Pencil } from '../components/icons.jsx'
import AddAccountModal from '../components/dashboard/AddAccountModal.jsx'

export default function AccountsPage() {
  const { accounts, trades } = useTrades()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const statsFor = (accountId) => {
    const rows = trades.filter((t) => t.accountId === accountId)
    const net = rows.reduce((s, t) => s + Number(t.pnl), 0)
    const wins = rows.filter((t) => Number(t.pnl) > 0).length
    return { count: rows.length, net, winRate: rows.length ? Math.round((wins / rows.length) * 100) : 0 }
  }

  const openCreate = () => {
    setEditing(null)
    setOpen(true)
  }
  const openEdit = (account) => {
    setEditing(account)
    setOpen(true)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Accounts</h2>
          <p className="text-sm text-muted">{accounts.length} trading accounts</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus width={18} height={18} /> Add Account
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {accounts.map((a) => {
          const s = statsFor(a.id)
          return (
            <div key={a.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Layers width={20} height={20} />
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{a.accountName}</p>
                    <p className="text-xs text-muted">
                      {a.accountType === 'PROP_FIRM' ? `Prop · ${a.propFirmName || 'Firm'}` : 'Personal'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => openEdit(a)}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-primary/50 hover:text-ink"
                >
                  <Pencil width={14} height={14} /> Edit
                </button>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border bg-base/50 p-3">
                  <p className="text-xs text-muted">Initial balance</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {a.accountSize != null ? `$${Number(a.accountSize).toLocaleString()}` : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-base/50 p-3">
                  <p className="text-xs text-muted">Current balance</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {a.currentBalance != null ? `$${Math.round(a.currentBalance).toLocaleString()}` : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-base/50 p-3">
                  <p className="text-xs text-muted">Net P&L</p>
                  <p className={`mt-1 text-sm font-bold ${s.net >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(s.net)}</p>
                </div>
                <div className="rounded-lg border border-border bg-base/50 p-3">
                  <p className="text-xs text-muted">Win rate</p>
                  <p className="mt-1 text-sm font-bold text-ink">{s.winRate}%</p>
                </div>
              </div>

              <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
                {s.count} trades · {a.baseCurrency}{a.broker ? ` · ${a.broker}` : ''}
              </p>
            </div>
          )
        })}
        {accounts.length === 0 && (
          <p className="text-sm text-muted">No accounts yet — add one to start journaling.</p>
        )}
      </div>

      <AddAccountModal open={open} account={editing} onClose={() => setOpen(false)} />
    </div>
  )
}
