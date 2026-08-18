import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { user, initializing } = useAuth()

  if (initializing) {
    return (
      <div className="grid min-h-screen place-items-center bg-base text-sm text-muted">
        Loading your workspace…
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}
