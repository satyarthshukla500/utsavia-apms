import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'

const TABS = [
  { to: '/settings/account', label: 'Account' },
  { to: '/settings/security', label: 'Security' },
  { to: '/settings/notifications', label: 'Notifications' },
  { to: '/settings/privacy', label: 'Privacy' },
]

function SettingsTabs() {
  const { pathname } = useLocation()
  return (
    <div className="flex gap-1 border-b border-gray-200 mb-8">
      {TABS.map(tab => (
        <Link
          key={tab.to}
          to={tab.to}
          className={`font-nunito text-sm font-semibold px-4 py-2.5 border-b-2 transition-colors ${
            pathname === tab.to
              ? 'border-purple-500 text-purple-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  )
}

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none flex-shrink-0 ${on ? 'bg-purple-500' : 'bg-gray-300'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${on ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  )
}

export default function SettingsAccountPage() {
  const [passwords, setPasswords] = useState({ current: '', newPw: '', confirm: '' })
  const [pwSuccess, setPwSuccess] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  const [notifs, setNotifs] = useState({
    bookingConfirmations: true,
    rideStatusUpdates: true,
    promotionalOffers: false,
    emailNotifications: true,
  })
  const [notifSaved, setNotifSaved] = useState(false)

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault()
    setPwError('')
    if (!passwords.current) { setPwError('Current password is required'); return }
    if (passwords.newPw.length < 6) { setPwError('New password must be at least 6 characters'); return }
    if (passwords.newPw !== passwords.confirm) { setPwError('Passwords do not match'); return }
    setPwSaving(true)
    // Simulate save — wire to real API when password change endpoint is added
    setTimeout(() => {
      setPwSaving(false)
      setPwSuccess(true)
      setPasswords({ current: '', newPw: '', confirm: '' })
      setTimeout(() => setPwSuccess(false), 3000)
    }, 800)
  }

  const toggleNotif = (key: keyof typeof notifs) => {
    setNotifs(n => ({ ...n, [key]: !n[key] }))
    setNotifSaved(true)
    setTimeout(() => setNotifSaved(false), 2000)
  }

  const handleDeleteAccount = () => {
    if (confirm('Are you absolutely sure? This cannot be undone.')) {
      alert('Account deletion requested. Please contact support to complete this process.')
    }
  }

  return (
    <VisitorLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      <SettingsTabs />

      <div className="max-w-2xl space-y-6">

        {/* Change Password */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
          <h2 className="font-cinzel text-lg font-bold text-gray-800 mb-5">Change Password</h2>
          {pwSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-700 font-nunito text-sm rounded-lg px-4 py-3 mb-4">
              Password updated successfully!
            </div>
          )}
          {pwError && (
            <div className="bg-red-50 border border-red-200 text-red-600 font-nunito text-sm rounded-lg px-4 py-3 mb-4">
              {pwError}
            </div>
          )}
          <form onSubmit={handlePasswordSave} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Current Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={passwords.current}
                onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">New Password</label>
              <input
                type="password"
                placeholder="Min. 6 characters"
                value={passwords.newPw}
                onChange={e => setPasswords(p => ({ ...p, newPw: e.target.value }))}
                className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-nunito text-sm font-semibold text-gray-700">Confirm New Password</label>
              <input
                type="password"
                placeholder="Re-enter new password"
                value={passwords.confirm}
                onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                className="font-nunito border border-gray-300 rounded-lg px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition-all"
              />
            </div>
            <button
              type="submit"
              disabled={pwSaving}
              className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 mt-1"
            >
              {pwSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-cinzel text-lg font-bold text-gray-800">Notification Preferences</h2>
            {notifSaved && <span className="font-nunito text-xs text-green-600 font-semibold">Saved ✓</span>}
          </div>
          <div className="space-y-4">
            {[
              { key: 'bookingConfirmations' as const, label: 'Booking Confirmations', desc: 'Instant updates on your ride bookings' },
              { key: 'rideStatusUpdates' as const, label: 'Ride Status Updates', desc: 'Live tracking and arrival alerts' },
              { key: 'promotionalOffers' as const, label: 'Promotional Offers', desc: 'Seasonal discounts and event early-access' },
              { key: 'emailNotifications' as const, label: 'Email Notifications', desc: 'Weekly digest and security alerts' },
            ].map(item => (
              <div key={item.key} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-nunito font-semibold text-sm text-gray-800">{item.label}</p>
                  <p className="font-nunito text-xs text-gray-500 mt-0.5">{item.desc}</p>
                </div>
                <Toggle on={notifs[item.key]} onToggle={() => toggleNotif(item.key)} />
              </div>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <h2 className="font-cinzel text-lg font-bold text-red-700 mb-2">Danger Zone</h2>
          <p className="font-nunito text-sm text-red-600 mb-5">
            This action cannot be undone. All your ride history and membership perks will be permanently lost.
          </p>
          <button
            onClick={handleDeleteAccount}
            className="font-nunito font-bold text-sm bg-white border border-red-400 text-red-600 px-5 py-2.5 rounded-lg hover:bg-red-100 transition-colors"
          >
            Delete Account
          </button>
        </div>

      </div>
    </VisitorLayout>
  )
}
