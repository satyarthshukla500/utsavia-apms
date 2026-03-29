import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function AdminNavbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="bg-white border-b-2 border-cyan-400 sticky top-0 z-50">
      <div className="max-w-full px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <span className="font-cinzel text-xl font-bold text-gray-800">UTSAVIA</span>
            <span className="font-cinzel text-sm text-cyan-500 font-semibold">Admin Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-nunito text-sm font-semibold text-gray-700">{user?.name || 'Admin'}</span>
            <button
              onClick={() => { logout(); navigate('/admin/login') }}
              className="font-nunito text-sm font-semibold border border-cyan-400 text-cyan-600 px-4 py-1.5 rounded-lg hover:bg-cyan-50 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
