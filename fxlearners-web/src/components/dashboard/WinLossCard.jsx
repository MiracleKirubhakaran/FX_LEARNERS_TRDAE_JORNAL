import { useTrades } from '../../context/TradesContext.jsx'

export default function WinLossCard() {
  const { stats } = useTrades()
  const total = stats.wins + stats.losses
  const winPct = stats.winRate

  const r = 52
  const c = 2 * Math.PI * r
  const winLen = total ? (stats.wins / total) * c : 0

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h3 className="font-semibold text-ink">Win / Loss</h3>
      <p className="text-xs text-muted">{stats.total} trades</p>

      <div className="mt-2 flex flex-col items-center">
        <svg viewBox="0 0 140 140" className="h-40 w-40">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#232A33" strokeWidth="16" />
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="#16C784"
            strokeWidth="16"
            strokeDasharray={`${winLen} ${c - winLen}`}
            strokeDashoffset={c / 4}
            transform="rotate(-90 70 70)"
            strokeLinecap="round"
          />
          <text x="70" y="66" textAnchor="middle" fontSize="26" fontWeight="700" fill="#E6EDF3">
            {winPct}%
          </text>
          <text x="70" y="86" textAnchor="middle" fontSize="11" fill="#8B97A7">
            win rate
          </text>
        </svg>

        <div className="mt-4 grid w-full grid-cols-2 gap-3">
          <div className="rounded-lg border border-border bg-base/50 p-3 text-center">
            <p className="text-lg font-bold text-profit">{stats.wins}</p>
            <p className="text-xs text-muted">Wins</p>
          </div>
          <div className="rounded-lg border border-border bg-base/50 p-3 text-center">
            <p className="text-lg font-bold text-loss">{stats.losses}</p>
            <p className="text-xs text-muted">Losses</p>
          </div>
        </div>
      </div>
    </div>
  )
}
