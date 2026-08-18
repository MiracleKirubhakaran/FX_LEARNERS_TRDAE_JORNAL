import { useTrades } from '../../context/TradesContext.jsx'
import { fmtMoney } from '../../lib/format.js'

/**
 * Initial + current balance for the selected account (or aggregated across all
 * accounts when none is selected). Current = initial + realized P&L.
 */
export default function BalanceCards() {
  const { accounts, selectedAccountId } = useTrades()

  const relevant = selectedAccountId ? accounts.filter((a) => a.id === selectedAccountId) : accounts
  const hasSize = relevant.some((a) => a.accountSize != null)
  const initial = relevant.reduce((s, a) => s + (a.accountSize != null ? Number(a.accountSize) : 0), 0)
  const net = relevant.reduce((s, a) => s + Number(a.netPnl || 0), 0)
  const current = initial + net
  const growthPct = hasSize && initial > 0 ? (net / initial) * 100 : null

  const money = (v) => `$${Math.round(v).toLocaleString()}`

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Initial Balance</p>
        <p className="mt-2 text-2xl font-bold text-ink">{hasSize ? money(initial) : '—'}</p>
        <p className="mt-2 text-xs text-muted">
          {selectedAccountId ? 'Selected account' : `${relevant.length} account${relevant.length === 1 ? '' : 's'}`}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Current Balance</p>
        <p className={`mt-2 text-2xl font-bold ${!hasSize ? 'text-ink' : current >= initial ? 'text-profit' : 'text-loss'}`}>
          {hasSize ? money(current) : '—'}
        </p>
        <p className="mt-2 text-xs">
          {growthPct != null ? (
            <span className={growthPct >= 0 ? 'text-profit' : 'text-loss'}>
              {growthPct >= 0 ? '▲' : '▼'} {Math.abs(growthPct).toFixed(1)}% on balance
            </span>
          ) : (
            <span className="text-muted">Set an account size to track growth</span>
          )}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">Realized P&L</p>
        <p className={`mt-2 text-2xl font-bold ${net >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(net)}</p>
        <p className="mt-2 text-xs text-muted">Closed-trade profit &amp; loss</p>
      </div>
    </div>
  )
}
