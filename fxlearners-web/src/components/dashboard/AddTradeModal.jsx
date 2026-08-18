import { useEffect, useMemo, useState } from 'react'
import Modal from '../ui/Modal.jsx'
import DatePicker from '../ui/DatePicker.jsx'
import { useToast } from '../ui/Toast.jsx'
import { useTrades } from '../../context/TradesContext.jsx'
import { apiError, mediaUrl } from '../../api/client.js'
import { uploadApi } from '../../api/uploadApi.js'
import { calcPnl } from '../../lib/pnl.js'
import { riskPct as calcRiskPct, rMultiple as calcR } from '../../lib/metrics.js'
import { fmtMoney } from '../../lib/format.js'
import { EMOTIONS, MOODS } from '../../lib/journal.js'
import { Camera, Trash } from '../icons.jsx'

function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const EMPTY = {
  tradeDate: today(),
  accountId: '',
  symbol: '',
  assetClass: 'FOREX',
  direction: 'BUY',
  entryPrice: '',
  exitPrice: '',
  quantity: '',
  stopLoss: '',
  takeProfit: '',
  strategy: '',
  notes: '',
  emotion: '',
  emotionCustom: '',
  mood: null,
  screenshotUrl: '',
  grade: '',
  followedRules: false,
  riskPct: '',
  pnlManual: false,
  pnl: '',
}

function fromTrade(t) {
  const known = EMOTIONS.includes(t.emotion)
  return {
    tradeDate: t.tradeDate || today(),
    accountId: t.accountId || '',
    symbol: t.symbol || '',
    assetClass: t.assetClass || 'FOREX',
    direction: t.direction || 'BUY',
    entryPrice: t.entryPrice ?? '',
    exitPrice: t.exitPrice ?? '',
    quantity: t.quantity ?? '',
    stopLoss: t.stopLoss ?? '',
    takeProfit: t.takeProfit ?? '',
    strategy: t.strategy || '',
    notes: t.notes || '',
    emotion: t.emotion ? (known ? t.emotion : 'Other') : '',
    emotionCustom: t.emotion && !known ? t.emotion : '',
    mood: t.mood ?? null,
    screenshotUrl: t.screenshotUrl || '',
    grade: t.grade || '',
    followedRules: t.followedRules ?? false,
    riskPct: t.riskPct ?? '',
    pnlManual: t.pnlManual ?? false,
    pnl: t.pnl ?? '',
  }
}

const label = 'mb-1 block text-xs font-medium text-muted'
const field =
  'w-full rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/30 placeholder:text-muted/60'
const optNum = (v) => (v === '' || v == null ? null : Number(v))

export default function AddTradeModal({ open, onClose, trade = null }) {
  const { accounts, addTrade, updateTrade } = useTrades()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  const isEdit = Boolean(trade)

  useEffect(() => {
    if (!open) return
    if (trade) setForm(fromTrade(trade))
    else setForm({ ...EMPTY, tradeDate: today(), accountId: accounts[0]?.id || '' })
    setErrors({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, trade])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const preview = useMemo(() => calcPnl(form), [form])

  // Live risk / R preview using the selected account.
  const risk = useMemo(() => {
    const acc = accounts.find((a) => a.id === form.accountId)
    const t = { ...form, pnl: form.pnlManual ? Number(form.pnl) : preview }
    return { pct: calcRiskPct(t, acc), r: calcR(t) }
  }, [form, accounts, preview])

  const handleScreenshot = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadApi.upload(file)
      setForm((f) => ({ ...f, screenshotUrl: url }))
      toast('Screenshot attached')
    } catch (err) {
      toast(apiError(err, 'Upload failed'), 'error')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const validate = () => {
    const err = {}
    if (!form.tradeDate) err.tradeDate = 'Required'
    if (!form.accountId) err.accountId = 'Select an account'
    if (!form.symbol.trim()) err.symbol = 'Required'
    if (form.entryPrice === '') err.entryPrice = 'Required'
    if (form.exitPrice === '') err.exitPrice = 'Required'
    if (form.quantity === '' || Number(form.quantity) <= 0) err.quantity = 'Must be > 0'
    setErrors(err)
    return Object.keys(err).length === 0
  }

  const close = () => onClose()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const body = {
      tradeDate: form.tradeDate,
      accountId: form.accountId,
      symbol: form.symbol.trim().toUpperCase(),
      assetClass: form.assetClass,
      direction: form.direction,
      entryPrice: Number(form.entryPrice),
      exitPrice: optNum(form.exitPrice),
      quantity: Number(form.quantity),
      stopLoss: optNum(form.stopLoss),
      takeProfit: optNum(form.takeProfit),
      pnlManual: form.pnlManual,
      pnl: form.pnlManual ? optNum(form.pnl) : null,
      strategy: form.strategy || null,
      notes: form.notes || null,
      emotion: (form.emotion === 'Other' ? form.emotionCustom.trim() : form.emotion) || null,
      mood: form.mood || null,
      screenshotUrl: form.screenshotUrl || null,
      grade: form.grade || null,
      followedRules: form.followedRules,
      riskPct: form.riskPct !== ''
        ? Number(form.riskPct)
        : (risk.pct != null ? Math.round(risk.pct * 100) / 100 : null),
    }
    setBusy(true)
    try {
      const saved = isEdit ? await updateTrade(trade.id, body) : await addTrade(body)
      toast(`${isEdit ? 'Trade updated' : 'Trade added'}: ${saved.symbol} ${fmtMoney(Number(saved.pnl))}`)
      onClose()
    } catch (err) {
      toast(apiError(err, 'Could not save trade'), 'error')
    } finally {
      setBusy(false)
    }
  }

  const footer = (
    <>
      <button type="button" onClick={close} className="btn-ghost">Cancel</button>
      <button type="submit" form="add-trade-form" disabled={busy} className="btn-primary disabled:opacity-60">
        {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Save trade'}
      </button>
    </>
  )

  return (
    <Modal open={open} onClose={close} title={isEdit ? 'Edit Trade' : 'Add Trade'} footer={footer}>
      <form id="add-trade-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label}>Trade date</label>
            <DatePicker value={form.tradeDate} onChange={(v) => setForm((f) => ({ ...f, tradeDate: v }))} />
            {errors.tradeDate && <p className="mt-1 text-xs text-loss">{errors.tradeDate}</p>}
          </div>
          <div>
            <label className={label}>Account</label>
            <select value={form.accountId} onChange={set('accountId')} className={field}>
              <option value="">Select…</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.accountName}</option>
              ))}
            </select>
            {errors.accountId && <p className="mt-1 text-xs text-loss">{errors.accountId}</p>}
          </div>
          <div>
            <label className={label}>Symbol</label>
            <input
              value={form.symbol}
              onChange={(e) => setForm((f) => ({ ...f, symbol: e.target.value.toUpperCase() }))}
              placeholder="EURUSD"
              className={field}
            />
            {errors.symbol && <p className="mt-1 text-xs text-loss">{errors.symbol}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={label}>Asset class</label>
            <select value={form.assetClass} onChange={set('assetClass')} className={field}>
              <option value="FOREX">Forex</option>
              <option value="GENERIC">Generic</option>
            </select>
          </div>
          <div>
            <label className={label}>Direction</label>
            <div className="flex overflow-hidden rounded-lg border border-border">
              {['BUY', 'SELL'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, direction: d }))}
                  className={`flex-1 py-2 text-sm font-semibold transition ${
                    form.direction === d
                      ? d === 'BUY' ? 'bg-profit/15 text-profit' : 'bg-loss/15 text-loss'
                      : 'bg-base text-muted hover:text-ink'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className={label}>Quantity {form.assetClass === 'FOREX' ? '(lots)' : ''}</label>
            <input type="number" step="any" value={form.quantity} onChange={set('quantity')} placeholder="1.0" className={field} />
            {errors.quantity && <p className="mt-1 text-xs text-loss">{errors.quantity}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className={label}>Entry price</label>
            <input type="number" step="any" value={form.entryPrice} onChange={set('entryPrice')} className={field} />
            {errors.entryPrice && <p className="mt-1 text-xs text-loss">{errors.entryPrice}</p>}
          </div>
          <div>
            <label className={label}>Exit price</label>
            <input type="number" step="any" value={form.exitPrice} onChange={set('exitPrice')} className={field} />
            {errors.exitPrice && <p className="mt-1 text-xs text-loss">{errors.exitPrice}</p>}
          </div>
          <div>
            <label className={label}>Stop loss</label>
            <input type="number" step="any" value={form.stopLoss} onChange={set('stopLoss')} className={field} />
          </div>
          <div>
            <label className={label}>Take profit</label>
            <input type="number" step="any" value={form.takeProfit} onChange={set('takeProfit')} className={field} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Risk %</label>
            <input
              type="number"
              step="any"
              value={form.riskPct}
              onChange={set('riskPct')}
              placeholder={risk.pct != null ? `auto ${risk.pct.toFixed(2)}%` : 'e.g. 1'}
              className={field}
            />
            <p className="mt-1 text-xs text-muted">
              {form.riskPct !== ''
                ? 'Manual risk %'
                : risk.pct != null
                ? `Auto from stop loss & balance: ${risk.pct.toFixed(2)}%`
                : 'Add a stop loss + account size to auto-calc, or type a %'}
            </p>
          </div>
          <div>
            <label className={label}>Strategy</label>
            <input value={form.strategy} onChange={set('strategy')} placeholder="Breakout, Mean reversion…" className={field} />
          </div>
        </div>

        <div>
          <label className={label}>Notes / Journal</label>
          <textarea value={form.notes} onChange={set('notes')} rows={2} placeholder="What did you see? How did it go?" className={field} />
        </div>

        {/* Journal: grade, rules, emotion, mood, screenshot */}
        <div className="space-y-4 rounded-lg border border-border bg-base/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Trade Journal</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Grade</label>
              <div className="flex gap-1.5">
                {['A', 'B', 'C'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, grade: f.grade === g ? '' : g }))}
                    className={`h-10 flex-1 rounded-lg border text-sm font-bold transition ${
                      form.grade === g ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-base text-muted hover:text-ink'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={label}>Mood</label>
              <div className="flex gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    title={m.label}
                    onClick={() => setForm((f) => ({ ...f, mood: f.mood === m.value ? null : m.value }))}
                    className={`flex h-10 flex-1 items-center justify-center rounded-lg border text-lg transition ${
                      form.mood === m.value ? 'border-primary bg-primary-soft' : 'border-border bg-base hover:border-primary/40'
                    }`}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>Emotion</label>
              <select value={form.emotion} onChange={set('emotion')} className={field}>
                <option value="">None</option>
                {EMOTIONS.map((em) => (
                  <option key={em} value={em}>{em}</option>
                ))}
                <option value="Other">Other…</option>
              </select>
              {form.emotion === 'Other' && (
                <input value={form.emotionCustom} onChange={set('emotionCustom')} placeholder="Describe the emotion" className={`${field} mt-2`} />
              )}
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-base px-3 py-2.5 text-sm text-muted transition hover:text-ink">
                <input
                  type="checkbox"
                  checked={form.followedRules}
                  onChange={(e) => setForm((f) => ({ ...f, followedRules: e.target.checked }))}
                  className="h-4 w-4 accent-primary"
                />
                I followed my trading plan / rules
              </label>
            </div>
          </div>

          <div>
            <label className={label}>Screenshot</label>
            {form.screenshotUrl ? (
              <div className="flex items-center gap-3">
                <img src={mediaUrl(form.screenshotUrl)} alt="Trade" className="h-20 w-32 rounded-lg border border-border object-cover" />
                <button type="button" onClick={() => setForm((f) => ({ ...f, screenshotUrl: '' }))} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted transition hover:border-loss/50 hover:text-loss">
                  <Trash width={15} height={15} /> Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-base px-4 py-3 text-sm text-muted transition hover:border-primary/50 hover:text-ink">
                <Camera width={18} height={18} />
                {uploading ? 'Uploading…' : 'Upload chart screenshot'}
                <input type="file" accept="image/*" onChange={handleScreenshot} className="hidden" disabled={uploading} />
              </label>
            )}
          </div>
        </div>

        {/* P&L + live risk metrics */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-base/50 px-4 py-3">
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={form.pnlManual}
              onChange={(e) => setForm((f) => ({ ...f, pnlManual: e.target.checked }))}
              className="h-4 w-4 accent-primary"
            />
            Manual P&L override
          </label>
          <div className="flex items-center gap-4 text-sm">
            {(form.riskPct !== '' ? Number(form.riskPct) : risk.pct) != null && (
              <span className="text-muted">Risk <span className="font-bold text-ink">{(form.riskPct !== '' ? Number(form.riskPct) : risk.pct).toFixed(2)}%</span></span>
            )}
            {risk.r != null && <span className="text-muted">R <span className={`font-bold ${risk.r >= 0 ? 'text-profit' : 'text-loss'}`}>{risk.r.toFixed(2)}</span></span>}
            {form.pnlManual ? (
              <input type="number" step="any" value={form.pnl} onChange={set('pnl')} placeholder="Enter P&L" className={`${field} max-w-[160px]`} />
            ) : (
              <span className="text-muted">P&L <span className={`font-bold ${preview >= 0 ? 'text-profit' : 'text-loss'}`}>{fmtMoney(preview)}</span></span>
            )}
          </div>
        </div>
      </form>
    </Modal>
  )
}
