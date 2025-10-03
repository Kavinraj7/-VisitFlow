import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/endpoints'
import { Auth } from '../services/auth'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setToken: setAuthToken, setRole: setAuthRole } = useAuth()
  const [form, setForm] = useState({ username: '', password: '' })
  const [touched, setTouched] = useState({ username: false, password: false })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const usernameInvalid = !form.username && touched.username
  const passwordPattern = /^[a-zA-Z0-9@#$%^&*.+-]{8,20}$/
  const passwordInvalid = (!form.password || !passwordPattern.test(form.password)) && touched.password

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onBlur = (e) => {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setTouched({ username: true, password: true })

    if (!form.username || !form.password || !passwordPattern.test(form.password)) {
      return
    }

    try {
      setSubmitting(true)
      setError('')
      const { data } = await login(form)
      if (data && data.userId && data.token) {
        const normalizedRole = String(data.role || '')
          .toUpperCase()
          .replace(/^ROLE_/, '')
          .trim()
        // Persist to localStorage
        Auth.setRole(normalizedRole)
        Auth.saveToken(data.token)
        Auth.saveUserId(String(data.userId))
        // Update in-memory auth context (since we removed page reload)
        setAuthRole(normalizedRole)
        setAuthToken(data.token)
        navigate('/dashboard')
      } else {
        setError('Wrong username or password')
      }
    } catch (err) {
      // TEMP: Debug logging to inspect API error
      // Remove once verified
      // eslint-disable-next-line no-console
      console.error('Login error:', {
        status: err?.response?.status,
        data: err?.response?.data,
        url: err?.config?.url,
        payload: err?.config?.data,
        baseURL: err?.config?.baseURL,
      })
      const msg = err?.response?.status === 401
        ? 'Wrong username or password'
        : (err?.response?.data?.message || 'Login failed. Please try again.')
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="row justify-content-center auth-page">
      <div className="col-md-6">
        <div className="card">
          <div className="card-header text-center">
            <h4>Login</h4>
          </div>
          <div className="card-body">
            {error ? (
              <div className="alert alert-danger">{error}</div>
            ) : null}

            <form onSubmit={onSubmit} noValidate>
              {/* Username */}
              <div className="form-group mb-3">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={`form-control ${usernameInvalid ? 'is-invalid' : ''}`}
                  placeholder="Enter username"
                />
                {usernameInvalid ? (
                  <div className="invalid-feedback">Username is required.</div>
                ) : null}
              </div>

              {/* Password */}
              <div className="form-group mb-3">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={form.password}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={`form-control ${passwordInvalid ? 'is-invalid' : ''}`}
                  placeholder="Enter password"
                />
                {passwordInvalid ? (
                  <div className="invalid-feedback">
                    {!form.password ? (
                      <small>Password is required.</small>
                    ) : (
                      <small>Password should have minimum of 8 characters</small>
                    )}
                  </div>
                ) : null}
              </div>

              <button type="submit" className="btn btn-primary d-flex align-items-center justify-content-center mx-auto" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="plus-spinner me-2">+</span>
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </form>

            <div className="mt-3 text-center">
              <p>
                Don't have an account?{' '}
                <Link to="/registration" className="text-primary">
                  Register here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
