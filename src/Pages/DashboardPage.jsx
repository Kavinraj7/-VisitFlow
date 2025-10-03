import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import bgVideo from '../assets/3191573-uhd_3840_2160_25fps.mp4'
import { getAppointmentByDoctor } from '../services/endpoints'
import { formatForDisplay } from '../services/datetime'

export default function DashboardPage() {
  const { role } = useAuth()
  const [nextAppt, setNextAppt] = useState(null)

  useEffect(() => {
    if (role !== 'DOCTOR') return
    const doctorId = localStorage.getItem('userId')
    if (!doctorId) return
    getAppointmentByDoctor(doctorId)
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.appointments || []
        // pick the soonest future appointment
        const now = new Date()
        const upcoming = list
          .map(a => ({
            ...a,
            _date: a.appointmentTime ? new Date((formatForDisplay(a.appointmentTime) || '').replace(' ', 'T')) : null
          }))
          .filter(a => a._date && a._date >= now)
          .sort((a, b) => a._date - b._date)[0]
        setNextAppt(upcoming || null)
      })
      .catch(() => setNextAppt(null))
  }, [role])
  return (
    <div className="video-container">
      <video autoPlay muted loop playsInline className="background-video" src={bgVideo}>
        Your browser does not support the video tag.
      </video>
      <div className="overlay">
        <div className="content text-center text-white">
          <h1 className="mb-2">Welcome to +VisitFlow</h1>
          <p className="mb-4">Your streamlined way to manage and schedule visits.</p>
          {role === 'PATIENT' && (
            <div className="cta-row">
              <Link to="/patient-appointment" className="cta-card cta-rect">
                <div className="cta-icon">🗓️</div>
                <div className="cta-title">Appointments</div>
                <div className="cta-sub">View and manage your visits</div>
              </Link>
              <Link to="/schedule-appointment" className="cta-card cta-alt cta-rect">
                <div className="cta-icon">➕</div>
                <div className="cta-title">Schedule Appointment</div>
                <div className="cta-sub">Book a new appointment</div>
              </Link>
            </div>
          )}
          {role === 'DOCTOR' && (
            <div className="cta-row">
              {nextAppt && (
                <div className="appt-card cta-rect" style={{ textAlign: 'left' }}>
                  <div className="appt-title">Next Appointment</div>
                  <div className="appt-line">Patient: {nextAppt.patient?.username || nextAppt.patient?.name || '-'}</div>
                  <div className="appt-line">Date: {formatForDisplay(nextAppt.appointmentTime).split(' ')[0]}</div>
                  <div className="appt-line">Time: {formatForDisplay(nextAppt.appointmentTime).split(' ')[1]?.slice(0,5)}</div>
                </div>
              )}
              <Link to="/doctor-appointment" className="cta-card cta-rect">
                <div className="cta-icon">📋</div>
                <div className="cta-title">Appointments</div>
                <div className="cta-sub">See your upcoming schedule</div>
              </Link>
              <Link to="/doctor-availability" className="cta-card cta-alt cta-rect">
                <div className="cta-icon">⏰</div>
                <div className="cta-title">Set Availability</div>
                <div className="cta-sub">Keep your calendar updated</div>
              </Link>
            </div>
          )}
          {role === 'RECEPTIONIST' && (
            <div className="cta-row">
              <Link to="/receptionist-appointments" className="cta-card cta-rect">
                <div className="cta-icon">📑</div>
                <div className="cta-title">Manage Appointments</div>
                <div className="cta-sub">Reschedule and oversee</div>
              </Link>
              <Link to="/receptionist-schedule-appointments" className="cta-card cta-alt cta-rect">
                <div className="cta-icon">➕</div>
                <div className="cta-title">Schedule Appointment</div>
                <div className="cta-sub">Assist patients efficiently</div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
