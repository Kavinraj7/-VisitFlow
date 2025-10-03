import React, { useEffect, useState } from 'react'
import { getDoctors, scheduleAppointment } from '../services/endpoints'

export default function ScheduleAppointmentPage() {
  const [doctors, setDoctors] = useState([])
  const [status, setStatus] = useState({ loading: false, error: '', success: '' })
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState({ doctorId: '', patientId: localStorage.getItem('userId') || '', notes: '', time: '' })

  const nowLocal = React.useMemo(() => {
    const d = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }, [])

  useEffect(() => {
    getDoctors()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.doctors || []
        const available = list.filter((d) => {
          const a = (d.availability || '').toString().trim().toLowerCase()
          // treat strings starting with 'avail' or explicit 'yes' as available
          return a && (a.startsWith('avail') || a === 'yes')
        })
        setDoctors(available)
        if (!available.length) setLoadError('No available doctors found')
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Load doctors error:', err?.response || err)
        setLoadError(err?.response?.data?.message || 'Failed to load doctors')
      })
  }, [])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.patientId || !form.doctorId || !form.time) {
      setStatus({ loading: false, error: 'Please select a doctor and date/time', success: '' })
      return
    }
    // Disallow past times (compare in local datetime-local format)
    if (form.time < nowLocal) {
      setStatus({ loading: false, error: 'Please select a future date/time', success: '' })
      return
    }
    try {
      setStatus({ loading: true, error: '', success: '' })
      await scheduleAppointment(form)
      setStatus({ loading: false, error: '', success: 'Appointment scheduled.' })
    } catch (err) {
      setStatus({ loading: false, error: 'Failed to schedule appointment', success: '' })
    }
  }

  return (
    <>
      <h1 className="mb-3">Schedule Appointment</h1>
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label">Doctor</label>
          <select name="doctorId" className="form-select" value={form.doctorId} onChange={onChange}>
            <option value="">Select a doctor</option>
            {doctors.map((d) => (
              <option key={d.id || d.doctorId} value={d.id || d.doctorId}>
                {d.username || d.name || d.doctorName}
              </option>
            ))}
          </select>
          {loadError && <div className="text-danger mt-1">{loadError}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label">Notes</label>
          <textarea name="notes" className="form-control" value={form.notes} onChange={onChange} />
        </div>
        <div className="mb-3">
          <label className="form-label">Date & Time</label>
          <input
            type="datetime-local"
            name="time"
            className="form-control"
            value={form.time}
            onChange={onChange}
            min={nowLocal}
          />
        </div>
        <button className="btn btn-primary d-block mx-auto" disabled={status.loading}>
          {status.loading ? 'Submitting...' : 'Schedule'}
        </button>
        {status.error && <div className="alert alert-danger mt-3">{status.error}</div>}
        {status.success && <div className="alert alert-success mt-3">{status.success}</div>}
      </form>
    </>
  )
}
