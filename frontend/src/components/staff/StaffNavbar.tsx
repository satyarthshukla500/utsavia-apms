import { useAuth } from '../../contexts/AuthContext'

export default function StaffNavbar() {
  const { user } = useAuth()

  return (
    <nav className="bg-white border-b-2 border-teal-500 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left */}
          <div className="flex items-center gap-3">
            <span className="font-cinzel text-xl font-bold text-gray-800">UTSAVIA</span>
            <span className="font-nunito text-sm text-gray-400 font-medium">Staff Portal</span>
          </div>

          {/* Center: Role Badge */}
          <div className="hidden md:flex">
            <span className="font-nunito text-sm font-bold bg-teal-500 text-white px-4 py-1.5 rounded-full">
              {user?.designation || 'Staff'}
            </span>
          </div>

          {/* Right: Staff Name */}
          <div className="font-nunito text-sm font-semibold text-gray-700">
            {user?.name || 'Staff Member'}
          </div>
        </div>
      </div>
    </nav>
  )
}
