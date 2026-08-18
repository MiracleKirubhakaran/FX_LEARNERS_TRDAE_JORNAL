import { useMemo, useState } from 'react'
import { useTrades } from '../context/TradesContext.jsx'
import { mediaUrl } from '../api/client.js'
import { fmtMoney } from '../lib/format.js'
import { moodEmoji, EMOTIONS } from '../lib/journal.js'
import { Camera, Pencil } from '../components/icons.jsx'

const pct = (v) => (v == null ? null : `${v.toFixed(2)}%`)
const rval = (v) => (v == null ? null : `${v.toFixed(2)}R`)

export default function JournalPage() {
  const { trades, openEditTrade } = useTrades()
  const [query, setQuery] = useState('')
  const [emotion, setEmotion] = useState('')
  const [lightbox, setLightbox] = useState(null)

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...trades]
      .sort((a, b) => (b.tradeDate || '').localeCompare(a.tradeDate || ''))
      .filter((t) => !emotion || t.emotion === emotion)
      .filter((t) =>
        !q ||
        [t.symbol, t.strategy, t.notes, t.emotion, t.accountName]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q)),
      )
  }, [trades, query, emotion])

  const journaled = trades.filter((t) => t.notes || t.emotion || t.screenshotUrl).length

  const selectClass =
    'rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary/60'

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Trade Journal</h2>
          <p className="text-sm text-muted">{journaled} of {trades.length} trades journaled</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={emotion} onChange={(e) => setEmotion(e.target.value)} className={selectClass}>
            <option value="">All emotions</option>
            {EMOTIONS.map((em) => (
              <option key={em} value={em}>{em}</option>
            ))}
          </select>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search journal…"
            className="w-56 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary/60 placeholder:text-muted/60"
          />
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-5 py-14 text-center text-sm text-muted">
          No journal entries match. Add a trade with notes, an emotion, or a screenshot.
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((t) => {
            const win = Number(t.pnl) >= 0
            return (
              <div key={t.id} className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row">
                {/* screenshot */}
                <div className="sm:w-48 sm:shrink-0">
                  {t.screenshotUrl ? (
                    <button
                      onClick={() => setLightbox(mediaUrl(t.screenshotUrl))}
                      className="block w-full overflow-hidden rounded-lg border border-border"
                    >
                      <img src={mediaUrl(t.screenshotUrl)} alt="Trade screenshot" className="h-32 w-full object-cover transition hover:opacity-80" />
                    </button>
                  ) : (
                    <div className="flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-border text-muted">
                      <Camera width={22} height={22} />
                    </div>
                  )}
                </div>

                {/* body */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{t.symbol}</span>
                    <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${t.direction === 'BUY' ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'}`}>
                      {t.direction}
                    </span>
                    <span className="text-xs text-muted">{t.tradeDate}</span>
                    <span className="text-xs text-muted">· {t.accountName}</span>
                    <div className="ml-auto flex items-center gap-3">
                      <span className={`text-sm font-bold ${win ? 'text-profit' : 'text-loss'}`}>{fmtMoney(Number(t.pnl))}</span>
                      <button onClick={() => openEditTrade(t)} className="rounded-md p-1.5 text-muted transition hover:bg-primary-soft hover:text-primary" title="Edit">
                        <Pencil width={15} height={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {t.grade && <span className="rounded-md border border-border px-2 py-0.5 text-xs font-bold text-ink">Grade {t.grade}</span>}
                    {t.emotion && (
                      <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">{t.emotion}</span>
                    )}
                    {t.mood != null && <span className="text-lg" title="Mood">{moodEmoji(t.mood)}</span>}
                    {t.strategy && <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">{t.strategy}</span>}
                    {pct(t.riskPct) && <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">Risk {pct(t.riskPct)}</span>}
                    {rval(t.rMultiple) && <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${t.rMultiple >= 0 ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'}`}>{rval(t.rMultiple)}</span>}
                    {t.followedRules != null && (
                      <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${t.followedRules ? 'bg-profit/10 text-profit' : 'bg-loss/10 text-loss'}`}>
                        {t.followedRules ? '✓ Followed plan' : '✗ Broke rules'}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm text-muted">
                    {t.notes || <span className="italic text-muted/60">No notes for this trade.</span>}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-6" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Screenshot" className="max-h-full max-w-full rounded-lg border border-border" />
        </div>
      )}
    </div>
  )
}
