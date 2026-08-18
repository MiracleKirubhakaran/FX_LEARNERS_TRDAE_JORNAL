import { useNavigate } from 'react-router-dom'
import { useTrades } from '../../context/TradesContext.jsx'
import { fmtMoney } from '../../lib/format.js'

const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted'
const td = 'px-4 py-3 text-sm'

export default function RecentTrades() {
  const { trades, openAddTrade } = useTrades()
  const navigate = useNavigate()
  const recent = [...trades].sort((a, b) => b.tradeDate.localeCompare(a.tradeDate)).slice(0, 6)

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h3 className="font-semibold text-ink">Recent Trades</h3>
        <button
          onClick={() => navigate('/dashboard/trades')}
          className="text-sm font-semibold text-primary hover:underline"
        >
          View all
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm text-muted">No trades yet.</p>
          <button onClick={openAddTrade} className="btn-primary mt-4">
            Add your first trade
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-border">
              <tr>
                <th className={th}>Date</th>
                <th className={th}>Symbol</th>
                <th className={th}>Side</th>
                <th className={th}>Entry</th>
                <th className={th}>Exit</th>
                <th className={th}>Qty</th>
                <th className={`${th} text-right`}>P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recent.map((t) => (
                <tr key={t.id} className="transition hover:bg-surface-2/50">
                  <td className={`${td} text-muted`}>{t.tradeDate}</td>
                  <td className={`${td} font-semibold text-ink`}>{t.symbol}</td>
                  <td className={td}>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                        t.direction === 'BUY' ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'
                      }`}
                    >
                      {t.direction}
                    </span>
                  </td>
                  <td className={`${td} text-ink`}>{t.entryPrice}</td>
                  <td className={`${td} text-ink`}>{t.exitPrice}</td>
                  <td className={`${td} text-muted`}>{t.quantity}</td>
                  <td className={`${td} text-right font-semibold ${Number(t.pnl) >= 0 ? 'text-profit' : 'text-loss'}`}>
                    {fmtMoney(Number(t.pnl))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
