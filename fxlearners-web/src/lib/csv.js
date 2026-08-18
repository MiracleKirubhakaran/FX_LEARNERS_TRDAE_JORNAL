// Client-side CSV / XML helpers so Import & Export work without a backend.
export const TRADE_COLUMNS = [
  'tradeDate', 'accountName', 'symbol', 'assetClass', 'direction',
  'entryPrice', 'exitPrice', 'quantity', 'stopLoss', 'takeProfit',
  'pnl', 'strategy', 'notes',
]

function csvEscape(value) {
  const s = value == null ? '' : String(value)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function tradesToCsv(trades) {
  const header = TRADE_COLUMNS.join(',')
  const rows = trades.map((t) => TRADE_COLUMNS.map((c) => csvEscape(t[c])).join(','))
  return [header, ...rows].join('\n')
}

function xmlEscape(value) {
  const s = value == null ? '' : String(value)
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function tradesToXml(trades) {
  const items = trades
    .map((t) => {
      const fields = TRADE_COLUMNS.map((c) => `    <${c}>${xmlEscape(t[c])}</${c}>`).join('\n')
      return `  <trade>\n${fields}\n  </trade>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<trades>\n${items}\n</trades>\n`
}

function splitCsvLine(line) {
  const out = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"'
          i += 1
        } else {
          quoted = false
        }
      } else {
        cur += ch
      }
    } else if (ch === ',') {
      out.push(cur)
      cur = ''
    } else if (ch === '"') {
      quoted = true
    } else {
      cur += ch
    }
  }
  out.push(cur)
  return out
}

export function parseCsv(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim().length > 0)
  if (lines.length < 2) return []
  const header = splitCsvLine(lines[0]).map((h) => h.trim())
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line)
    const obj = {}
    header.forEach((h, idx) => {
      obj[h] = cells[idx] !== undefined ? cells[idx].trim() : ''
    })
    return obj
  })
}

export function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
