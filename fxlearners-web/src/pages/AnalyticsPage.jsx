import { useMemo } from 'react'
import { useTrades } from '../context/TradesContext.jsx'
import { fmtMoney } from '../lib/format.js'
import {
  equityCurve, drawdownSeries, maxDrawdown, streaks,
  expectancy, avgR, byEmotion, byDayOfWeek, monthlyReturns,
} from '../lib/analytics.js'
import StatsRow from '../components/dashboard/StatsRow.jsx'
import EquityCurveCard from '../components/dashboard/EquityCurveCard.jsx'
import WinLossCard from '../components/dashboard/WinLossCard.jsx'

function groupBySymbol(trades, key) {
  const map = {}
  trades.forEach((t) => {
    const k = t[key] || '—'
    if (!map[k]) map[k] = { key: k, count: 0, net: 0, wins: 0 }
    map[k].count += 1
    map[k].net += Number(t.pnl)
    if (Number(t.pnl) > 0) map[k].wins += 1
  })
  return Object.values(map)
    .map((g) => ({ ...g, winRate: Math.round((g.wins / g.count) * 100) }))
    .sort((a, b) => b.net - a.net)
}

function MetricCard({ label, value, tone = 'ink' }) {
  const color = tone === 'profit' ? 'text-profit' : tone === 'loss' ? 'text-loss' : 'text-ink'
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-2 text-xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

function BreakdownCard({ title, rows }) {
  const maxAbs = Math.max(1, ...rows.map((r) => Math.abs(r.net)))
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h3 className="mb-4 font-semibold text-ink">{title}</h3>
      <div className="space-y-3">
        {rows.length === 0 && <p className="text-sm text-muted">No data yet.</p>}
        {rows.map((r) => (
          <div key={r.key}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-medium text-ink">{r.key}</span>
              <span className={`font-semibold ${r.net >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(r.net)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div className={`h-full rounded-full ${r.net >= 0 ? 'bg-profit' : 'bg-loss'}`} style={{ width: `${(Math.abs(r.net) / maxAbs) * 100}%` }} />
              </div>
              <span className="w-24 text-right text-xs text-muted">{r.count} · {r.winRate}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DrawdownCurve({ trades }) {
  const dd = useMemo(() => drawdownSeries(equityCurve(trades)), [trades])
  const W = 640
  const H = 180
  const pad = 8
  const min = Math.min(-1, ...dd)
  const step = dd.length > 1 ? (W - pad * 2) / (dd.length - 1) : 0
  const pts = dd.map((v, i) => [pad + i * step, pad + (v / min) * (H - pad * 2)])
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ')
  const area = pts.length ? `${line} L ${pts[pts.length - 1][0]} ${pad} L ${pts[0][0]} ${pad} Z` : ''

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-ink">Drawdown Curve</h3>
          <p className="text-xs text-muted">Peak-to-trough equity decline</p>
        </div>
        <span className="rounded-md bg-loss/10 px-2.5 py-1 text-xs font-semibold text-loss">
          Max {fmtMoney(-maxDrawdown(equityCurve(trades)))}
        </span>
      </div>
      {pts.length > 1 ? (
        <svg viewBox={`0 0 ${W} ${H}`} className="h-44 w-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="ddfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EA3943" stopOpacity="0" />
              <stop offset="100%" stopColor="#EA3943" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#ddfill)" />
          <path d={line} fill="none" stroke="#EA3943" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : (
        <div className="flex h-44 items-center justify-center text-sm text-muted">Add trades to see drawdown.</div>
      )}
    </div>
  )
}

export default function AnalyticsPage() {
  const { trades, stats, accounts, selectedAccountId } = useTrades()

  const totalSize = useMemo(() => {
    const relevant = selectedAccountId ? accounts.filter((a) => a.id === selectedAccountId) : accounts
    return relevant.reduce((s, a) => s + (a.accountSize != null ? Number(a.accountSize) : 0), 0)
  }, [accounts, selectedAccountId])

  const bySymbol = useMemo(() => groupBySymbol(trades, 'symbol'), [trades])
  const byStrategy = useMemo(() => groupBySymbol(trades, 'strategy'), [trades])
  const emotions = useMemo(() => byEmotion(trades), [trades])
  const weekdays = useMemo(() => byDayOfWeek(trades), [trades])
  const months = useMemo(() => monthlyReturns(trades, totalSize), [trades, totalSize])

  const { maxWin, maxLoss } = streaks(trades)
  const exp = expectancy(trades)
  const r = avgR(trades)
  const mdd = maxDrawdown(equityCurve(trades))
  const overallReturn = totalSize ? (stats.netPnl / totalSize) * 100 : null

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Analytics</h2>
        <p className="text-sm text-muted">Performance breakdown across your trades</p>
      </div>

      <StatsRow />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <MetricCard label="Expectancy" value={fmtMoney(exp)} tone={exp >= 0 ? 'profit' : 'loss'} />
        <MetricCard label="Avg R" value={r == null ? '—' : `${r.toFixed(2)}R`} tone={r == null ? 'ink' : r >= 0 ? 'profit' : 'loss'} />
        <MetricCard label="Max Drawdown" value={fmtMoney(-mdd)} tone="loss" />
        <MetricCard label="Return %" value={overallReturn == null ? '—' : `${overallReturn.toFixed(1)}%`} tone={overallReturn == null ? 'ink' : overallReturn >= 0 ? 'profit' : 'loss'} />
        <MetricCard label="Win Streak" value={maxWin} tone="profit" />
        <MetricCard label="Loss Streak" value={maxLoss} tone="loss" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2"><EquityCurveCard /></div>
        <WinLossCard />
      </div>

      <DrawdownCurve trades={trades} />

      {/* Monthly return % */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <h3 className="mb-4 font-semibold text-ink">Monthly Performance</h3>
        <div className="space-y-3">
          {months.length === 0 && <p className="text-sm text-muted">No data yet.</p>}
          {months.map((m) => {
            const maxAbs = Math.max(1, ...months.map((x) => Math.abs(x.net)))
            return (
              <div key={m.month}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{m.month}</span>
                  <span className={`font-semibold ${m.net >= 0 ? 'text-profit' : 'text-loss'}`}>
                    {fmtMoney(m.net)} {m.pct != null && <span className="text-muted">({m.pct.toFixed(1)}%)</span>}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${m.net >= 0 ? 'bg-profit' : 'bg-loss'}`} style={{ width: `${(Math.abs(m.net) / maxAbs) * 100}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BreakdownCard title="Performance by Symbol" rows={bySymbol} />
        <BreakdownCard title="Performance by Strategy" rows={byStrategy} />
        <BreakdownCard title="Performance by Emotion" rows={emotions} />
        <BreakdownCard title="Performance by Day of Week" rows={weekdays} />
      </div>
    </div>
  )
}
