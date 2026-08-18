import { Chart } from './icons.jsx'

// Monthly P&L (sample data) — rendered as pure SVG bars, green = profit, red = loss.
const months = [
  { m: 'Jan', v: 1.2 }, { m: 'Feb', v: 2.4 }, { m: 'Mar', v: -0.8 },
  { m: 'Apr', v: 1.9 }, { m: 'May', v: 3.1 }, { m: 'Jun', v: 0.7 },
  { m: 'Jul', v: -1.4 }, { m: 'Aug', v: 2.8 }, { m: 'Sep', v: 1.1 },
  { m: 'Oct', v: 3.6 }, { m: 'Nov', v: 2.0 }, { m: 'Dec', v: 4.2 },
]

const metrics = [
  { label: 'Win Rate', value: '63%' },
  { label: 'Net P&L', value: '+$8,420', tone: 'profit' },
  { label: 'Best Trade', value: '+$1,240', tone: 'profit' },
  { label: 'Worst Trade', value: '-$610', tone: 'loss' },
]

function MonthlyChart() {
  const max = Math.max(...months.map((d) => Math.abs(d.v)))
  const zero = 90 // baseline y in a 0..160 viewport band
  const barW = 26
  const gap = 14
  const chartH = 160

  return (
    <svg viewBox={`0 0 ${months.length * (barW + gap)} ${chartH}`} className="h-56 w-full">
      <line
        x1="0" y1={zero} x2={months.length * (barW + gap)} y2={zero}
        stroke="#232A33" strokeWidth="1"
      />
      {months.map((d, i) => {
        const h = (Math.abs(d.v) / max) * 70
        const x = i * (barW + gap) + gap / 2
        const y = d.v >= 0 ? zero - h : zero
        const color = d.v >= 0 ? '#16C784' : '#EA3943'
        return (
          <g key={d.m}>
            <rect x={x} y={y} width={barW} height={h} rx="4" fill={color} opacity="0.9" />
            <text
              x={x + barW / 2} y={chartH - 6}
              textAnchor="middle" fontSize="11" fill="#8B97A7"
            >
              {d.m}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Analytics() {
  return (
    <section id="analytics" className="border-t border-border/60 py-20 lg:py-28">
      <div className="container-app grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-primary">
            <Chart width={18} height={18} /> Analytics
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            See your performance the moment you log it
          </h2>
          <p className="mt-4 text-muted">
            Every metric updates automatically as you journal. Spot your most profitable months,
            your win rate, and your best and worst trades — no spreadsheets required.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-xl border border-border bg-surface px-4 py-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  {m.label}
                </p>
                <p
                  className={`mt-1 text-2xl font-bold ${
                    m.tone === 'profit'
                      ? 'text-profit'
                      : m.tone === 'loss'
                      ? 'text-loss'
                      : 'text-ink'
                  }`}
                >
                  {m.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink">Monthly Performance</h3>
            <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
              2025
            </span>
          </div>
          <MonthlyChart />
        </div>
      </div>
    </section>
  )
}
