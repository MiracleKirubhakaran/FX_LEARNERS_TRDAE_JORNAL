import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import TradesPage from './pages/TradesPage.jsx'
import JournalPage from './pages/JournalPage.jsx'
import ReplayPage from './pages/ReplayPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import AccountsPage from './pages/AccountsPage.jsx'
import AnalyticsPage from './pages/AnalyticsPage.jsx'
import ImportExportPage from './pages/ImportExportPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="trades" element={<TradesPage />} />
        <Route path="journal" element={<JournalPage />} />
        <Route path="replay" element={<ReplayPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="accounts" element={<AccountsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="import-export" element={<ImportExportPage />} />
      </Route>
    </Routes>
  )
}
