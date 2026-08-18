import BalanceCards from '../components/dashboard/BalanceCards.jsx'
import StatsRow from '../components/dashboard/StatsRow.jsx'
import EquityCurveCard from '../components/dashboard/EquityCurveCard.jsx'
import WinLossCard from '../components/dashboard/WinLossCard.jsx'
import TradingCalendar from '../components/dashboard/TradingCalendar.jsx'
import RecentTrades from '../components/dashboard/RecentTrades.jsx'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <BalanceCards />
      <StatsRow />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EquityCurveCard />
        </div>
        <WinLossCard />
      </div>
      <TradingCalendar />
      <RecentTrades />
    </div>
  )
}
