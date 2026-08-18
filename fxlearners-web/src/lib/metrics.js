import { contractSize } from './pnl.js'

/** Potential loss at the stop (absolute $). Null if no stop loss captured. */
export function riskAmount(trade) {
  const entry = Number(trade.entryPrice)
  const sl = Number(trade.stopLoss)
  const qty = Number(trade.quantity)
  if (trade.stopLoss == null || trade.stopLoss === '' || !Number.isFinite(entry) || !Number.isFinite(sl) || !Number.isFinite(qty)) {
    return null
  }
  return Math.abs(entry - sl) * qty * contractSize(trade.symbol, trade.assetClass)
}

/** Realized reward-to-risk (R multiple). Null if risk is unknown. */
export function rMultiple(trade) {
  const risk = riskAmount(trade)
  if (!risk || risk <= 0) return null
  return Number(trade.pnl) / risk
}

/** Percentage of the account's initial balance risked at the stop. */
export function riskPct(trade, account) {
  const risk = riskAmount(trade)
  const size = account && Number(account.accountSize)
  if (risk == null || !size) return null
  return (risk / size) * 100
}

/** Realized P&L as a percentage of the account's initial balance. */
export function returnPct(trade, account) {
  const size = account && Number(account.accountSize)
  if (!size) return null
  return (Number(trade.pnl) / size) * 100
}
