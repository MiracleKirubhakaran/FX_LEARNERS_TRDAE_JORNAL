import { rMultiple } from './metrics.js'

/** Chronologically-ordered cumulative P&L, starting at 0. */
export function equityCurve(trades) {
  const sorted = [...trades].sort((a, b) => (a.tradeDate || '').localeCompare(b.tradeDate || ''))
  let acc = 0
  const series = [0]
  sorted.forEach((t) => {
    acc += Number(t.pnl)
    series.push(acc)
  })
  return series
}

/** Peak-to-trough series (values <= 0) from an equity curve. */
export function drawdownSeries(equity) {
  let peak = -Infinity
  return equity.map((v) => {
    if (v > peak) peak = v
    return v - peak
  })
}

export function maxDrawdown(equity) {
  return Math.abs(Math.min(0, ...drawdownSeries(equity)))
}

/** Longest consecutive winning / losing streaks (by date order). */
export function streaks(trades) {
  const sorted = [...trades].sort((a, b) => (a.tradeDate || '').localeCompare(b.tradeDate || ''))
  let maxWin = 0, maxLoss = 0, curWin = 0, curLoss = 0
  for (const t of sorted) {
    const p = Number(t.pnl)
    if (p > 0) { curWin += 1; curLoss = 0; maxWin = Math.max(maxWin, curWin) }
    else if (p < 0) { curLoss += 1; curWin = 0; maxLoss = Math.max(maxLoss, curLoss) }
    else { curWin = 0; curLoss = 0 }
  }
  return { maxWin, maxLoss }
}

/** Average net P&L per trade. */
export function expectancy(trades) {
  if (!trades.length) return 0
  return trades.reduce((s, t) => s + Number(t.pnl), 0) / trades.length
}

/** Average R multiple across trades that have a stop loss. */
export function avgR(trades) {
  const rs = trades.map(rMultiple).filter((r) => r != null)
  if (!rs.length) return null
  return rs.reduce((a, b) => a + b, 0) / rs.length
}

function groupBy(trades, keyFn) {
  const map = {}
  trades.forEach((t) => {
    const k = keyFn(t)
    if (k == null || k === '') return
    if (!map[k]) map[k] = { key: k, count: 0, net: 0, wins: 0 }
    map[k].count += 1
    map[k].net += Number(t.pnl)
    if (Number(t.pnl) > 0) map[k].wins += 1
  })
  return Object.values(map).map((g) => ({ ...g, winRate: Math.round((g.wins / g.count) * 100) }))
}

export function byEmotion(trades) {
  return groupBy(trades, (t) => t.emotion).sort((a, b) => b.net - a.net)
}

const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WD_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function byDayOfWeek(trades) {
  const grouped = groupBy(trades, (t) => {
    if (!t.tradeDate) return null
    const d = new Date(t.tradeDate + 'T00:00:00')
    return WD[d.getDay()]
  })
  return grouped.sort((a, b) => WD_ORDER.indexOf(a.key) - WD_ORDER.indexOf(b.key))
}

/** Monthly net P&L and return % against a total account size. */
export function monthlyReturns(trades, totalSize) {
  const map = {}
  trades.forEach((t) => {
    if (!t.tradeDate) return
    const key = t.tradeDate.slice(0, 7)
    map[key] = (map[key] || 0) + Number(t.pnl)
  })
  return Object.entries(map)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, net]) => ({ month, net, pct: totalSize ? (net / totalSize) * 100 : null }))
}
