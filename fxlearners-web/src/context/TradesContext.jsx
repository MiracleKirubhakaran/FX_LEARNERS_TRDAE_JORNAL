import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { accountApi } from '../api/accountApi.js'
import { tradeApi } from '../api/tradeApi.js'
import { computeStats } from '../lib/stats.js'
import { riskPct as computeRiskPct, returnPct, rMultiple } from '../lib/metrics.js'
import AddTradeModal from '../components/dashboard/AddTradeModal.jsx'

const TradesContext = createContext(null)

export function useTrades() {
  return useContext(TradesContext)
}

/**
 * Single source of truth for the dashboard. Trades come from the API and are:
 *  - enriched with account name + risk %, return %, and R multiple,
 *  - filtered by the currently selected account (top-bar switcher).
 * Accounts are enriched with a live current balance (initial + realized P&L).
 */
export function TradesProvider({ children }) {
  const [allTrades, setAllTrades] = useState([])
  const [rawAccounts, setRawAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedAccountId, setSelectedAccountId] = useState('') // '' = all accounts
  const [includePractice, setIncludePractice] = useState(false) // include REPLAY/BACKTEST trades
  const [isAddOpen, setAddOpen] = useState(false)
  const [editingTrade, setEditingTrade] = useState(null)

  const refreshAccounts = async () => setRawAccounts(await accountApi.list())
  const refreshTrades = async () => setAllTrades(await tradeApi.search())

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const [acc, trd] = await Promise.all([accountApi.list(), tradeApi.search()])
        if (active) { setRawAccounts(acc); setAllTrades(trd) }
      } catch {
        /* handled by interceptor */
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [])

  const accountsById = useMemo(
    () => Object.fromEntries(rawAccounts.map((a) => [a.id, a])),
    [rawAccounts],
  )

  // Accounts enriched with net P&L and current balance.
  const accounts = useMemo(
    () => rawAccounts.map((a) => {
      const net = allTrades.filter((t) => t.accountId === a.id).reduce((s, t) => s + Number(t.pnl), 0)
      const currentBalance = a.accountSize != null ? Number(a.accountSize) + net : null
      return { ...a, netPnl: net, currentBalance }
    }),
    [rawAccounts, allTrades],
  )

  const isPractice = (t) => t.source === 'REPLAY' || t.source === 'BACKTEST'

  // Raw (unenriched) trades filtered by selected account + practice toggle — used for KPI math.
  const rawFiltered = useMemo(
    () => allTrades
      .filter((t) => (selectedAccountId ? t.accountId === selectedAccountId : true))
      .filter((t) => includePractice || !isPractice(t)),
    [allTrades, selectedAccountId, includePractice],
  )

  // Display trades: filtered + enriched with account name and per-trade metrics.
  const trades = useMemo(
    () => rawFiltered.map((t) => {
      const acc = accountsById[t.accountId]
      return {
        ...t,
        accountName: acc?.accountName || '—',
        // Prefer the value stored with the trade (manual or auto snapshot); fall back to live compute.
        riskPct: t.riskPct != null ? t.riskPct : computeRiskPct(t, acc),
        returnPct: returnPct(t, acc),
        rMultiple: rMultiple(t),
      }
    }),
    [rawFiltered, accountsById],
  )

  const stats = useMemo(() => computeStats(rawFiltered), [rawFiltered])

  const value = {
    trades,
    accounts,
    stats,
    loading,
    selectedAccountId,
    setSelectedAccountId,
    selectedAccount: accounts.find((a) => a.id === selectedAccountId) || null,
    includePractice,
    setIncludePractice,
    refreshTrades,

    openAddTrade: () => { setEditingTrade(null); setAddOpen(true) },
    openEditTrade: (trade) => { setEditingTrade(trade); setAddOpen(true) },

    addTrade: async (body) => {
      const created = await tradeApi.create(body)
      await refreshTrades()
      return created
    },
    updateTrade: async (id, body) => {
      const updated = await tradeApi.update(id, body)
      await refreshTrades()
      return updated
    },
    deleteTrade: async (id) => {
      await tradeApi.remove(id)
      await refreshTrades()
    },
    addAccount: async (body) => {
      const created = await accountApi.create(body)
      await refreshAccounts()
      return created
    },
    updateAccount: async (id, body) => {
      const updated = await accountApi.update(id, body)
      await refreshAccounts()
      return updated
    },
    importTrades: async (accountId, file) => {
      const count = await tradeApi.importCsv(accountId, file)
      await refreshTrades()
      return count
    },
  }

  return (
    <TradesContext.Provider value={value}>
      {children}
      <AddTradeModal open={isAddOpen} trade={editingTrade} onClose={() => setAddOpen(false)} />
    </TradesContext.Provider>
  )
}
