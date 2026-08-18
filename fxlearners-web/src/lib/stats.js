/** Compute dashboard KPIs from a list of trades (mirrors the backend AnalyticsService). */
export function computeStats(trades) {
  const total = trades.length
  const wins = trades.filter((t) => Number(t.pnl) > 0)
  const losses = trades.filter((t) => Number(t.pnl) < 0)
  const grossProfit = wins.reduce((s, t) => s + Number(t.pnl), 0)
  const grossLoss = Math.abs(losses.reduce((s, t) => s + Number(t.pnl), 0))
  const netPnl = trades.reduce((s, t) => s + Number(t.pnl), 0)
  const pnls = trades.map((t) => Number(t.pnl))
  return {
    total,
    wins: wins.length,
    losses: losses.length,
    winRate: total ? Math.round((wins.length / total) * 100) : 0,
    grossProfit,
    grossLoss,
    netPnl,
    profitFactor: grossLoss ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0,
    best: total ? Math.max(...pnls) : 0,
    worst: total ? Math.min(...pnls) : 0,
    avgWin: wins.length ? grossProfit / wins.length : 0,
    avgLoss: losses.length ? grossLoss / losses.length : 0,
  }
}
