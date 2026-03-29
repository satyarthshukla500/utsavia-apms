import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'

// Visitor Portal pages
import HomePage from './pages/visitor/HomePage'
import LoginPage from './pages/visitor/LoginPage'
import RegisterPage from './pages/visitor/RegisterPage'
import RidesPage from './pages/visitor/RidesPage'
import BookingPage from './pages/visitor/BookingPage'
import BookingConfirmedPage from './pages/visitor/BookingConfirmedPage'
import DashboardPage from './pages/visitor/DashboardPage'
import TicketsPage from './pages/visitor/TicketsPage'
import ProfilePage from './pages/visitor/ProfilePage'
import SettingsAccountPage from './pages/visitor/SettingsAccountPage'
import SettingsSecurityPage from './pages/visitor/SettingsSecurityPage'
import SettingsNotificationsPage from './pages/visitor/SettingsNotificationsPage'
import SettingsPrivacyPage from './pages/visitor/SettingsPrivacyPage'
import SupportPage from './pages/visitor/SupportPage'

// Staff Portal pages
import StaffLoginPage from './pages/staff/StaffLoginPage'
import MyRidePage from './pages/staff/MyRidePage'
import TodaysSlotsPage from './pages/staff/TodaysSlotsPage'
import CheckinPage from './pages/staff/CheckinPage'
import RideOperatorZonePage from './pages/staff/RideOperatorZonePage'
import VerifyTicketPage from './pages/staff/VerifyTicketPage'
import SecurityZonePage from './pages/staff/SecurityZonePage'
import AlertsPage from './pages/staff/AlertsPage'
import ReportsPage from './pages/staff/ReportsPage'

// Admin Portal pages
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import ManageRidesPage from './pages/admin/ManageRidesPage'
import ManageStaffPage from './pages/admin/ManageStaffPage'
import ManageVisitorsPage from './pages/admin/ManageVisitorsPage'
import ManageBookingsPage from './pages/admin/ManageBookingsPage'
import BillingPage from './pages/admin/BillingPage'
import AdminReportsPage from './pages/admin/AdminReportsPage'
import ZoneAlertsPage from './pages/admin/ZoneAlertsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import LiveMapPage from './pages/admin/LiveMapPage'

import VisitorRoute from './components/VisitorRoute'
import StaffRoute from './components/StaffRoute'
import AdminRoute from './components/AdminRoute'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Visitor Portal */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/rides" element={<RidesPage />} />
        <Route path="/booking" element={<VisitorRoute><BookingPage /></VisitorRoute>} />
        <Route path="/booking-confirmed" element={<VisitorRoute><BookingConfirmedPage /></VisitorRoute>} />
        <Route path="/dashboard" element={<VisitorRoute><DashboardPage /></VisitorRoute>} />
        <Route path="/tickets" element={<VisitorRoute><TicketsPage /></VisitorRoute>} />
        <Route path="/profile" element={<VisitorRoute><ProfilePage /></VisitorRoute>} />
        <Route path="/settings/account" element={<VisitorRoute><SettingsAccountPage /></VisitorRoute>} />
        <Route path="/settings/security" element={<VisitorRoute><SettingsSecurityPage /></VisitorRoute>} />
        <Route path="/settings/notifications" element={<VisitorRoute><SettingsNotificationsPage /></VisitorRoute>} />
        <Route path="/settings/privacy" element={<VisitorRoute><SettingsPrivacyPage /></VisitorRoute>} />
        <Route path="/support" element={<VisitorRoute><SupportPage /></VisitorRoute>} />

        {/* Staff Portal */}
        <Route path="/staff/login" element={<StaffLoginPage />} />
        <Route path="/staff/ride-operator/my-ride" element={<StaffRoute designation="Ride Operator"><MyRidePage /></StaffRoute>} />
        <Route path="/staff/ride-operator/slots" element={<StaffRoute designation="Ride Operator"><TodaysSlotsPage /></StaffRoute>} />
        <Route path="/staff/ride-operator/checkin" element={<StaffRoute designation="Ride Operator"><CheckinPage /></StaffRoute>} />
        <Route path="/staff/ride-operator/zone" element={<StaffRoute designation="Ride Operator"><RideOperatorZonePage /></StaffRoute>} />
        <Route path="/staff/security/verify-ticket" element={<StaffRoute designation="Security Staff"><VerifyTicketPage /></StaffRoute>} />
        <Route path="/staff/security/zone" element={<StaffRoute designation="Security Staff"><SecurityZonePage /></StaffRoute>} />
        <Route path="/staff/security/alerts" element={<StaffRoute designation="Security Staff"><AlertsPage /></StaffRoute>} />
        <Route path="/staff/security/reports" element={<StaffRoute designation="Security Staff"><ReportsPage /></StaffRoute>} />

        {/* Admin Portal */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
        <Route path="/admin/rides" element={<AdminRoute><ManageRidesPage /></AdminRoute>} />
        <Route path="/admin/staff" element={<AdminRoute><ManageStaffPage /></AdminRoute>} />
        <Route path="/admin/visitors" element={<AdminRoute><ManageVisitorsPage /></AdminRoute>} />
        <Route path="/admin/bookings" element={<AdminRoute><ManageBookingsPage /></AdminRoute>} />
        <Route path="/admin/billing" element={<AdminRoute><BillingPage /></AdminRoute>} />
        <Route path="/admin/reports" element={<AdminRoute><AdminReportsPage /></AdminRoute>} />
        <Route path="/admin/alerts" element={<AdminRoute><ZoneAlertsPage /></AdminRoute>} />
        <Route path="/admin/settings" element={<AdminRoute><AdminSettingsPage /></AdminRoute>} />
        <Route path="/admin/live-map" element={<AdminRoute><LiveMapPage /></AdminRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
