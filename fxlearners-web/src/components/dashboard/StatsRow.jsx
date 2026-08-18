import { useTrades } from '../../context/TradesContext.jsx'
import { fmtMoney } from '../../lib/format.js'

export default function StatsRow() {
  const { stats } = useTrades()

  // Profit factor: ∞ when there are wins but no losses; 0 when no data.
  const pf = stats.total === 0 ? '—' : (Number.isFinite(stats.profitFactor) ? stats.profitFactor.toFixed(2) : '∞')
  const pfNote = stats.total > 0 && !Number.isFinite(stats.profitFactor) && stats.grossProfit > 0 ? 'no losing trades yet' : null

  // Avg win/loss: show the R ratio when both exist; otherwise show the averages so it's never blank.
  let awl = '—'
  let awlNote = null
  if (stats.avgWin && stats.avgLoss) {
    awl = `${(stats.avgWin / stats.avgLoss).toFixed(2)}R`
    awlNote = `${fmtMoney(stats.avgWin)} / -${fmtMoney(stats.avgLoss).replace('+', '')}`
  } else if (stats.avgWin) {
    awl = fmtMoney(stats.avgWin)
    awlNote = 'avg win · no losses yet'
  } else if (stats.avgLoss) {
    awl = `-${fmtMoney(stats.avgLoss).replace('+', '')}`
    awlNote = 'avg loss · no wins yet'
  }

  const cards = [
    { label: 'Net P&L', value: fmtMoney(stats.netPnl), tone: stats.netPnl >= 0 ? 'profit' : 'loss' },
    { label: 'Win Rate', value: `${stats.winRate}%`, bar: stats.winRate },
    { label: 'Profit Factor', value: pf, note: pfNote },
    { label: 'Total Trades', value: String(stats.total) },
    { label: 'Avg Win / Loss', value: awl, note: awlNote },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{s.label}</p>
          <p
            className={`mt-2 text-2xl font-bold ${
              s.tone === 'profit' ? 'text-profit' : s.tone === 'loss' ? 'text-loss' : 'text-ink'
            }`}
          >
            {s.value}
          </p>
          {s.bar != null && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-profit" style={{ width: `${s.bar}%` }} />
            </div>
          )}
          {s.note && <p className="mt-2 text-[11px] text-muted">{s.note}</p>}
        </div>
      ))}
    </div>
  )
}
