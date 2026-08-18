import { Outlet } from 'react-router-dom'
import { ToastProvider } from '../components/ui/Toast.jsx'
import { TradesProvider } from '../context/TradesContext.jsx'
import Sidebar from '../components/dashboard/Sidebar.jsx'
import Topbar from '../components/dashboard/Topbar.jsx'

export default function DashboardLayout() {
  return (
    <ToastProvider>
      <TradesProvider>
        <div className="min-h-screen bg-base">
          <Sidebar />
          <div className="lg:pl-64">
            <Topbar />
            <main className="p-6">
              <Outlet />
            </main>
          </div>
        </div>
      </TradesProvider>
    </ToastProvider>
  )
}
