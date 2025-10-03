import React from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const navigate = useNavigate()
  const { isLoggedIn, role } = useAuth()

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('userId')
    navigate('/login')
    setTimeout(() => window.location.reload(), 200)
  }

  return (
    <nav className="navbar navbar-expand navbar-dark">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/dashboard">+VisitFlow</Link>
        {/* Navigation Links for Logged-in Users (always expanded) */}
        {isLoggedIn && (
          <div className="d-flex flex-grow-1 align-items-center">
            <ul className="navbar-nav mx-auto mb-0">
              {/* Common Links */}
              <li className="nav-item">
                <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>
              </li>

              {/* Links for Patients */}
              {role === 'PATIENT' && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link no-underline" to="/patient-appointment">My Appointments</NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link no-underline" to="/schedule-appointment">Schedule Appointment</NavLink>
                  </li>
                </>
              )}

              {/* Links for Doctors */}
              {role === 'DOCTOR' && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link no-underline" to="/doctor-appointment">Appointments</NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/doctor-availability">Set Availability</NavLink>
                  </li>
                </>
              )}

              {/* Links for Receptionists */}
              {role === 'RECEPTIONIST' && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link no-underline" to="/receptionist-appointments">Manage Appointments</NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link no-underline" to="/receptionist-schedule-appointments">Schedule Appointment</NavLink>
                  </li>
                </>
              )}
            </ul>

            <ul className="navbar-nav ms-auto mb-0">
              <li className="nav-item">
                <button className="nav-link btn btn-link text-white btn-logout" style={{ cursor: 'pointer' }} onClick={logout}>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Links for Guests (Not Logged-in Users) */}
        {!isLoggedIn && (
          <div className="d-flex flex-grow-1">
            <ul className="navbar-nav ms-auto mb-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/login">Login</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/registration">Register</NavLink>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  )
}
