import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin/bookings', label: 'Manage Bookings', icon: '🎟️' },
  { to: '/admin/rides', label: 'Manage Rides', icon: '🎢' },
  { to: '/admin/visitors', label: 'Manage Visitors', icon: '👥' },
  { to: '/admin/staff', label: 'Manage Staff', icon: '👷' },
  { to: '/admin/billing', label: 'Billing & Payments', icon: '💳' },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: '📈' },
  { to: '/admin/alerts', label: 'Zone Alerts', icon: '🚨' },
  { to: '/admin/live-map', label: 'Live Visitor Map', icon: '📍' },
  { to: '/admin/settings', label: 'Settings', icon: '⚙️' },
]

export default function AdminSidebar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 font-nunito text-sm font-semibold rounded-lg transition-all ${
      isActive
        ? 'bg-cyan-50 text-cyan-700 border-l-4 border-cyan-400 pl-3'
        : 'text-gray-600 hover:bg-gray-50 hover:text-cyan-600'
    }`

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-gray-100 py-6 px-3">
      <nav className="space-y-1">
        {LINKS.map(link => (
          <NavLink key={link.to} to={link.to} className={linkClass}>
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
