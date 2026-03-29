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

const NOTIFICATION_ITEMS = [
  {
    key: 'bookingConfirmations',
    label: 'Booking Confirmations',
    description: 'Receive alerts when your ride is successfully booked.',
    defaultOn: true,
  },
  {
    key: 'rideStatusUpdates',
    label: 'Ride Status Updates',
    description: 'Real-time tracking and estimated arrival times.',
    defaultOn: true,
  },
  {
    key: 'promotionalOffers',
    label: 'Promotional Offers',
    description: 'Special discounts and new attraction announcements.',
    defaultOn: false,
  },
  {
    key: 'emailNotifications',
    label: 'Email Notifications',
    description: 'Weekly summaries and account activity logs.',
    defaultOn: true,
  },
]

export default function SettingsNotificationsPage() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFICATION_ITEMS.map(item => [item.key, item.defaultOn]))
  )
  const [saved, setSaved] = useState(false)

  const toggle = (key: string) => {
    setPrefs(p => ({ ...p, [key]: !p[key] }))
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <VisitorLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      <SettingsTabs />

      <div className="max-w-2xl space-y-6">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
          <h2 className="font-cinzel text-lg font-bold text-gray-800 mb-5">Notification Preferences</h2>
          <div className="space-y-0">
            {NOTIFICATION_ITEMS.map((item, i) => (
              <div
                key={item.key}
                className={`flex items-center justify-between py-4 ${
                  i < NOTIFICATION_ITEMS.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div className="flex-1 pr-6">
                  <p className="font-nunito font-semibold text-sm text-gray-800">{item.label}</p>
                  <p className="font-nunito text-xs text-gray-500 mt-0.5">{item.description}</p>
                </div>
                <button
                  onClick={() => toggle(item.key)}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none flex-shrink-0 ${
                    prefs[item.key] ? 'bg-purple-500' : 'bg-gray-300'
                  }`}
                  aria-checked={prefs[item.key]}
                  role="switch"
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                      prefs[item.key] ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            className="font-nunito font-bold text-sm text-white px-6 py-2.5 rounded-xl transition-all duration-200 hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)' }}
          >
            Save Preferences
          </button>
          {saved && (
            <span className="font-nunito text-sm text-green-600 font-semibold">
              ✅ Preferences saved
            </span>
          )}
        </div>
      </div>
    </VisitorLayout>
  )
}
