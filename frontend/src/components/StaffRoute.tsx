import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface Props {
  children: React.ReactNode
  designation: string
}

export default function StaffRoute({ children, designation }: Props) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/staff/login" replace />
  if (user.role !== 'staff' || user.designation !== designation) return <Navigate to="/staff/login" replace />
  return <>{children}</>
}
