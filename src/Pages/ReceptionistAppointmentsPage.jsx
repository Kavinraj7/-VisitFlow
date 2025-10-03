import React, { useEffect, useState } from 'react'
import { getAllAppointments, reScheduleAppointment } from '../services/endpoints'
import { formatForDisplay } from '../services/datetime'

export default function ReceptionistAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [newTime, setNewTime] = useState('')
  const classify = (iso) => {
    if (!iso) return ''
    const d = new Date(iso)
    const now = new Date()
    const key = (x) => `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`
    if (key(d) === key(now)) return 'appt-today'
    return d < now ? 'appt-past' : ''
  }
  const nowLocal = React.useMemo(() => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }, [])

  useEffect(() => {
    setLoading(true)
    getAllAppointments()
      .then(({ data }) => setAppointments(Array.isArray(data) ? data : data?.appointments || []))
      .catch(() => setError('Failed to load appointments'))
      .finally(() => setLoading(false))
  }, [])

  const openModal = (appointmentId) => {
    setSelectedId(appointmentId)
    setNewTime('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedId(null)
    setNewTime('')
  }

  const submitReschedule = async () => {
    if (!selectedId || !newTime) return
    // Disallow past date time
    if (newTime < nowLocal) {
      alert('Please choose a future date and time')
      return
    }
    try {
      await reScheduleAppointment(selectedId, { time: newTime })
      // Update UI optimistically
      setAppointments((prev) => prev.map((a) => (a.id === selectedId ? { ...a, appointmentTime: newTime } : a)))
      closeModal()
    } catch (e) {
      alert('Failed to reschedule')
    }
  }

  return (
    <div className="container py-4 below-nav">
      <h1 className="mb-3">All Appointments</h1>
      {loading && <div>Loading...</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {!loading && !error && (
        <div className="appt-grid">
          {appointments.length === 0 ? (
            <div className="text-center w-100">No appointments found.</div>
          ) : (
            appointments.map((a, idx) => {
              const patientName = a.patient?.username || a.patient?.name || '-'
              const doctorName = a.doctor?.username || a.doctor?.name || '-'
              const ts = a.appointmentTime ? formatForDisplay(a.appointmentTime) : ''
              const [datePart, timePartFull] = ts ? ts.split(' ') : ['', '']
              const timePart = timePartFull ? timePartFull.slice(0,5) : ''
              return (
                <div className={`appt-card ${classify(a.appointmentTime)}`} key={a.id || idx}>
                  <div className="appt-title">Patient: {patientName}</div>
                  <div className="appt-line">Doctor: {doctorName}</div>
                  <div className="appt-line">Date: {datePart || '-'}</div>
                  <div className="appt-line">Time: {timePart || '-'}</div>
                  <div className="d-flex justify-content-between align-items-center mt-2">
                    <span className="appt-status">{a.status || 'Scheduled'}</span>
                    <button className="btn btn-sm btn-primary" onClick={() => openModal(a.id || a.appointmentId)}>
                      Reschedule
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Reschedule Modal */}
      {showModal && (
        <>
          <div className="modal-backdrop-custom" onClick={closeModal} />
          <div className="modal fade show" style={{ display: 'block', zIndex: 1060 }} tabIndex="-1" role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Reschedule Appointment</h5>
                <button type="button" className="btn-close" onClick={closeModal} aria-label="Close" />
              </div>
              <div className="modal-body">
                <label className="form-label">New Date & Time</label>
                <input
                  type="datetime-local"
                  className="form-control"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  min={nowLocal}
                />
                <small className="text-muted">Select the new date and time.</small>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="button" className="btn btn-primary" disabled={!newTime} onClick={submitReschedule}>Save</button>
              </div>
            </div>
          </div>
        </div>
        </>
      )}
    </div>
  )
}
