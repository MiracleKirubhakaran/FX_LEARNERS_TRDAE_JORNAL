import { useEffect, useRef, useState } from 'react'
import { useTrades } from '../context/TradesContext.jsx'
import { useToast } from '../components/ui/Toast.jsx'
import { tradeApi } from '../api/tradeApi.js'
import { apiError } from '../api/client.js'
import { downloadFile } from '../lib/csv.js'
import { Upload, FileExport } from '../components/icons.jsx'

// Column order the backend importer understands (accountId is set from the selector).
const TEMPLATE_COLUMNS = [
  'tradeDate', 'symbol', 'assetClass', 'direction', 'entryPrice',
  'exitPrice', 'quantity', 'stopLoss', 'takeProfit', 'pnl', 'strategy', 'notes',
]

export default function ImportExportPage() {
  const { trades, accounts, importTrades } = useTrades()
  const toast = useToast()
  const fileRef = useRef(null)
  const [accountId, setAccountId] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!accountId && accounts.length) setAccountId(accounts[0].id)
  }, [accounts, accountId])

  const runExport = async (format) => {
    try {
      await tradeApi.download(format)
      toast(`Exported ${trades.length} trades to ${format.toUpperCase()}`)
    } catch (err) {
      toast(apiError(err, 'Export failed'), 'error')
    }
  }

  const downloadTemplate = () => {
    downloadFile('fxlearners-import-template.csv', `${TEMPLATE_COLUMNS.join(',')}\n`, 'text/csv;charset=utf-8')
    toast('Template downloaded')
  }

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!accountId) {
      toast('Select an account to import into first', 'error')
      e.target.value = ''
      return
    }
    setBusy(true)
    try {
      const count = await importTrades(accountId, file)
      toast(`Imported ${count} trades from ${file.name}`)
    } catch (err) {
      toast(apiError(err, 'Import failed'), 'error')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  const selectClass =
    'rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink outline-none focus:border-primary/60'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Import / Export</h2>
        <p className="text-sm text-muted">Move your trade history in and out of FX Learners</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Import */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Upload width={22} height={22} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-ink">Import from CSV</h3>
          <p className="mt-2 text-sm text-muted">
            Upload a CSV matching the template. Rows are validated server-side and P&L is
            recomputed automatically.
          </p>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-muted">Import into account</label>
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className={selectClass}>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.accountName}
                </option>
              ))}
            </select>
          </div>

          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" />
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => fileRef.current?.click()} disabled={busy} className="btn-primary disabled:opacity-60">
              {busy ? 'Importing…' : 'Choose CSV file'}
            </button>
            <button onClick={downloadTemplate} className="btn-ghost">
              Download template
            </button>
          </div>
        </div>

        {/* Export */}
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <FileExport width={22} height={22} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-ink">Export your trades</h3>
          <p className="mt-2 text-sm text-muted">
            Download all {trades.length} trades for backups, taxes, or deeper analysis.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => runExport('csv')} className="btn-primary">Export CSV</button>
            <button onClick={() => runExport('xlsx')} className="btn-ghost">Export Excel (.xlsx)</button>
            <button onClick={() => runExport('xml')} className="btn-ghost">Export XML</button>
          </div>
        </div>
      </div>
    </div>
  )
}
