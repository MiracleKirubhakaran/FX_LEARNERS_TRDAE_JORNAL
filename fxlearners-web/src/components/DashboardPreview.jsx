// A faux dashboard card used in the hero — pure SVG, no chart library.
const equityPoints = [
  [0, 120], [40, 110], [80, 118], [120, 95], [160, 100],
  [200, 78], [240, 84], [280, 60], [320, 66], [360, 42], [400, 30],
]

function toPath(points) {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
    .join(' ')
}

const Stat = ({ label, value, tone = 'ink' }) => (
  <div className="rounded-xl border border-border bg-base/60 px-4 py-3">
    <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
    <p
      className={`mt-1 text-lg font-bold ${
        tone === 'profit' ? 'text-profit' : tone === 'loss' ? 'text-loss' : 'text-ink'
      }`}
    >
      {value}
    </p>
  </div>
)

export default function DashboardPreview() {
  return (
    <div className="relative animate-float">
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-primary/20 blur-3xl" />
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
        {/* window chrome */}
        <div className="mb-4 flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-loss/70" />
          <span className="h-3 w-3 rounded-full bg-[#F5B841]/70" />
          <span className="h-3 w-3 rounded-full bg-profit/70" />
          <span className="ml-3 text-xs text-muted">FX Learners · Dashboard</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Stat label="Net P&L" value="+$8,420" tone="profit" />
          <Stat label="Win Rate" value="63%" />
          <Stat label="Total Trades" value="184" />
        </div>

        {/* equity curve */}
        <div className="mt-4 rounded-xl border border-border bg-base/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Equity Curve</p>
            <span className="rounded-md bg-profit/10 px-2 py-0.5 text-xs font-semibold text-profit">
              +24.8%
            </span>
          </div>
          <svg viewBox="0 0 400 140" className="h-32 w-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#16C784" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#16C784" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={`${toPath(equityPoints)} L 400 140 L 0 140 Z`}
              fill="url(#fill)"
            />
            <path
              d={toPath(equityPoints)}
              fill="none"
              stroke="#16C784"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* recent trades */}
        <div className="mt-4 space-y-2">
          {[
            { sym: 'EURUSD', dir: 'BUY', pnl: '+$312', win: true },
            { sym: 'GBPJPY', dir: 'SELL', pnl: '-$118', win: false },
            { sym: 'XAUUSD', dir: 'BUY', pnl: '+$540', win: true },
          ].map((t) => (
            <div
              key={t.sym}
              className="flex items-center justify-between rounded-lg border border-border bg-base/40 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="font-semibold text-ink">{t.sym}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                    t.dir === 'BUY'
                      ? 'bg-profit/10 text-profit'
                      : 'bg-loss/10 text-loss'
                  }`}
                >
                  {t.dir}
                </span>
              </div>
              <span className={`font-semibold ${t.win ? 'text-profit' : 'text-loss'}`}>
                {t.pnl}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
