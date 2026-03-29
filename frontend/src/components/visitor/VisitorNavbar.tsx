import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function VisitorNavbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-nunito text-sm font-semibold transition-colors ${
      isActive
        ? 'text-purple-500 border-b-2 border-purple-500 pb-0.5'
        : 'text-gray-600 hover:text-purple-500'
    }`

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo */}
          <Link to="/" className="font-cinzel text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
            UTSAVIA
          </Link>

          {/* Center: Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/rides" className={navLinkClass}>Rides</NavLink>
            {user?.role === 'visitor' && (
              <>
                <NavLink to="/booking" className={navLinkClass}>Book</NavLink>
                <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                <NavLink to="/tickets" className={navLinkClass}>Tickets</NavLink>
                <NavLink to="/profile" className={navLinkClass}>My Account</NavLink>
              </>
            )}
          </div>

          {/* Right: Auth */}
          <div className="flex items-center gap-3">
            {user?.role === 'visitor' ? (
              <>
                <div className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-cinzel font-bold text-sm">
                  {user.name ? user.name[0].toUpperCase() : 'V'}
                </div>
                <button
                  onClick={handleLogout}
                  className="font-nunito text-sm font-semibold text-gray-600 hover:text-red-500 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="font-nunito text-sm font-semibold text-gray-600 hover:text-purple-500 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="font-nunito text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
