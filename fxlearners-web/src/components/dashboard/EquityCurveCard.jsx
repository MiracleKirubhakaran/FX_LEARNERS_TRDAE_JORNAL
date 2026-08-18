import { useMemo } from 'react'
import { useTrades } from '../../context/TradesContext.jsx'
import { fmtMoney } from '../../lib/format.js'

export default function EquityCurveCard() {
  const { trades, stats, accounts, selectedAccountId } = useTrades()

  // Starting balance for the selected account (or aggregate). 0 => plain P&L mode.
  const { startBalance, hasBalance } = useMemo(() => {
    const relevant = selectedAccountId ? accounts.filter((a) => a.id === selectedAccountId) : accounts
    const has = relevant.some((a) => a.accountSize != null)
    const start = relevant.reduce((s, a) => s + (a.accountSize != null ? Number(a.accountSize) : 0), 0)
    return { startBalance: start, hasBalance: has }
  }, [accounts, selectedAccountId])

  // Cumulative series (balance if we know the starting balance, else cumulative P&L).
  const values = useMemo(() => {
    const sorted = [...trades].sort((a, b) => (a.tradeDate || '').localeCompare(b.tradeDate || ''))
    let acc = hasBalance ? startBalance : 0
    const series = [acc]
    sorted.forEach((t) => {
      acc += Number(t.pnl)
      series.push(acc)
    })
    return series
  }, [trades, hasBalance, startBalance])

  const W = 640
  const H = 260
  const pad = 12

  const points = useMemo(() => {
    if (values.length < 2) return []
    const max = Math.max(...values)
    const min = Math.min(...values)
    const span = max - min || 1
    const step = (W - pad * 2) / (values.length - 1)
    return values.map((v, i) => [pad + i * step, H - pad - ((v - min) / span) * (H - pad * 2)])
  }, [values])

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ')
  const area = points.length ? `${line} L ${points[points.length - 1][0]} ${H} L ${points[0][0]} ${H} Z` : ''
  const up = stats.netPnl >= 0
  const stroke = up ? '#16C784' : '#EA3943'

  const growthPct = hasBalance && startBalance > 0 ? (stats.netPnl / startBalance) * 100 : null
  const endValue = values[values.length - 1]

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-ink">{hasBalance ? 'Balance Over Time' : 'Equity Curve'}</h3>
          <p className="text-xs text-muted">
            {hasBalance ? `From ${fmtMoney(startBalance).replace('+', '')} · now ${fmtMoney(endValue).replace('+', '')}` : 'Cumulative P&L over time'}
          </p>
        </div>
        <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${up ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'}`}>
          {growthPct != null ? `${growthPct >= 0 ? '+' : ''}${growthPct.toFixed(1)}%` : fmtMoney(stats.netPnl)}
        </span>
      </div>

      {points.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} className="h-64 w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="eqfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.30" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#232A33" strokeWidth="1" strokeDasharray="4 6" />
          ))}
          <path d={area} fill="url(#eqfill)" />
          <path d={line} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-muted">
          Add trades to see your {hasBalance ? 'balance curve' : 'equity curve'}.
        </div>
      )}
    </div>
  )
}
