import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function VisitorRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'visitor') return <Navigate to="/login" replace />
  return <>{children}</>
}
