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

const LOGIN_HISTORY = [
  { device: 'Chrome on Windows', location: 'Mumbai, India', time: 'Today 10:30 AM', success: true },
  { device: 'Mobile Safari', location: 'New Delhi, India', time: '2 days ago', success: true },
  { device: 'Unknown device', location: 'Unknown', time: '3 days ago', success: false },
]

export default function SettingsSecurityPage() {
  const [twoFAEnabled, setTwoFAEnabled] = useState(false)
  const [sessions, setSessions] = useState([
    { id: 1, device: 'Chrome on Windows', info: 'Current Session', current: true },
    { id: 2, device: 'Mobile Safari', info: 'Last active 2 days ago', current: false },
  ])

  const revokeSession = (id: number) => {
    setSessions(s => s.filter(sess => sess.id !== id))
  }

  return (
    <VisitorLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      <SettingsTabs />

      <div className="max-w-2xl space-y-6">

        {/* Two-Factor Authentication */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h2 className="font-cinzel text-lg font-bold text-gray-800 mb-1">
                Two-Factor Authentication
              </h2>
              <p className="font-nunito text-sm text-gray-500">
                Add an extra layer of security by requiring a code from your phone.
              </p>
            </div>
            {/* Toggle */}
            <button
              onClick={() => setTwoFAEnabled(v => !v)}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none flex-shrink-0 mt-1 ${
                twoFAEnabled ? 'bg-purple-500' : 'bg-gray-300'
              }`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                twoFAEnabled ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>
          {!twoFAEnabled && (
            <button className="mt-4 font-nunito font-bold text-sm bg-teal-500 text-white px-5 py-2 rounded-lg hover:bg-teal-600 transition-colors">
              Enable 2FA
            </button>
          )}
          {twoFAEnabled && (
            <p className="mt-3 font-nunito text-xs text-green-600 font-semibold">
              ✅ Two-factor authentication is enabled
            </p>
          )}
        </div>

        {/* Active Sessions */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
          <h2 className="font-cinzel text-lg font-bold text-gray-800 mb-5">Active Sessions</h2>
          <div className="space-y-3">
            {sessions.map(sess => (
              <div key={sess.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center text-lg">
                    {sess.device.includes('Chrome') ? '🖥️' : '📱'}
                  </div>
                  <div>
                    <p className="font-nunito font-semibold text-sm text-gray-800">{sess.device}</p>
                    <p className={`font-nunito text-xs ${sess.current ? 'text-green-600 font-semibold' : 'text-gray-400'}`}>
                      {sess.info}
                    </p>
                  </div>
                </div>
                {sess.current ? (
                  <span className="font-nunito text-xs font-bold bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full">
                    ACTIVE
                  </span>
                ) : (
                  <button
                    onClick={() => revokeSession(sess.id)}
                    className="font-nunito text-xs font-bold text-red-500 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    REVOKE
                  </button>
                )}
              </div>
            ))}
            {sessions.length === 1 && (
              <p className="font-nunito text-xs text-gray-400 pt-1">No other active sessions.</p>
            )}
          </div>
        </div>

        {/* Login History */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-cinzel text-lg font-bold text-gray-800">Login History</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-purple-50 border-b border-purple-100">
                {['Device / Browser', 'Location', 'Time', 'Status'].map(h => (
                  <th key={h} className="font-cinzel text-xs font-bold text-purple-700 text-left px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LOGIN_HISTORY.map((row, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="font-nunito text-sm font-semibold text-gray-800 px-5 py-3">{row.device}</td>
                  <td className="font-nunito text-sm text-gray-600 px-5 py-3">{row.location}</td>
                  <td className="font-nunito text-sm text-gray-500 px-5 py-3">{row.time}</td>
                  <td className="px-5 py-3">
                    <span className={`font-nunito text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      row.success
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {row.success ? 'Success' : 'Failed'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </VisitorLayout>
  )
}
