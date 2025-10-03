import api from './api'
import { formatForBackend } from './datetime'

// Direct equivalents of Angular http.service.ts
export const updateDoctorAvailability = (doctorId, availability) =>
  api.post('/api/doctor/availability', null, { params: { doctorId, availability } })

// Returns: 0 for AVAILABLE, 1 for UNAVAILABLE (per backend contract)
export const getDoctorAvailability = (doctorId) =>
  api.get('/api/doctor/availability', { params: { doctorId } })

export const getAllAppointments = () => api.get('/api/receptionist/appointments')

export const getAppointmentByDoctor = (doctorId) =>
  api.get('/api/doctor/appointments', { params: { doctorId } })

export const getAppointmentByPatient = (patientId) =>
  api.get('/api/patient/appointments', { params: { patientId } })

export const scheduleAppointment = (details) => {
  const payload = { ...details }
  if (payload.time) payload.time = formatForBackend(payload.time)
  return api.post('/api/patient/appointment', payload, {
    params: { patientId: details.patientId, doctorId: details.doctorId },
  })
}

export const scheduleAppointmentByReceptionist = (details) => {
  const payload = { ...details }
  if (payload.time) payload.time = formatForBackend(payload.time)
  return api.post('/api/receptionist/appointment', payload, {
    params: { patientId: details.patientId, doctorId: details.doctorId },
  })
}

export const reScheduleAppointment = (appointmentId, formvalue) => {
  const payload = { ...formvalue }
  if (payload.time) payload.time = formatForBackend(payload.time)
  return api.put(`/api/receptionist/appointment-reschedule/${appointmentId}`, payload)
}

// Try global first, then fall back to patient-scoped endpoint if forbidden/not found
export const getDoctors = async () => {
  try {
    return await api.get('/api/doctors')
  } catch (err) {
    const status = err?.response?.status
    if (status === 403 || status === 404) {
      return api.get('/api/patient/doctors')
    }
    throw err
  }
}

export const login = (details) => api.post('/api/user/login', details)

export const registerPatient = (details) => api.post('/api/patient/register', details)

export const registerDoctors = (details) => api.post('/api/doctors/register', details)

export const registerReceptionist = (details) => api.post('/api/receptionist/register', details)

export const getAllDoctors = () => api.get('/api/doctors')

export const getAllPatients = () => api.get('/api/patients')
