import { useEffect, useRef } from 'react'
import { init, dispose } from 'klinecharts'

/**
 * KLineChart v10 candlestick view with MA overlay + volume pane.
 * Props: candles [{time(sec),open,high,low,close,volume}].
 */
export default function KLineChartView({ candles }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    const chart = init(containerRef.current)
    chartRef.current = chart

    chart.setStyles({
      grid: {
        horizontal: { color: '#1A1F2B' },
        vertical: { color: '#1A1F2B' },
      },
      candle: {
        bar: {
          upColor: '#16C784',
          downColor: '#EA3943',
          noChangeColor: '#8B97A7',
          upBorderColor: '#16C784',
          downBorderColor: '#EA3943',
          upWickColor: '#16C784',
          downWickColor: '#EA3943',
        },
        priceMark: {
          last: { line: { color: '#6366F1' } },
        },
      },
      xAxis: { axisLine: { color: '#232A33' }, tickText: { color: '#8B97A7' } },
      yAxis: { axisLine: { color: '#232A33' }, tickText: { color: '#8B97A7' } },
      crosshair: { horizontal: { text: { backgroundColor: '#6366F1' } }, vertical: { text: { backgroundColor: '#6366F1' } } },
    })

    chart.createIndicator('MA', true, { id: 'candle_pane' })
    chart.createIndicator('VOL')

    return () => {
      dispose(containerRef.current)
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!chartRef.current) return
    chartRef.current.applyNewData(
      candles.map((c) => ({
        timestamp: c.time * 1000,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume || 0,
      })),
    )
  }, [candles])

  return <div ref={containerRef} className="h-full w-full" />
}
