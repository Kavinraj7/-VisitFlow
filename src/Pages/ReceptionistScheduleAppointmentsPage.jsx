import React, { useEffect, useState } from 'react'
import { getAllPatients, getAllDoctors, scheduleAppointmentByReceptionist } from '../services/endpoints'

export default function ReceptionistScheduleAppointmentsPage() {
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [status, setStatus] = useState({ loading: false, error: '', success: '' })
  const [loadError, setLoadError] = useState({ patients: '', doctors: '' })
  const [form, setForm] = useState({ patientId: '', doctorId: '', notes: '', time: '' })

  useEffect(() => {
    getAllPatients()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.patients || []
        setPatients(list)
        if (!list.length) setLoadError((e) => ({ ...e, patients: 'No patients found' }))
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Load patients error:', err?.response || err)
        setLoadError((e) => ({ ...e, patients: err?.response?.data?.message || 'Failed to load patients' }))
      })
    getAllDoctors()
      .then(({ data }) => {
        const list = Array.isArray(data) ? data : data?.doctors || []
        // Filter available doctors only
        const available = list.filter((d) => {
          const a = (d.availability || '').toString().trim().toLowerCase()
          return a && (a.startsWith('avail') || a === 'yes')
        })
        setDoctors(available)
        if (!available.length) setLoadError((e) => ({ ...e, doctors: 'No available doctors found' }))
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Load doctors error:', err?.response || err)
        setLoadError((e) => ({ ...e, doctors: err?.response?.data?.message || 'Failed to load doctors' }))
      })
  }, [])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!form.patientId || !form.doctorId || !form.time) {
      setStatus({ loading: false, error: 'Please select patient, doctor and date/time', success: '' })
      return
    }
    try {
      setStatus({ loading: true, error: '', success: '' })
      await scheduleAppointmentByReceptionist(form)
      setStatus({ loading: false, error: '', success: 'Appointment scheduled.' })
    } catch (err) {
      setStatus({ loading: false, error: 'Failed to schedule appointment', success: '' })
    }
  }

  return (
    <div className="container py-4">
      <h1 className="mb-3">Receptionist - Schedule Appointment</h1>
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label">Patient</label>
          <select name="patientId" className="form-select" value={form.patientId} onChange={onChange}>
            <option value="">Select a patient</option>
            {patients.map((p) => (
              <option key={p.id || p.patientId} value={p.id || p.patientId}>
                {p.username || p.name || p.patientName}
              </option>
            ))}
          </select>
          {loadError.patients && <div className="text-danger mt-1">{loadError.patients}</div>}
        </div>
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
          {loadError.doctors && <div className="text-danger mt-1">{loadError.doctors}</div>}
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
            min={new Date().toISOString().slice(0,16)}
          />
        </div>
        <button className="btn btn-primary" disabled={status.loading}>
          {status.loading ? 'Submitting...' : 'Schedule'}
        </button>
        {status.error && <div className="alert alert-danger mt-3">{status.error}</div>}
        {status.success && <div className="alert alert-success mt-3">{status.success}</div>}
      </form>
    </div>
  )
}
