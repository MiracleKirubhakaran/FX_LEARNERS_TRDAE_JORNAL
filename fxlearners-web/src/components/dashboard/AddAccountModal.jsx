import { useEffect, useState } from 'react'
import Modal from '../ui/Modal.jsx'
import { useToast } from '../ui/Toast.jsx'
import { useTrades } from '../../context/TradesContext.jsx'
import { apiError } from '../../api/client.js'

const EMPTY = { accountName: '', accountType: 'PERSONAL', propFirmName: '', broker: '', baseCurrency: 'USD', accountSize: '' }
const label = 'mb-1 block text-xs font-medium text-muted'
const field =
  'w-full rounded-lg border border-border bg-base px-3 py-2 text-sm text-ink outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/30 placeholder:text-muted/60'

/** Create or edit an account. Pass `account` to edit; omit it to create. */
export default function AddAccountModal({ open, onClose, account = null }) {
  const { addAccount, updateAccount } = useTrades()
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const isEdit = Boolean(account)

  useEffect(() => {
    if (open) {
      setForm(
        account
          ? {
              accountName: account.accountName || '',
              accountType: account.accountType || 'PERSONAL',
              propFirmName: account.propFirmName || '',
              broker: account.broker || '',
              baseCurrency: account.baseCurrency || 'USD',
              accountSize: account.accountSize ?? '',
            }
          : EMPTY,
      )
      setError('')
    }
  }, [open, account])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.accountName.trim()) {
      setError('Account name is required')
      return
    }
    const body = {
      accountName: form.accountName.trim(),
      accountType: form.accountType,
      propFirmName: form.accountType === 'PROP_FIRM' ? form.propFirmName : null,
      broker: form.broker || null,
      baseCurrency: form.baseCurrency || 'USD',
      accountSize: form.accountSize === '' ? null : Number(form.accountSize),
    }
    setBusy(true)
    try {
      if (isEdit) {
        await updateAccount(account.id, body)
        toast(`Account "${body.accountName}" updated`)
      } else {
        await addAccount(body)
        toast(`Account "${body.accountName}" created`)
      }
      onClose()
    } catch (err) {
      setError(apiError(err, 'Could not save account'))
    } finally {
      setBusy(false)
    }
  }

  const footer = (
    <>
      <button type="button" onClick={onClose} className="btn-ghost">
        Cancel
      </button>
      <button type="submit" form="account-form" disabled={busy} className="btn-primary disabled:opacity-60">
        {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create account'}
      </button>
    </>
  )

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit Account' : 'Add Account'} footer={footer} maxWidth="max-w-lg">
      <form id="account-form" onSubmit={submit} className="space-y-4">
        <div>
          <label className={label}>Account name</label>
          <input value={form.accountName} onChange={set('accountName')} placeholder="Personal, MFF Evaluation…" className={field} />
          {error && <p className="mt-1 text-xs text-loss">{error}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={label}>Type</label>
            <select value={form.accountType} onChange={set('accountType')} className={field}>
              <option value="PERSONAL">Personal</option>
              <option value="PROP_FIRM">Prop Firm</option>
            </select>
          </div>
          <div>
            <label className={label}>Account size</label>
            <input
              type="number"
              step="any"
              value={form.accountSize}
              onChange={set('accountSize')}
              placeholder="e.g. 100000"
              className={field}
            />
          </div>
          <div>
            <label className={label}>Prop firm</label>
            <input
              value={form.propFirmName}
              onChange={set('propFirmName')}
              disabled={form.accountType !== 'PROP_FIRM'}
              placeholder="FTMO, MFF…"
              className={`${field} disabled:opacity-40`}
            />
          </div>
          <div>
            <label className={label}>Broker</label>
            <input value={form.broker} onChange={set('broker')} placeholder="IC Markets…" className={field} />
          </div>
          <div>
            <label className={label}>Base currency</label>
            <input value={form.baseCurrency} onChange={set('baseCurrency')} className={field} />
          </div>
        </div>
      </form>
    </Modal>
  )
}
