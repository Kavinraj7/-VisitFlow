import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import LoginPage from './pages/LoginPage.jsx'
import RegistrationPage from './pages/RegistrationPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import PatientAppointmentPage from './pages/PatientAppointmentPage.jsx'
import ScheduleAppointmentPage from './pages/ScheduleAppointmentPage.jsx'
import DoctorAppointmentPage from './pages/DoctorAppointmentPage.jsx'
import DoctorAvailabilityPage from './pages/DoctorAvailabilityPage.jsx'
import ReceptionistAppointmentsPage from './pages/ReceptionistAppointmentsPage.jsx'
import ReceptionistScheduleAppointmentsPage from './pages/ReceptionistScheduleAppointmentsPage.jsx'
import Navbar from './components/Navbar.jsx'
import UiPage from './pages/UiPage.jsx'
import { useAuth } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleProtectedRoute from './components/RoleProtectedRoute.jsx'

export default function App() {
  const { isLoggedIn, role } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Auto-redirect to login if not authenticated (like Angular does)
  useEffect(() => {
    if (!isLoggedIn && location.pathname !== '/login' && location.pathname !== '/registration' && location.pathname !== '/ui') {
      navigate('/login')
    }
  }, [isLoggedIn, location.pathname, navigate])

  return (
    <>
      <Navbar />
      {/* Layout shell: applies background and top padding on all pages except dashboard */}
      <div className={location.pathname === '/dashboard' ? '' : 'app-bg under-nav'}>
      <Routes>
        {/* Full-screen routes without container */}
        <Route path="/ui" element={<UiPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute isAllowed={isLoggedIn}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        
        {/* Regular routes with container */}
        <Route path="/login" element={<div className="container mt-4 center-page"><LoginPage /></div>} />
        <Route path="/registration" element={<div className="container mt-4 center-page"><RegistrationPage /></div>} />
        <Route
          path="/patient-appointment"
          element={
            <RoleProtectedRoute isAllowed={isLoggedIn} role={role} allowedRoles={["PATIENT"]}>
              <div className="container mt-4"><PatientAppointmentPage /></div>
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/schedule-appointment"
          element={
            <RoleProtectedRoute isAllowed={isLoggedIn} role={role} allowedRoles={["PATIENT"]}>
              <div className="container mt-4 center-page"><ScheduleAppointmentPage /></div>
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/doctor-appointment"
          element={
            <RoleProtectedRoute isAllowed={isLoggedIn} role={role} allowedRoles={["DOCTOR"]}>
              <div className="container mt-4"><DoctorAppointmentPage /></div>
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/doctor-availability"
          element={
            <RoleProtectedRoute isAllowed={isLoggedIn} role={role} allowedRoles={["DOCTOR"]}>
              <div className="container mt-4 center-page"><DoctorAvailabilityPage /></div>
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/receptionist-appointments"
          element={
            <RoleProtectedRoute isAllowed={isLoggedIn} role={role} allowedRoles={["RECEPTIONIST"]}>
              <ReceptionistAppointmentsPage />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/receptionist-schedule-appointments"
          element={
            <RoleProtectedRoute isAllowed={isLoggedIn} role={role} allowedRoles={["RECEPTIONIST"]}>
              <div className="container mt-4 center-page"><ReceptionistScheduleAppointmentsPage /></div>
            </RoleProtectedRoute>
          }
        />
        {/* default redirects like Angular '' and '**' */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      </div>
    </>
  )
}