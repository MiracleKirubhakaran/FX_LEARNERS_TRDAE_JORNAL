import { useMemo, useState } from 'react'
import { useTrades } from '../context/TradesContext.jsx'
import { fmtMoney } from '../lib/format.js'
import { Plus, Search, Pencil } from '../components/icons.jsx'

const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted whitespace-nowrap'
const td = 'px-4 py-3 text-sm whitespace-nowrap'

const pct = (v) => (v == null ? '—' : `${v.toFixed(2)}%`)
const rval = (v) => (v == null ? '—' : `${v.toFixed(2)}R`)

export default function TradesPage() {
  const { trades, deleteTrade, openAddTrade, openEditTrade, includePractice, setIncludePractice } = useTrades()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const sorted = [...trades].sort((a, b) => (b.tradeDate || '').localeCompare(a.tradeDate || ''))
    if (!q) return sorted
    return sorted.filter((t) =>
      [t.symbol, t.strategy, t.accountName, t.direction, t.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    )
  }, [trades, query])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">All Trades</h2>
          <p className="text-sm text-muted">{filtered.length} of {trades.length} trades</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-muted">
            <input type="checkbox" checked={includePractice} onChange={(e) => setIncludePractice(e.target.checked)} className="h-4 w-4 accent-primary" />
            Include practice
          </label>
          <div className="relative">
            <Search width={16} height={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search symbol, strategy, account…"
              className="w-64 rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/30 placeholder:text-muted/60"
            />
          </div>
          <button onClick={openAddTrade} className="btn-primary">
            <Plus width={18} height={18} /> Add Trade
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="border-b border-border">
              <tr>
                <th className={th}>Date</th>
                <th className={th}>Account</th>
                <th className={th}>Symbol</th>
                <th className={th}>Side</th>
                <th className={th}>Entry</th>
                <th className={th}>Exit</th>
                <th className={th}>Qty</th>
                <th className={`${th} text-right`}>Risk %</th>
                <th className={`${th} text-right`}>R</th>
                <th className={`${th} text-right`}>P&L</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((t) => (
                <tr key={t.id} className="transition hover:bg-surface-2/50">
                  <td className={`${td} text-muted`}>{t.tradeDate}</td>
                  <td className={`${td} text-ink`}>{t.accountName}</td>
                  <td className={`${td} font-semibold text-ink`}>{t.symbol}</td>
                  <td className={td}>
                    <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${t.direction === 'BUY' ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'}`}>
                      {t.direction}
                    </span>
                  </td>
                  <td className={`${td} text-ink`}>{t.entryPrice}</td>
                  <td className={`${td} text-ink`}>{t.exitPrice ?? '—'}</td>
                  <td className={`${td} text-muted`}>{t.quantity}</td>
                  <td className={`${td} text-right text-muted`}>{pct(t.riskPct)}</td>
                  <td className={`${td} text-right ${t.rMultiple == null ? 'text-muted' : t.rMultiple >= 0 ? 'text-profit' : 'text-loss'}`}>{rval(t.rMultiple)}</td>
                  <td className={`${td} text-right font-semibold ${Number(t.pnl) >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(Number(t.pnl))}</td>
                  <td className={`${td} text-right`}>
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEditTrade(t)} className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-muted transition hover:border-primary/50 hover:text-primary">
                        <Pencil width={13} height={13} /> Edit
                      </button>
                      <button onClick={() => deleteTrade(t.id)} className="rounded-md border border-border px-2 py-1 text-xs font-medium text-muted transition hover:border-loss/50 hover:text-loss">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="px-5 py-14 text-center text-sm text-muted">
            {trades.length === 0 ? 'No trades yet — add your first trade.' : 'No trades match your search.'}
          </div>
        )}
      </div>
    </div>
  )
}
