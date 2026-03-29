import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import { Input } from '../../components/ui'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../lib/api'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showLocationPopup, setShowLocationPopup] = useState(false)
  const [pendingDest, setPendingDest] = useState('/')

  const proceedTo = (dest: string) => {
    setShowLocationPopup(false)
    navigate(dest)
  }

  const handleEnableLocation = () => {
    localStorage.removeItem('locationDeclined')
    proceedTo(pendingDest)
  }

  const handleMaybeLater = () => {
    localStorage.setItem('locationDeclined', 'true')
    proceedTo(pendingDest)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      const { token, role, designation } = res.data
      login(token, role, designation, form.email)
      if (role === 'visitor') {
        try {
          const profileRes = await api.get('/visitor/profile', {
            headers: { Authorization: `Bearer ${token}` }
          })
          login(token, role, designation, profileRes.data.profile.name)
        } catch { /* keep email as fallback */ }
      }

      if (role === 'admin') {
        navigate('/admin/dashboard')
      } else if (role === 'staff') {
        if (designation === 'Ride Operator') navigate('/staff/ride-operator/my-ride')
        else navigate('/staff/security/verify-ticket')
      } else {
        // Visitor — show location popup once (skip if already decided)
        const alreadyDecided = localStorage.getItem('locationDeclined') !== null
        if (alreadyDecided) {
          navigate('/dashboard')
        } else {
          setPendingDest('/dashboard')
          setShowLocationPopup(true)
        }
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } }
      setError(e.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <VisitorLayout>
      <div className="max-w-md mx-auto mt-12">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-8">
          <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-2 text-center">Visitor Login</h1>
          <p className="font-nunito text-gray-500 text-center mb-8">Welcome back to Utsavia</p>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-6">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all w-full"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword
                    ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  }
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 mt-2"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="font-nunito text-sm text-gray-500 text-center mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-purple-500 font-semibold hover:underline">Register</Link>
          </p>
        </div>
      </div>

      {/* Location Permission Popup */}
      {showLocationPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
            <h2 className="font-cinzel text-xl font-bold text-gray-800 mb-3">
              📍 Enable Location Sharing
            </h2>
            <p className="font-nunito text-sm text-gray-600 mb-6 leading-relaxed">
              Utsavia tracks your zone inside the park for your safety. This helps security respond
              faster if you need help and ensures crowded zones are managed. Your location is only
              tracked while you are inside the park.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleEnableLocation}
                className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
              >
                Enable Location
              </button>
              <button
                onClick={handleMaybeLater}
                className="font-nunito font-bold text-sm bg-white border border-gray-300 text-gray-600 px-5 py-2.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
    </VisitorLayout>
  )
}
