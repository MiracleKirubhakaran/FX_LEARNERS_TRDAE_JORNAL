import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTrades } from '../context/TradesContext.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { marketApi } from '../api/marketApi.js'
import { apiError } from '../api/client.js'
import { calcPnl } from '../lib/pnl.js'
import { fmtMoney } from '../lib/format.js'
import { assetClassFor, pipSize, pricePrecision, pips as pipsBetween, pipValuePerLot } from '../lib/instruments.js'
import { Play, Pause, StepForward, StepBack, Replay as ReplayIcon, ChevronDown } from '../components/icons.jsx'
import LightweightChartView from '../components/replay/LightweightChartView.jsx'

const TIMEFRAMES = ['M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1', 'MN']
const SPEEDS = [1, 2, 5, 10, 25]
const WINDOW = 400
const LIMIT = 4000

const TOOLS = [
  { id: 'cursor', label: '⌖', title: 'Cursor' },
  { id: 'hline', label: '─', title: 'Horizontal line' },
  { id: 'trend', label: '╱', title: 'Trend line (2 clicks)' },
  { id: 'box', label: '▭', title: 'Rectangle (2 clicks)' },
  { id: 'fib', label: 'F', title: 'Fibonacci (2 clicks)' },
  { id: 'text', label: 'T', title: 'Text label' },
  { id: 'long', label: 'L', title: 'Long position box' },
  { id: 'short', label: 'S', title: 'Short position box' },
  { id: 'measure', label: '⇅', title: 'Measure (pips / $)' },
]
const DRAW_COLORS = { trend: '#6366F1', box: '#F5B841', fib: '#16C784' }

const epochToDate = (sec) => {
  const d = new Date(sec * 1000)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}
const round2 = (v) => Math.round(v * 100) / 100
const field = 'w-full rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink outline-none focus:border-primary/60'

export default function ReplayPage() {
  const { accounts, addTrade } = useTrades()
  const toast = useToast()

  const [symbols, setSymbols] = useState([])
  const [symbol, setSymbol] = useState('')
  const [timeframe, setTimeframe] = useState('H1')

  const [allCandles, setAllCandles] = useState([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(5)
  const [loading, setLoading] = useState(false)

  const [tool, setTool] = useState('cursor')
  const [vwapOn, setVwapOn] = useState(false)
  const [drawings, setDrawings] = useState([])
  const [drawA, setDrawA] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [measureA, setMeasureA] = useState(null)
  const [measureInfo, setMeasureInfo] = useState(null)
  const [boardOpen, setBoardOpen] = useState(true)
  const nextId = useRef(1)
  const newId = () => nextId.current++

  const [accountId, setAccountId] = useState('')
  const [riskPct, setRiskPct] = useState('1')
  const [slPips, setSlPips] = useState('20')
  const [tpPips, setTpPips] = useState('40')
  const [position, setPosition] = useState(null)
  const [sessionTrades, setSessionTrades] = useState([])

  const positionRef = useRef(null)
  useEffect(() => { positionRef.current = position }, [position])

  const pip = pipSize(symbol)
  const precision = pricePrecision(symbol)
  const assetClass = assetClassFor(symbol)
  const pipVal = pipValuePerLot(symbol)

  useEffect(() => {
    marketApi.symbols()
      .then((s) => { setSymbols(s); setSymbol((cur) => cur || s[0] || '') })
      .catch((e) => toast(apiError(e, 'Could not load symbols'), 'error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { if (!accountId && accounts.length) setAccountId(accounts[0].id) }, [accounts, accountId])

  useEffect(() => {
    if (!symbol) return
    setLoading(true)
    setPlaying(false)
    marketApi.candles(symbol, timeframe, LIMIT)
      .then((cs) => {
        setAllCandles(cs)
        setIndex(Math.min(120, Math.max(0, cs.length - 1)))
        setPosition(null); setSessionTrades([]); setHlines([]); setDrawings([]); setDrawA(null); setMeasureA(null); setMeasureInfo(null)
      })
      .catch((e) => toast(apiError(e, 'Could not load candles'), 'error'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, timeframe])

  const currentBar = allCandles[index]
  const price = currentBar?.close
  const windowStart = Math.max(0, index - WINDOW)
  const visible = useMemo(() => allCandles.slice(windowStart, index + 1), [allCandles, windowStart, index])

  // Risk-based position sizing.
  const account = accounts.find((a) => a.id === accountId)
  const balance = account ? (account.currentBalance ?? (account.accountSize != null ? Number(account.accountSize) : null)) : null
  const slP = Number(slPips) || 0
  const tpP = Number(tpPips) || 0
  const rk = Number(riskPct) || 0
  const riskAmt = balance != null ? (balance * rk) / 100 : null
  const lots = (riskAmt != null && slP > 0 && pipVal > 0) ? Math.max(0.01, round2(riskAmt / (slP * pipVal))) : 1
  const rewardAmt = tpP > 0 ? lots * tpP * pipVal : null
  const rr = slP > 0 ? tpP / slP : null

  useEffect(() => {
    if (!playing) return undefined
    const iv = setInterval(() => {
      setIndex((i) => { if (i >= allCandles.length - 1) { setPlaying(false); return i } return i + 1 })
    }, Math.max(50, 1000 / speed))
    return () => clearInterval(iv)
  }, [playing, speed, allCandles.length])

  const closePosition = useCallback((exitPrice, exitTime, reason) => {
    const pos = positionRef.current
    if (!pos) return
    const pnl = calcPnl({ entryPrice: pos.entry, exitPrice, quantity: pos.size, direction: pos.direction, assetClass, symbol })
    addTrade({
      tradeDate: epochToDate(pos.entryTime), accountId, symbol, assetClass,
      direction: pos.direction, entryPrice: pos.entry, exitPrice, quantity: pos.size,
      stopLoss: pos.sl, takeProfit: pos.tp, pnlManual: false, pnl: null,
      riskPct: pos.riskPct ?? null, source: 'REPLAY', notes: `Replay ${symbol} ${timeframe}${reason ? ` — ${reason}` : ''}`,
    }).catch((e) => toast(apiError(e, 'Could not save trade'), 'error'))
    setSessionTrades((prev) => [...prev, { ...pos, exitPrice, exitTime, pnl }])
    setPosition(null)
    toast(`Closed ${pos.direction} ${symbol}: ${fmtMoney(pnl)}${reason ? ` (${reason})` : ''}`)
  }, [accountId, symbol, timeframe, assetClass, addTrade, toast])

  useEffect(() => {
    const pos = positionRef.current
    const bar = allCandles[index]
    if (!pos || !bar) return
    if (pos.direction === 'BUY') {
      if (pos.sl != null && bar.low <= pos.sl) closePosition(pos.sl, bar.time, 'SL')
      else if (pos.tp != null && bar.high >= pos.tp) closePosition(pos.tp, bar.time, 'TP')
    } else {
      if (pos.sl != null && bar.high >= pos.sl) closePosition(pos.sl, bar.time, 'SL')
      else if (pos.tp != null && bar.low <= pos.tp) closePosition(pos.tp, bar.time, 'TP')
    }
  }, [index, allCandles, closePosition])

  // Execute a market order from the board (auto-sized).
  const openMarket = (direction) => {
    if (price == null) return
    if (!accountId) { toast('Select an account first', 'error'); return }
    if (positionRef.current) { toast('Close the open position first', 'error'); return }
    const entry = Number(price.toFixed(precision))
    const sl = slP > 0 ? Number((direction === 'BUY' ? entry - slP * pip : entry + slP * pip).toFixed(precision)) : null
    const tp = tpP > 0 ? Number((direction === 'BUY' ? entry + tpP * pip : entry - tpP * pip).toFixed(precision)) : null
    setPosition({ direction, entry, sl, tp, size: lots, entryTime: currentBar.time, riskPct: rk || null })
  }

  const onPriceClick = (clickPrice, time) => {
    const rounded = Number(clickPrice.toFixed(precision))
    if (tool === 'hline') {
      setDrawings((d) => [...d, { id: newId(), type: 'hline', price: rounded, color: '#8B97A7' }])
      setTool('cursor')
    } else if (tool === 'trend' || tool === 'box' || tool === 'fib') {
      if (time == null) return
      if (!drawA) setDrawA({ time, price: rounded, type: tool })
      else { setDrawings((d) => [...d, { id: newId(), type: tool, a: { time: drawA.time, price: drawA.price }, b: { time, price: rounded }, color: DRAW_COLORS[tool] }]); setDrawA(null); setTool('cursor') }
    } else if (tool === 'text') {
      if (time == null) return
      const txt = window.prompt('Text label:')
      if (txt) setDrawings((d) => [...d, { id: newId(), type: 'text', a: { time, price: rounded }, text: txt, color: '#E6EDF3' }])
      setTool('cursor')
    } else if (tool === 'long' || tool === 'short') {
      if (time == null) return
      const dir = tool === 'long' ? 'BUY' : 'SELL'
      const entry = rounded
      const sl = Number((dir === 'BUY' ? entry - (slP || 20) * pip : entry + (slP || 20) * pip).toFixed(precision))
      const tp = Number((dir === 'BUY' ? entry + (tpP || 40) * pip : entry - (tpP || 40) * pip).toFixed(precision))
      setDrawings((d) => [...d, { id: newId(), type: tool, a: { time, price: entry }, entry, sl, tp, direction: dir, color: dir === 'BUY' ? '#16C784' : '#EA3943' }])
      setTool('cursor')
    } else if (tool === 'measure') {
      if (!measureA) { setMeasureA({ price: rounded }); setMeasureInfo(null) }
      else {
        const p = pipsBetween(symbol, measureA.price, rounded)
        const val = Math.abs(calcPnl({ entryPrice: measureA.price, exitPrice: rounded, quantity: lots, direction: 'BUY', assetClass, symbol }))
        setMeasureInfo({ pips: p, value: val }); setMeasureA(null)
      }
    }
  }

  const step = (d) => setIndex((i) => Math.min(allCandles.length - 1, Math.max(0, i + d)))
  const reset = () => { setPlaying(false); setPosition(null); setSessionTrades([]); setDrawings([]); setDrawA(null); setSelectedId(null); setMeasureA(null); setMeasureInfo(null); setIndex(Math.min(120, Math.max(0, allCandles.length - 1))) }
  const clearDrawings = () => { setDrawings([]); setDrawA(null); setSelectedId(null); setMeasureA(null); setMeasureInfo(null) }
  const deleteSelected = () => { if (selectedId != null) { setDrawings((d) => d.filter((x) => x.id !== selectedId)); setSelectedId(null) } }
  const adjustPositionSlTp = (fieldName, priceVal) => setPosition((p) => (p ? { ...p, [fieldName]: priceVal } : p))

  // Delete key removes the selected drawing (ignored while typing in inputs).
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId != null) { e.preventDefault(); deleteSelected() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const unrealized = position && price != null
    ? calcPnl({ entryPrice: position.entry, exitPrice: price, quantity: position.size, direction: position.direction, assetClass, symbol }) : null
  const posPips = position && price != null
    ? pipsBetween(symbol, position.entry, price) * (position.direction === 'BUY' ? (price >= position.entry ? 1 : -1) : (price <= position.entry ? 1 : -1)) : null
  const sessionNet = sessionTrades.reduce((s, t) => s + t.pnl, 0)

  const vwapData = useMemo(() => {
    if (!vwapOn) return []
    let pv = 0, vol = 0
    const out = []
    for (let i = 0; i <= index && i < allCandles.length; i++) {
      const c = allCandles[i]; const v = c.volume || 1
      pv += ((c.high + c.low + c.close) / 3) * v; vol += v
      if (i >= windowStart) out.push({ time: c.time, value: pv / vol })
    }
    return out
  }, [vwapOn, allCandles, index, windowStart])

  const priceLines = useMemo(() => {
    const lines = []
    if (position) {
      lines.push({ price: position.entry, color: '#6366F1', lineWidth: 2, lineStyle: 0, title: `${position.direction} ${position.size}` })
      if (position.sl != null) lines.push({ price: position.sl, color: '#EA3943', lineStyle: 2, title: 'SL' })
      if (position.tp != null) lines.push({ price: position.tp, color: '#16C784', lineStyle: 2, title: 'TP' })
    }
    if (measureA) lines.push({ price: measureA.price, color: '#F5B841', lineStyle: 1, title: 'measure' })
    if (drawA) lines.push({ price: drawA.price, color: DRAW_COLORS[drawA.type] || '#6366F1', lineStyle: 1, title: 'A' })
    return lines
  }, [position, measureA, drawA])

  const markers = useMemo(() => {
    const firstTime = visible[0]?.time ?? 0
    const m = []
    sessionTrades.forEach((t) => {
      if (t.entryTime >= firstTime) m.push({ time: t.entryTime, position: t.direction === 'BUY' ? 'belowBar' : 'aboveBar', color: t.direction === 'BUY' ? '#16C784' : '#EA3943', shape: t.direction === 'BUY' ? 'arrowUp' : 'arrowDown', text: t.direction })
      if (t.exitTime >= firstTime) m.push({ time: t.exitTime, position: 'aboveBar', color: '#8B97A7', shape: 'circle', text: `${t.pnl >= 0 ? '+' : ''}${Math.round(t.pnl)}` })
    })
    return m.sort((a, b) => a.time - b.time)
  }, [sessionTrades, visible])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Replay &amp; Backtest</h2>
          <p className="text-sm text-muted">TradingView-style bar replay — practice trades log to your journal (tagged REPLAY, excluded from live stats).</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink">
            {symbols.length === 0 && <option value="">No data</option>}
            {symbols.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink">
            {TIMEFRAMES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={() => setVwapOn((v) => !v)} className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${vwapOn ? 'border-[#F5B841]/60 bg-[#F5B841]/15 text-[#F5B841]' : 'border-border bg-surface text-muted hover:text-ink'}`}>VWAP</button>
          <button onClick={() => setBoardOpen((b) => !b)} className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink">
            Order board <ChevronDown width={14} height={14} className={`transition ${boardOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div className="flex gap-3">
        {/* Tool rail */}
        <div className="flex w-11 shrink-0 flex-col items-center gap-1 rounded-xl border border-border bg-surface py-2">
          {TOOLS.map((t) => (
            <button key={t.id} title={t.title} onClick={() => { setTool(t.id); setDrawA(null); setMeasureA(null) }}
              className={`flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold transition ${tool === t.id ? 'bg-primary text-white' : 'text-muted hover:bg-surface-2 hover:text-ink'}`}>
              {t.label}
            </button>
          ))}
          <div className="my-1 h-px w-6 bg-border" />
          <button title="Delete selected (Del)" onClick={deleteSelected} disabled={selectedId == null}
            className={`flex h-8 w-8 items-center justify-center rounded-md text-xs transition ${selectedId != null ? 'text-loss hover:bg-loss/10' : 'text-muted/30'}`}>🗑</button>
          <button title="Clear all drawings" onClick={clearDrawings} className="flex h-8 w-8 items-center justify-center rounded-md text-xs text-muted hover:bg-surface-2 hover:text-ink">✕</button>
        </div>

        {/* Chart */}
        <div className="relative h-[520px] flex-1 overflow-hidden rounded-xl border border-border bg-surface">
          {loading || !symbol ? (
            <div className="flex h-full items-center justify-center text-sm text-muted">{symbol ? 'Loading candles…' : 'No candle data available.'}</div>
          ) : (
            <LightweightChartView
              candles={visible} markers={markers} vwapData={vwapData} priceLines={priceLines}
              drawings={drawings} selectedId={selectedId} position={position} precision={precision}
              interactive={tool === 'cursor'}
              onPriceClick={onPriceClick} onDrawingsChange={setDrawings} onSelect={setSelectedId}
              onPositionSlTp={adjustPositionSlTp}
            />
          )}
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-base/70 px-3 py-2 text-xs backdrop-blur">
            <div className="font-semibold text-ink">{symbol} · {timeframe}</div>
            <div className="text-muted">O {currentBar?.open} H {currentBar?.high} L {currentBar?.low} C {currentBar?.close}</div>
            {currentBar && <div className="text-muted">{epochToDate(currentBar.time)}</div>}
            {tool !== 'cursor' && <div className="mt-1 text-primary">Tool: {TOOLS.find((t) => t.id === tool)?.title}</div>}
            {(drawA || measureA) && <div className="text-[#F5B841]">click second point…</div>}
            {measureInfo && <div className="mt-1 text-[#F5B841]">{measureInfo.pips.toFixed(1)} pips · {fmtMoney(measureInfo.value)}</div>}
          </div>
        </div>

        {/* Order board */}
        {boardOpen && (
          <div className="w-72 shrink-0 space-y-3">
            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">Price</span>
                <span className="font-mono text-lg font-bold text-ink">{price ?? '—'}</span>
              </div>
              <label className="mt-3 mb-1 block text-[11px] text-muted">Account {balance != null ? `· ${fmtMoney(balance).replace('+', '')}` : ''}</label>
              <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className={field}>
                {accounts.length === 0 && <option value="">No accounts</option>}
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.accountName}</option>)}
              </select>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] text-muted">Risk %</label>
                  <input value={riskPct} onChange={(e) => setRiskPct(e.target.value)} type="number" step="any" className={field} />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-muted">SL pips</label>
                  <input value={slPips} onChange={(e) => setSlPips(e.target.value)} type="number" step="any" className={field} />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-muted">TP pips</label>
                  <input value={tpPips} onChange={(e) => setTpPips(e.target.value)} type="number" step="any" className={field} />
                </div>
              </div>

              <div className="mt-2 rounded-lg border border-border bg-base/50 p-2 text-[11px]">
                <div className="flex justify-between"><span className="text-muted">Auto lots</span><span className="font-bold text-ink">{lots}</span></div>
                <div className="flex justify-between"><span className="text-loss">Risk {riskAmt != null ? fmtMoney(riskAmt) : '—'}</span><span className="text-profit">Reward {rewardAmt != null ? fmtMoney(rewardAmt) : '—'}</span></div>
                <div className="flex justify-between"><span className="text-muted">R:R</span><span className="text-ink">{rr != null ? `1 : ${rr.toFixed(2)}` : '—'}</span></div>
              </div>
              {balance == null && <p className="mt-1 text-[11px] text-[#F5B841]">Set an account size (Accounts → Edit) to auto-size lots.</p>}

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button onClick={() => openMarket('BUY')} disabled={!!position} className="rounded-lg bg-profit/15 py-2 text-sm font-semibold text-profit transition hover:bg-profit/25 disabled:opacity-40">Long</button>
                <button onClick={() => openMarket('SELL')} disabled={!!position} className="rounded-lg bg-loss/15 py-2 text-sm font-semibold text-loss transition hover:bg-loss/25 disabled:opacity-40">Short</button>
              </div>
            </div>

            {position && (
              <div className="rounded-xl border border-primary/40 bg-primary-soft p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-ink">{position.direction} {position.size} @ {position.entry}</span>
                  <span className={`text-sm font-bold ${unrealized >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(unrealized || 0)}</span>
                </div>
                <div className="mt-1 flex justify-between text-xs text-muted">
                  <span>{posPips != null ? `${posPips >= 0 ? '+' : ''}${posPips.toFixed(1)} pips` : ''}</span>
                  <span>SL {position.sl ?? '—'} · TP {position.tp ?? '—'}</span>
                </div>
                <button onClick={() => closePosition(price, currentBar.time, null)} className="btn-ghost mt-3 w-full">Close @ {price}</button>
              </div>
            )}

            <div className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">Session</span>
                <span className={`text-sm font-bold ${sessionNet >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(sessionNet)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">{sessionTrades.length} trade{sessionTrades.length === 1 ? '' : 's'} · tagged REPLAY</p>
            </div>
          </div>
        )}
      </div>

      {/* Transport */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-3">
        <button onClick={() => step(-1)} className="rounded-lg border border-border bg-base p-2 text-muted hover:text-ink" title="Step back"><StepBack width={16} height={16} /></button>
        <button onClick={() => setPlaying((p) => !p)} className="rounded-lg bg-primary p-2 text-white hover:bg-primary-hover" title={playing ? 'Pause' : 'Play'}>{playing ? <Pause width={16} height={16} /> : <Play width={16} height={16} />}</button>
        <button onClick={() => step(1)} className="rounded-lg border border-border bg-base p-2 text-muted hover:text-ink" title="Step forward"><StepForward width={16} height={16} /></button>
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded-lg border border-border bg-base px-2 py-2 text-sm text-ink">
          {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
        <input type="range" min={0} max={Math.max(0, allCandles.length - 1)} value={index} onChange={(e) => setIndex(Number(e.target.value))} className="h-1 flex-1 min-w-[180px] accent-primary" />
        <span className="text-xs text-muted">{index + 1}/{allCandles.length}</span>
        <button onClick={reset} className="flex items-center gap-1.5 rounded-lg border border-border bg-base px-3 py-2 text-xs font-medium text-muted hover:text-ink"><ReplayIcon width={14} height={14} /> Reset</button>
      </div>
    </div>
  )
}
