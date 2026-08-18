import TradingCalendar from '../components/dashboard/TradingCalendar.jsx'

export default function CalendarPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Trading Calendar</h2>
        <p className="text-sm text-muted">Daily and weekly P&L at a glance. Use ◀ ▶ to change month.</p>
      </div>
      <TradingCalendar />
    </div>
  )
}
