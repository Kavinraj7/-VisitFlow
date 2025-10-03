import React, { useEffect, useState } from 'react'
import { getAppointmentByDoctor } from '../services/endpoints'
import { formatForDisplay } from '../services/datetime'

export default function DoctorAppointmentPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const classify = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    const now = new Date()
    const key = (x) => `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`
    if (d < now) return 'appt-past'
    if (key(d) === key(now)) return 'appt-today'
    return ''
  }

  useEffect(() => {
    const doctorId = localStorage.getItem('userId')
    if (!doctorId) return
    setLoading(true)
    getAppointmentByDoctor(doctorId)
      .then(({ data }) => setAppointments(Array.isArray(data) ? data : data?.appointments || []))
      .catch(() => setError('Failed to load appointments'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <h1 className="mb-3">Doctor Appointments</h1>
      {loading && <div>Loading...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!loading && !error && (
        <div className="appt-grid">
          {appointments.length === 0 ? (
            <div className="text-center w-100">No appointments found.</div>
          ) : (
            appointments.map((a, idx) => {
              const patientName = a.patient?.username || a.patient?.name || '-'
              const ts = a.appointmentTime ? formatForDisplay(a.appointmentTime) : ''
              const [datePart, timePartFull] = ts ? ts.split(' ') : ['', '']
              const timePart = timePartFull ? timePartFull.slice(0,5) : ''
              return (
                <div className={`appt-card ${classify(a.appointmentTime)}`} key={a.id || idx}>
                  <div className="appt-title">Patient: {patientName}</div>
                  <div className="appt-line">Date: {datePart || '-'}</div>
                  <div className="appt-line">Time: {timePart || '-'}</div>
                </div>
              )
            })
          )}
        </div>
      )}
    </>
  )
}
