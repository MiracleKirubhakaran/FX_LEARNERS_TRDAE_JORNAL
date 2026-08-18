// Auto-calculate P&L from trade inputs (Phase 1 rule: auto with optional manual override).
//
// P&L = (exit - entry) * quantity * direction * contractSize
//   - direction: BUY = +1, SELL = -1
//   - contractSize converts a lot into per-price-unit value so numbers are realistic:
//       standard FX pairs -> 100,000 units / lot
//       JPY-quoted pairs  -> ~1,000  (price moves are ~100x larger than majors)
//       gold (XAU)        -> 100 oz / lot
//       silver (XAG)      -> 5,000 oz / lot
//       GENERIC (indices, stocks, CFDs) -> 1
export function contractSize(symbol, assetClass) {
  if (assetClass !== 'FOREX') return 1
  const s = String(symbol || '').toUpperCase()
  if (s.includes('XAU')) return 100
  if (s.includes('XAG')) return 5000
  if (s.endsWith('JPY')) return 1000
  return 100000
}

export function calcPnl({ entryPrice, exitPrice, quantity, direction, assetClass, symbol }) {
  const entry = Number(entryPrice)
  const exit = Number(exitPrice)
  const qty = Number(quantity)
  if (!Number.isFinite(entry) || !Number.isFinite(exit) || !Number.isFinite(qty)) return 0

  const sign = direction === 'SELL' ? -1 : 1
  const raw = (exit - entry) * qty * sign * contractSize(symbol, assetClass)
  return Math.round(raw * 100) / 100
}
