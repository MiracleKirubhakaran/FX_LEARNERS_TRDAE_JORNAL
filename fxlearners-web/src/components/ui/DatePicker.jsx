import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, ChevronLeft } from '../icons.jsx'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WD = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

const pad = (n) => String(n).padStart(2, '0')

function parse(value) {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return null
  return { y, m: m - 1, d }
}

function display(value) {
  const p = parse(value)
  if (!p) return ''
  return `${pad(p.d)} ${MONTHS[p.m].slice(0, 3)} ${p.y}`
}

/** Dark-themed calendar dropdown. Controlled via `value` ("YYYY-MM-DD") + `onChange`. */
export default function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const start = parse(value) || (() => {
    const d = new Date()
    return { y: d.getFullYear(), m: d.getMonth(), d: d.getDate() }
  })()
  const [vy, setVy] = useState(start.y)
  const [vm, setVm] = useState(start.m)

  useEffect(() => {
    if (open) {
      const p = parse(value)
      if (p) { setVy(p.y); setVm(p.m) }
    }
  }, [open, value])

  useEffect(() => {
    if (!open) return undefined
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const cells = useMemo(() => {
    const first = new Date(vy, vm, 1).getDay()
    const dim = new Date(vy, vm + 1, 0).getDate()
    const out = []
    for (let i = 0; i < first; i += 1) out.push(null)
    for (let d = 1; d <= dim; d += 1) out.push(d)
    return out
  }, [vy, vm])

  const sel = parse(value)
  const shift = (delta) => {
    let m = vm + delta
    let y = vy
    if (m < 0) { m = 11; y -= 1 } else if (m > 11) { m = 0; y += 1 }
    setVm(m); setVy(y)
  }
  const pick = (d) => {
    onChange(`${vy}-${pad(vm + 1)}-${pad(d)}`)
    setOpen(false)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/30"
      >
        <span className={value ? '' : 'text-muted/60'}>{value ? display(value) : 'Select date'}</span>
        <Calendar width={16} height={16} className="text-muted" />
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-72 rounded-xl border border-border bg-surface p-3 shadow-card">
          <div className="mb-2 flex items-center justify-between">
            <button type="button" onClick={() => shift(-1)} className="rounded p-1 text-muted transition hover:text-ink" aria-label="Previous month">
              <ChevronLeft width={18} height={18} />
            </button>
            <span className="text-sm font-semibold text-ink">{MONTHS[vm]} {vy}</span>
            <button type="button" onClick={() => shift(1)} className="rounded p-1 text-muted transition hover:text-ink" aria-label="Next month">
              <ChevronLeft width={18} height={18} className="rotate-180" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted">
            {WD.map((w) => <div key={w}>{w}</div>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((d, i) =>
              d ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => pick(d)}
                  className={`h-8 rounded-md text-sm transition ${
                    sel && sel.y === vy && sel.m === vm && sel.d === d
                      ? 'bg-primary font-semibold text-white'
                      : 'text-ink hover:bg-surface-2'
                  }`}
                >
                  {d}
                </button>
              ) : (
                <div key={i} />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  )
}
