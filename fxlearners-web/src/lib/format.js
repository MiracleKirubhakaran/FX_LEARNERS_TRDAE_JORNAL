// Small formatting helpers shared across dashboard widgets.

/** Format a signed USD amount: 1234 -> "+$1,234", -560 -> "-$560". */
export function fmtMoney(value, { sign = true } = {}) {
  const rounded = Math.round(value)
  const abs = Math.abs(rounded).toLocaleString('en-US')
  const prefix = rounded < 0 ? '-' : sign ? '+' : ''
  return `${prefix}$${abs}`
}

/** Deterministic pseudo-random in [-1, 1] from an integer seed (no Math.random). */
export function seeded(seed) {
  const x = Math.sin(seed) * 10000
  return (x - Math.floor(x)) * 2 - 1
}
