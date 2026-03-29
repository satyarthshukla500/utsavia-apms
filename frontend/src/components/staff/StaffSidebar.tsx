import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const RIDE_OPERATOR_LINKS = [
  { to: '/staff/ride-operator/my-ride', label: 'My Ride', icon: '🎢' },
  { to: '/staff/ride-operator/slots', label: "Today's Slots", icon: '📅' },
  { to: '/staff/ride-operator/checkin', label: 'Check-in', icon: '✅' },
  { to: '/staff/ride-operator/zone', label: 'My Zone', icon: '📍' },
]

const SECURITY_LINKS = [
  { to: '/staff/security/verify-ticket', label: 'Verify Ticket', icon: '🎟️' },
  { to: '/staff/security/zone', label: 'My Zone', icon: '📍' },
  { to: '/staff/security/alerts', label: 'Alerts', icon: '🚨' },
  { to: '/staff/security/reports', label: 'Reports', icon: '📋' },
]

export default function StaffSidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = user?.designation === 'Ride Operator' ? RIDE_OPERATOR_LINKS : SECURITY_LINKS

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 font-nunito text-sm font-semibold rounded-lg transition-all ${
      isActive
        ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-500 pl-3'
        : 'text-gray-600 hover:bg-gray-50 hover:text-teal-600'
    }`

  return (
    <aside className="w-56 min-h-screen bg-white border-r border-gray-100 flex flex-col py-6 px-3">
      <nav className="flex-1 space-y-1">
        {links.map(link => (
          <NavLink key={link.to} to={link.to} className={linkClass}>
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <button
        onClick={() => { logout(); navigate('/staff/login') }}
        className="font-nunito text-sm font-semibold text-gray-500 hover:text-red-500 transition-colors px-4 py-2 text-left"
      >
        Logout
      </button>
    </aside>
  )
}
