import React from 'react'
import { Navigate } from 'react-router-dom'

export default function RoleProtectedRoute({ isAllowed, role, allowedRoles = [], redirectTo = '/login', children }) {
  if (!isAllowed) return <Navigate to={redirectTo} replace />
  if (allowedRoles.length && !allowedRoles.includes(role)) {
    // If logged in but wrong role, send to dashboard
    return <Navigate to="/dashboard" replace />
  }
  return children
}
