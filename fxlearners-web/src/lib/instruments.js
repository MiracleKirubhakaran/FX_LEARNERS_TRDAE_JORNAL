import { contractSize } from './pnl.js'

export { contractSize }

const INDICES = ['US30', 'NAS100', 'SPX500', 'GER40', 'UK100', 'JP225']

export function assetClassFor(symbol) {
  return INDICES.includes(String(symbol || '').toUpperCase()) ? 'GENERIC' : 'FOREX'
}

/** Price move that equals one pip for the instrument. */
export function pipSize(symbol) {
  const s = String(symbol || '').toUpperCase()
  if (s.includes('XAU')) return 0.1
  if (s.includes('XAG')) return 0.01
  if (s.endsWith('JPY')) return 0.01
  if (INDICES.includes(s)) return 1
  return 0.0001
}

/** Decimal places to display for the instrument's price (one finer than a pip). */
export function pricePrecision(symbol) {
  const p = pipSize(symbol)
  if (p >= 1) return 1
  return Math.round(-Math.log10(p)) + 1
}

/** Distance between two prices in pips. */
export function pips(symbol, a, b) {
  return Math.abs(Number(a) - Number(b)) / pipSize(symbol)
}

/** Cash value of one pip for one lot (e.g. ~$10/pip for standard FX & gold lots). */
export function pipValuePerLot(symbol) {
  return contractSize(symbol, assetClassFor(symbol)) * pipSize(symbol)
}
