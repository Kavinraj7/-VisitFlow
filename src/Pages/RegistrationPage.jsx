import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerPatient, registerDoctors, registerReceptionist } from '../services/endpoints'

export default function RegistrationPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ 
    username: '', 
    email: '', 
    password: '', 
    role: '', 
    specialty: '', 
    availability: '' 
  })
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState({ loading: false, error: '', success: '' })

  // Validation patterns
  const emailPattern = /^[a-zA-Z0-9.+-@#$%^&]+@[a-zA-Z0-9+-.@#$%]+\.[a-z]{2,}$/
  const passwordPattern = /^[a-zA-Z0-9@#$%^&*.+-]{8,20}$/

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onBlur = (e) => {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
  }

  const getFieldError = (field) => {
    if (!touched[field]) return null
    
    switch (field) {
      case 'username':
        return !form.username ? 'Username is required.' : null
      case 'email':
        if (!form.email) return 'Email is required.'
        if (!emailPattern.test(form.email)) return 'Enter a valid email.'
        return null
      case 'password':
        if (!form.password) return 'Password is required.'
        if (!passwordPattern.test(form.password)) return 'Password should have minimum of 8 characters'
        return null
      case 'role':
        return !form.role ? 'Role is required.' : null
      case 'specialty':
        return form.role === 'DOCTOR' && !form.specialty ? 'Specialty is required for doctors.' : null
      case 'availability':
        return form.role === 'DOCTOR' && !form.availability ? 'Availability is required for doctors.' : null
      default:
        return null
    }
  }

  const isFormValid = () => {
    const requiredFields = ['username', 'email', 'password', 'role']
    if (form.role === 'DOCTOR') {
      requiredFields.push('specialty', 'availability')
    }
    
    return requiredFields.every(field => {
      if (field === 'email') return form.email && emailPattern.test(form.email)
      if (field === 'password') return form.password && passwordPattern.test(form.password)
      return form[field]
    })
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    
    // Mark all fields as touched
    const allFields = ['username', 'email', 'password', 'role']
    if (form.role === 'DOCTOR') {
      allFields.push('specialty', 'availability')
    }
    setTouched(Object.fromEntries(allFields.map(field => [field, true])))

    if (!isFormValid()) return

    try {
      setStatus({ loading: true, error: '', success: '' })
      
      let registerService
      if (form.role === 'PATIENT') {
        registerService = registerPatient(form)
      } else if (form.role === 'DOCTOR') {
        registerService = registerDoctors(form)
      } else if (form.role === 'RECEPTIONIST') {
        registerService = registerReceptionist(form)
      }

      if (registerService) {
        await registerService
        setStatus({ loading: false, error: '', success: 'Registration successful!' })
        setTimeout(() => {
          navigate('/login')
        }, 1000)
      }
    } catch (err) {
      const isConflict = err?.response?.status === 409
      const serverMsg = err?.response?.data?.message
      const errorMsg = isConflict
        ? (serverMsg || 'Username already exists')
        : (serverMsg || 'Registration failed. Please try again.')
      setStatus({ loading: false, error: errorMsg, success: '' })
    }
  }

  return (
    <div className="row justify-content-center auth-page">
      <div className="col-md-6">
        <div className="card">
          <div className="card-header text-center">
            <h4>Register</h4>
          </div>
          <div className="card-body">
              {status.success && (
                <div className="alert alert-success mt-3">{status.success}</div>
              )}
              {status.error && (
                <div className="alert alert-danger mt-3">{status.error}</div>
              )}

              <form onSubmit={onSubmit} noValidate>
                {/* Username Field */}
                <div className="form-group mb-3">
                  <label htmlFor="username">Username</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={form.username}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={`form-control ${getFieldError('username') ? 'is-invalid' : ''}`}
                    placeholder="Enter username"
                  />
                  {getFieldError('username') && (
                    <div className="invalid-feedback">{getFieldError('username')}</div>
                  )}
                </div>

                {/* Email Field */}
                <div className="form-group mb-3">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={`form-control ${getFieldError('email') ? 'is-invalid' : ''}`}
                    placeholder="Enter email"
                  />
                  {getFieldError('email') && (
                    <div className="invalid-feedback">{getFieldError('email')}</div>
                  )}
                </div>

                {/* Password Field */}
                <div className="form-group mb-3">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={form.password}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={`form-control ${getFieldError('password') ? 'is-invalid' : ''}`}
                    placeholder="Enter password"
                  />
                  {getFieldError('password') && (
                    <div className="invalid-feedback">{getFieldError('password')}</div>
                  )}
                </div>

                {/* Role Field */}
                <div className="form-group mb-3">
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={form.role}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={`form-control ${getFieldError('role') ? 'is-invalid' : ''}`}
                  >
                    <option value="">Select Role</option>
                    <option value="PATIENT">Patient</option>
                    <option value="DOCTOR">Doctor</option>
                    <option value="RECEPTIONIST">Receptionist</option>
                  </select>
                  {getFieldError('role') && (
                    <div className="invalid-feedback">{getFieldError('role')}</div>
                  )}
                </div>

                {/* Specialty Field (Visible only if role is DOCTOR) */}
                {form.role === 'DOCTOR' && (
                  <div className="form-group mb-3">
                    <label htmlFor="specialty">Specialty</label>
                    <input
                      type="text"
                      id="specialty"
                      name="specialty"
                      value={form.specialty}
                      onChange={onChange}
                      onBlur={onBlur}
                      className={`form-control ${getFieldError('specialty') ? 'is-invalid' : ''}`}
                      placeholder="Enter specialty"
                    />
                    {getFieldError('specialty') && (
                      <div className="invalid-feedback">{getFieldError('specialty')}</div>
                    )}

                    <div className="form-group mb-3 mt-3">
                      <label htmlFor="availability">Availability</label>
                      <select
                        id="availability"
                        name="availability"
                        value={form.availability}
                        onChange={onChange}
                        onBlur={onBlur}
                        className={`form-control ${getFieldError('availability') ? 'is-invalid' : ''}`}
                      >
                        <option value="">Select availability</option>
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                      {getFieldError('availability') && (
                        <div className="invalid-feedback">{getFieldError('availability')}</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button type="submit" className="btn btn-primary btn-block" disabled={status.loading}>
                  {status.loading ? 'Registering...' : 'Register'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
  )
}
