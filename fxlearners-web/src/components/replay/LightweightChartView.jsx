import { useEffect, useRef } from 'react'
import { createChart, CandlestickSeries, LineSeries, createSeriesMarkers, ColorType } from 'lightweight-charts'
import { createDrawingsPrimitive } from './drawingsPrimitive.js'

const TOL = 7

function distToSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1
  const len2 = dx * dx + dy * dy || 1
  let t = ((px - x1) * dx + (py - y1) * dy) / len2
  t = Math.max(0, Math.min(1, t))
  const cx = x1 + t * dx, cy = y1 + t * dy
  return Math.hypot(px - cx, py - cy)
}

/**
 * lightweight-charts v5 candlestick view with VWAP line, price lines, custom drawings,
 * click-to-place, and pointer-based select + drag (drawings and position SL/TP).
 */
export default function LightweightChartView({
  candles, markers, vwapData, priceLines, drawings, selectedId, precision, position,
  interactive, onPriceClick, onDrawingsChange, onSelect, onPositionSlTp,
}) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const seriesRef = useRef(null)
  const vwapRef = useRef(null)
  const markersRef = useRef(null)
  const priceLineRefs = useRef([])
  const drawingsPrimRef = useRef(null)
  const propsRef = useRef({})
  const dragRef = useRef(null)

  // keep latest props for the imperative pointer handlers
  propsRef.current = { drawings, position, precision, interactive, onPriceClick, onDrawingsChange, onSelect, onPositionSlTp }

  useEffect(() => {
    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: '#0B0E11' }, textColor: '#8B97A7' },
      grid: { vertLines: { color: '#161B22' }, horzLines: { color: '#161B22' } },
      timeScale: { timeVisible: true, secondsVisible: false, borderColor: '#232A33', rightOffset: 6 },
      rightPriceScale: { borderColor: '#232A33' },
      crosshair: { mode: 0 },
    })
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#16C784', downColor: '#EA3943', wickUpColor: '#16C784', wickDownColor: '#EA3943', borderVisible: false,
    })
    const vwap = chart.addSeries(LineSeries, { color: '#F5B841', lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false })
    chartRef.current = chart
    seriesRef.current = series
    vwapRef.current = vwap
    markersRef.current = createSeriesMarkers(series, [])
    const prim = createDrawingsPrimitive()
    series.attachPrimitive(prim)
    drawingsPrimRef.current = prim

    chart.subscribeClick((param) => {
      if (!param.point || !propsRef.current.onPriceClick) return
      // when a placement tool is active (not interactive/cursor), place a point
      if (propsRef.current.interactive) return
      const price = series.coordinateToPrice(param.point.y)
      if (price != null) propsRef.current.onPriceClick(price, param.time)
    })

    // ---- pointer select + drag (cursor tool only) ----
    const el = containerRef.current
    const localXY = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }

    const hitTest = (px, py) => {
      const { drawings: dw, position: pos } = propsRef.current
      const ts = chart.timeScale()
      const yOf = (p) => series.priceToCoordinate(p)
      const xOf = (t) => ts.timeToCoordinate(t)
      if (pos) {
        if (pos.sl != null) { const y = yOf(pos.sl); if (y != null && Math.abs(py - y) < TOL) return { kind: 'posSl' } }
        if (pos.tp != null) { const y = yOf(pos.tp); if (y != null && Math.abs(py - y) < TOL) return { kind: 'posTp' } }
      }
      for (let i = dw.length - 1; i >= 0; i--) {
        const d = dw[i]
        if (d.type === 'hline') { const y = yOf(d.price); if (y != null && Math.abs(py - y) < TOL) return { kind: 'draw', id: d.id, handle: 'price' } }
        else if (d.type === 'text') { const x = xOf(d.a.time), y = yOf(d.a.price); if (x != null && y != null && Math.hypot(px - x, py - y) < 12) return { kind: 'draw', id: d.id, handle: 'point' } }
        else if (d.type === 'long' || d.type === 'short') {
          const x = xOf(d.a.time); if (x == null || px < x - 4) continue
          const yE = yOf(d.entry), yS = yOf(d.sl), yT = yOf(d.tp)
          if (yE != null && Math.abs(py - yE) < TOL) return { kind: 'draw', id: d.id, handle: 'entry' }
          if (yS != null && Math.abs(py - yS) < TOL) return { kind: 'draw', id: d.id, handle: 'sl' }
          if (yT != null && Math.abs(py - yT) < TOL) return { kind: 'draw', id: d.id, handle: 'tp' }
        } else {
          const x1 = xOf(d.a.time), y1 = yOf(d.a.price), x2 = xOf(d.b.time), y2 = yOf(d.b.price)
          if (x1 != null && y1 != null && Math.hypot(px - x1, py - y1) < 10) return { kind: 'draw', id: d.id, handle: 'a' }
          if (x2 != null && y2 != null && Math.hypot(px - x2, py - y2) < 10) return { kind: 'draw', id: d.id, handle: 'b' }
          if (x1 != null && x2 != null && y1 != null && y2 != null) {
            if (d.type === 'trend' && distToSeg(px, py, x1, y1, x2, y2) < TOL) return { kind: 'draw', id: d.id, handle: 'line' }
            if (d.type === 'box') {
              if (px >= Math.min(x1, x2) && px <= Math.max(x1, x2) && py >= Math.min(y1, y2) && py <= Math.max(y1, y2)) return { kind: 'draw', id: d.id, handle: 'move' }
            }
          }
        }
      }
      return null
    }

    const onDown = (e) => {
      if (!propsRef.current.interactive) return
      const [px, py] = localXY(e)
      const hit = hitTest(px, py)
      if (!hit) { propsRef.current.onSelect?.(null); return }
      const ts = chart.timeScale()
      const price0 = series.coordinateToPrice(py)
      const time0 = ts.coordinateToTime(px)
      dragRef.current = { hit, price0, time0, orig: hit.kind === 'draw' ? propsRef.current.drawings.find((d) => d.id === hit.id) : null }
      if (hit.kind === 'draw') propsRef.current.onSelect?.(hit.id)
      chart.applyOptions({ handleScroll: false, handleScale: false })
      e.preventDefault()
    }

    const round = (v) => Number(v.toFixed(propsRef.current.precision ?? 5))

    const onMove = (e) => {
      const drag = dragRef.current
      if (!drag) return
      const [px, py] = localXY(e)
      const ts = chart.timeScale()
      const price = series.coordinateToPrice(py)
      if (price == null) return
      const time = ts.coordinateToTime(px)
      const rp = round(price)

      if (drag.hit.kind === 'posSl') { propsRef.current.onPositionSlTp?.('sl', rp); return }
      if (drag.hit.kind === 'posTp') { propsRef.current.onPositionSlTp?.('tp', rp); return }

      const { id, handle } = drag.hit
      const orig = drag.orig
      const next = propsRef.current.drawings.map((d) => {
        if (d.id !== id) return d
        if (handle === 'price') return { ...d, price: rp }
        if (handle === 'point') return { ...d, a: { time: time ?? d.a.time, price: rp } }
        if (handle === 'entry') return { ...d, entry: rp, a: { ...d.a } }
        if (handle === 'sl') return { ...d, sl: rp }
        if (handle === 'tp') return { ...d, tp: rp }
        if (handle === 'a') return { ...d, a: { time: time ?? d.a.time, price: rp } }
        if (handle === 'b') return { ...d, b: { time: time ?? d.b.time, price: rp } }
        if ((handle === 'line' || handle === 'move') && orig) {
          const dP = price - drag.price0
          const dT = (time != null && drag.time0 != null) ? time - drag.time0 : 0
          return { ...d, a: { time: orig.a.time + dT, price: round(orig.a.price + dP) }, b: { time: orig.b.time + dT, price: round(orig.b.price + dP) } }
        }
        return d
      })
      propsRef.current.onDrawingsChange?.(next)
    }

    const onUp = () => {
      if (dragRef.current) { dragRef.current = null; chart.applyOptions({ handleScroll: true, handleScale: true }) }
    }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      chart.remove()
      chartRef.current = seriesRef.current = vwapRef.current = markersRef.current = drawingsPrimRef.current = null
      priceLineRefs.current = []
    }
  }, [])

  useEffect(() => {
    if (seriesRef.current && precision != null) {
      seriesRef.current.applyOptions({ priceFormat: { type: 'price', precision, minMove: Math.pow(10, -precision) } })
    }
  }, [precision])

  useEffect(() => {
    seriesRef.current?.setData(candles.map((c) => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })))
  }, [candles])

  useEffect(() => { vwapRef.current?.setData(vwapData || []) }, [vwapData])
  useEffect(() => { markersRef.current?.setMarkers(markers || []) }, [markers])
  useEffect(() => { drawingsPrimRef.current?.setDrawings(drawings || [], selectedId) }, [drawings, selectedId])

  useEffect(() => {
    const s = seriesRef.current
    if (!s) return
    priceLineRefs.current.forEach((pl) => { try { s.removePriceLine(pl) } catch { /* noop */ } })
    priceLineRefs.current = (priceLines || []).map((pl) =>
      s.createPriceLine({ price: pl.price, color: pl.color, lineWidth: pl.lineWidth || 1, lineStyle: pl.lineStyle ?? 0, axisLabelVisible: true, title: pl.title || '' }))
  }, [priceLines])

  return <div ref={containerRef} className="h-full w-full" />
}
