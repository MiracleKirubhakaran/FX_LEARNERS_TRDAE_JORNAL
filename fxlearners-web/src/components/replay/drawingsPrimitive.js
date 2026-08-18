// Custom lightweight-charts v5 series primitive: renders user drawings
// (hline, trend, rectangle, fib, long/short position boxes, text) and draws
// selection handles on the currently-selected drawing.

const FIB_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1]

function handle(ctx, x, y) {
  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = '#6366F1'
  ctx.lineWidth = 1.5
  ctx.fillRect(x - 3.5, y - 3.5, 7, 7)
  ctx.strokeRect(x - 3.5, y - 3.5, 7, 7)
}

export function createDrawingsPrimitive() {
  let chart = null
  let series = null
  let requestUpdate = null
  let drawings = []
  let selectedId = null

  const paneView = {
    zOrder: () => 'top',
    renderer() {
      return {
        draw(target) {
          if (!chart || !series) return
          const ts = chart.timeScale()
          target.useMediaCoordinateSpace((scope) => {
            const ctx = scope.context
            const W = scope.mediaSize.width
            ctx.save()
            ctx.font = '11px Inter, sans-serif'
            const xOf = (t) => ts.timeToCoordinate(t)
            const yOf = (p) => series.priceToCoordinate(p)

            for (const d of drawings) {
              const sel = d.id === selectedId
              const color = d.color || '#6366F1'

              if (d.type === 'hline') {
                const y = yOf(d.price)
                if (y == null) continue
                ctx.strokeStyle = color
                ctx.lineWidth = 1
                ctx.setLineDash([4, 4])
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
                ctx.setLineDash([])
                if (sel) handle(ctx, W / 2, y)
              } else if (d.type === 'text') {
                const x = xOf(d.a.time); const y = yOf(d.a.price)
                if (x == null || y == null) continue
                ctx.fillStyle = color; ctx.font = '12px Inter, sans-serif'
                ctx.fillText(d.text, x, y)
                if (sel) handle(ctx, x, y)
              } else if (d.type === 'long' || d.type === 'short') {
                const x = xOf(d.a.time); const yE = yOf(d.entry); const yS = yOf(d.sl); const yT = yOf(d.tp)
                if (x == null || yE == null || yS == null || yT == null) continue
                ctx.fillStyle = 'rgba(22,199,132,0.15)'; ctx.fillRect(x, Math.min(yE, yT), W - x, Math.abs(yT - yE))
                ctx.fillStyle = 'rgba(234,57,67,0.15)'; ctx.fillRect(x, Math.min(yE, yS), W - x, Math.abs(yS - yE))
                ctx.strokeStyle = color; ctx.lineWidth = 1.5
                ctx.beginPath(); ctx.moveTo(x, yE); ctx.lineTo(W, yE); ctx.stroke()
                const rr = Math.abs(d.entry - d.sl) > 0 ? Math.abs(d.tp - d.entry) / Math.abs(d.entry - d.sl) : 0
                ctx.fillStyle = '#E6EDF3'
                ctx.fillText(`${d.direction === 'BUY' ? 'LONG' : 'SHORT'} · RR ${rr.toFixed(2)}`, x + 4, yE - 4)
                if (sel) { handle(ctx, x, yE); handle(ctx, x, yS); handle(ctx, x, yT) }
              } else {
                // two-anchor drawings: trend / box / fib
                const x1 = xOf(d.a.time); const x2 = xOf(d.b.time)
                const y1 = yOf(d.a.price); const y2 = yOf(d.b.price)
                if (x1 == null || x2 == null || y1 == null || y2 == null) continue
                if (d.type === 'trend') {
                  ctx.strokeStyle = color; ctx.lineWidth = 1.5
                  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
                } else if (d.type === 'box') {
                  const x = Math.min(x1, x2); const y = Math.min(y1, y2); const w = Math.abs(x2 - x1); const h = Math.abs(y2 - y1)
                  ctx.fillStyle = color + '22'; ctx.strokeStyle = color; ctx.lineWidth = 1
                  ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h)
                } else if (d.type === 'fib') {
                  const left = Math.min(x1, x2); const right = Math.max(x1, x2)
                  ctx.lineWidth = 1
                  for (const lvl of FIB_LEVELS) {
                    const price = d.a.price + (d.b.price - d.a.price) * lvl
                    const y = yOf(price); if (y == null) continue
                    ctx.strokeStyle = color; ctx.globalAlpha = 0.7
                    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke()
                    ctx.globalAlpha = 1; ctx.fillStyle = color
                    ctx.fillText(`${(lvl * 100).toFixed(1)}%  ${price.toFixed(5)}`, left + 4, y - 2)
                  }
                }
                if (sel) { handle(ctx, x1, y1); handle(ctx, x2, y2) }
              }
            }
            ctx.restore()
          })
        },
      }
    },
  }

  return {
    attached(param) { chart = param.chart; series = param.series; requestUpdate = param.requestUpdate },
    detached() { chart = series = requestUpdate = null },
    updateAllViews() {},
    paneViews() { return [paneView] },
    setDrawings(next, selId) { drawings = next || []; selectedId = selId ?? null; if (requestUpdate) requestUpdate() },
  }
}
