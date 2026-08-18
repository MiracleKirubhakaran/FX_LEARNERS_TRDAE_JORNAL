import { useMemo, useState } from 'react'
import { ChevronLeft } from '../icons.jsx'
import { fmtMoney } from '../../lib/format.js'
import { useTrades } from '../../context/TradesContext.jsx'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** Aggregate trades into { 'YYYY-MM-DD': { pnl, trades } }. */
function aggregate(trades) {
  const map = {}
  trades.forEach((t) => {
    const key = t.tradeDate
    if (!map[key]) map[key] = { pnl: 0, trades: 0 }
    map[key].pnl += Number(t.pnl)
    map[key].trades += 1
  })
  return map
}

function buildWeeks(year, month, byDate) {
  const startWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []
  for (let i = 0; i < startWeekday; i += 1) cells.push(null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const data = byDate[key]
    cells.push({ day, pnl: data ? data.pnl : null, trades: data ? data.trades : 0 })
  }
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

function DayCell({ cell }) {
  if (!cell) return <div className="rounded-lg bg-transparent" />
  const { day, pnl, trades } = cell
  const isProfit = pnl != null && pnl >= 0
  const isLoss = pnl != null && pnl < 0
  const style = isProfit
    ? 'border-profit/30 bg-profit/10 hover:bg-profit/15'
    : isLoss
    ? 'border-loss/30 bg-loss/10 hover:bg-loss/15'
    : 'border-border bg-base/40'
  return (
    <div className={`relative flex min-h-[74px] flex-col justify-between rounded-lg border p-2 transition ${style}`}>
      <span className="text-right text-xs font-medium text-muted">{day}</span>
      {pnl != null && (
        <div>
          <p className={`text-sm font-bold ${isProfit ? 'text-profit' : 'text-loss'}`}>{fmtMoney(pnl)}</p>
          <p className="text-[11px] text-muted">{trades} {trades === 1 ? 'trade' : 'trades'}</p>
        </div>
      )}
    </div>
  )
}

export default function TradingCalendar() {
  const { trades } = useTrades()
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())

  const byDate = useMemo(() => aggregate(trades), [trades])
  const weeks = useMemo(() => buildWeeks(year, month, byDate), [year, month, byDate])

  const flat = weeks.flat()
  const monthTotal = flat.reduce((s, c) => s + (c && c.pnl ? c.pnl : 0), 0)
  const greenDays = flat.filter((c) => c && c.pnl > 0).length
  const redDays = flat.filter((c) => c && c.pnl < 0).length

  const shift = (delta) => {
    let m = month + delta
    let y = year
    if (m < 0) { m = 11; y -= 1 } else if (m > 11) { m = 0; y += 1 }
    setMonth(m)
    setYear(y)
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold text-ink">Trading Calendar</h3>
          <span
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
              monthTotal >= 0 ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'
            }`}
          >
            {fmtMoney(monthTotal)} this month
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 flex items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-profit" /> {greenDays} green</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-loss" /> {redDays} red</span>
          </span>
          <button onClick={() => shift(-1)} className="rounded-lg border border-border bg-base p-1.5 text-muted transition hover:text-ink" aria-label="Previous month">
            <ChevronLeft width={18} height={18} />
          </button>
          <span className="min-w-[130px] text-center text-sm font-semibold text-ink">{MONTH_NAMES[month]} {year}</span>
          <button onClick={() => shift(1)} className="rounded-lg border border-border bg-base p-1.5 text-muted transition hover:text-ink" aria-label="Next month">
            <ChevronLeft width={18} height={18} className="rotate-180" />
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-2">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-xs font-semibold uppercase text-muted">{d}</div>
        ))}
      </div>

      <div className="space-y-2">
        {weeks.map((week, wi) => {
          const weekTotal = week.reduce((s, c) => s + (c && c.pnl ? c.pnl : 0), 0)
          const hasData = week.some((c) => c && c.pnl != null)
          return (
            <div key={wi} className="grid grid-cols-1 gap-2 xl:grid-cols-[1fr_auto]">
              <div className="grid grid-cols-7 gap-2">
                {week.map((cell, ci) => <DayCell key={ci} cell={cell} />)}
              </div>
              <div
                className={`hidden min-w-[110px] flex-col justify-center rounded-lg border px-3 py-2 text-center xl:flex ${
                  !hasData ? 'border-border bg-base/30' : weekTotal >= 0 ? 'border-profit/25 bg-profit/5' : 'border-loss/25 bg-loss/5'
                }`}
              >
                <p className="text-[10px] uppercase tracking-wide text-muted">Week {wi + 1}</p>
                <p className={`text-sm font-bold ${!hasData ? 'text-muted' : weekTotal >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {hasData ? fmtMoney(weekTotal) : '—'}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
