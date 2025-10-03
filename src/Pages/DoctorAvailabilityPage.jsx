import React, { useEffect, useState } from 'react'
import { updateDoctorAvailability, getDoctorAvailability } from '../services/endpoints'
import { FaCheckCircle, FaBan } from 'react-icons/fa'

export default function DoctorAvailabilityPage() {
  // selected is what the doctor is choosing now; current reflects what's saved
  const [selected, setSelected] = useState('')
  const [current, setCurrent] = useState('')
  const [status, setStatus] = useState({ loading: false, error: '', success: '' })
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState('')

  const loadAvailability = async () => {
    const userId = localStorage.getItem('userId')
    if (!userId) return
    try {
      setFetching(true)
      setFetchError('')
      const { data } = await getDoctorAvailability(userId)
      const val = Number(data)
      if (val === 0) {
        setCurrent('AVAILABLE')
        setSelected('AVAILABLE')
      } else if (val === 1) {
        setCurrent('UNAVAILABLE')
        setSelected('UNAVAILABLE')
      } else {
        setCurrent('')
      }
    } catch (e) {
      setCurrent('')
      setFetchError('Failed to load availability')
    } finally {
      setFetching(false)
    }
  }

  useEffect(() => { loadAvailability() }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    const doctorId = localStorage.getItem('userId')
    if (!doctorId || !selected) return
    try {
      setStatus({ loading: true, error: '', success: '' })
      await updateDoctorAvailability(doctorId, selected)
      setCurrent(selected)
      setStatus({ loading: false, error: '', success: 'Availability updated.' })
    } catch (err) {
      setStatus({ loading: false, error: 'Failed to update availability', success: '' })
    }
  }

  return (
    <>
      {/* <h1 className="mb-3">Doctor Availability</h1> */}
      <form onSubmit={onSubmit} className="availability-form">
        <div className="availability-buttons">
          <button
            type="button"
            className={`availability-card yes ${selected === 'AVAILABLE' ? 'active' : ''}`}
            onClick={() => setSelected('AVAILABLE')}
          >
            <div className="av-icon"><FaCheckCircle /></div>
            <div className="av-title">Available</div>
          </button>
          <button
            type="button"
            className={`availability-card no ${selected === 'UNAVAILABLE' ? 'active' : ''}`}
            onClick={() => setSelected('UNAVAILABLE')}
          >
            <div className="av-icon"><FaBan /></div>
            <div className="av-title">Unavailable</div>
          </button>
        </div>

        <div className="current-status text-center mt-3">
          Current Status:
          <span className={`chip ${current === 'AVAILABLE' ? 'chip-yes' : 'chip-no'}`}> {current || '-'}</span>
          <button type="button" className="btn btn-sm btn-outline-light ms-2" onClick={loadAvailability} disabled={fetching}>
            {fetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        {fetchError && <div className="text-center text-warning mt-2">{fetchError}</div>}

        <div className="text-center mt-3">
          <button className="btn btn-primary px-4" disabled={status.loading || !selected || selected === current}>
            {status.loading ? 'Updating...' : 'Update'}
          </button>
        </div>
        {status.error && <div className="alert alert-danger mt-3">{status.error}</div>}
        {status.success && <div className="alert alert-success mt-3">{status.success}</div>}
      </form>
    </>
  )
}
