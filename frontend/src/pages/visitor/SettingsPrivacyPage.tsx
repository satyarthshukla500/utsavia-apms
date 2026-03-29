import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import VisitorLayout from '../../components/visitor/VisitorLayout'
import api from '../../lib/api'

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

export default function SettingsPrivacyPage() {
  const [locationEnabled, setLocationEnabled] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleToggle = () => {
    if (locationEnabled) {
      // Trying to turn OFF — show warning modal
      setShowModal(true)
    } else {
      // Turning back ON
      enableLocation()
    }
  }

  const enableLocation = async () => {
    setSaving(true)
    try {
      await api.put('/visitor/location', { location_status: 'active' })
      setLocationEnabled(true)
    } finally {
      setSaving(false)
    }
  }

  const disableLocation = async () => {
    setSaving(true)
    try {
      await api.put('/visitor/location', { location_status: 'off' })
      setLocationEnabled(false)
    } finally {
      setSaving(false)
      setShowModal(false)
    }
  }

  return (
    <VisitorLayout>
      <h1 className="font-cinzel text-3xl font-bold text-gray-800 mb-6">Settings</h1>
      <SettingsTabs />

      <div className="max-w-lg space-y-6">
        {/* Info banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 flex gap-3">
          <span className="text-xl flex-shrink-0">📍</span>
          <p className="font-nunito text-sm text-blue-700">
            Location sharing is required while inside Utsavia for your safety and security.
            Our team monitors zones to prevent crowding and ensure all visitors are accounted for.
          </p>
        </div>

        {/* Location sharing toggle */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-nunito font-semibold text-gray-800">Location Sharing</p>
              <p className="font-nunito text-sm text-gray-500 mt-0.5">
                Allow Utsavia to track your zone inside the park for safety alerts
              </p>
              {!locationEnabled && (
                <p className="font-nunito text-xs text-red-500 mt-1">
                  ⚠️ Security staff have been alerted that your location is off
                </p>
              )}
            </div>
            <button
              onClick={handleToggle}
              disabled={saving}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none flex-shrink-0 ${
                locationEnabled ? 'bg-purple-500' : 'bg-gray-300'
              }`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                locationEnabled ? 'translate-x-6' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
            <h2 className="font-cinzel text-xl font-bold text-gray-800 mb-3">
              Turn Off Location Sharing?
            </h2>
            <p className="font-nunito text-sm text-gray-600 mb-6 leading-relaxed">
              Utsavia uses your location to keep you safe inside the park. If your location is
              turned off, security staff will be alerted and may approach you for verification.
              Are you sure you want to turn it off?
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="font-nunito font-bold text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
              >
                Keep Location On
              </button>
              <button
                onClick={disableLocation}
                className="font-nunito font-bold text-sm bg-white border border-red-400 text-red-600 px-5 py-2.5 rounded-lg hover:bg-red-50 transition-colors"
              >
                Turn Off Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </VisitorLayout>
  )
}
