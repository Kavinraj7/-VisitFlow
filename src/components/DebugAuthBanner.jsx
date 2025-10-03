import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function DebugAuthBanner() {
  const { role, token } = useAuth()
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : ''
  const [showFull, setShowFull] = useState(false)
  const shortToken = token ? token.slice(0, 12) + '…' : 'none'

  const style = {
    fontSize: 12,
    padding: '6px 10px',
    background: '#fff3cd',
    borderBottom: '1px solid #ffeeba',
    color: '#856404',
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  }

  if (!import.meta.env.DEV) return null

  return (
    <div style={style}>
      <strong>DEBUG</strong>
      <span>role: <code>{role || 'none'}</code></span>
      <span>userId: <code>{userId || 'none'}</code></span>
      <span>
        token: <code>{showFull ? (token || 'none') : shortToken}</code>
      </span>
      {token && (
        <>
          <button
            type="button"
            onClick={() => setShowFull((v) => !v)}
            style={{ fontSize: 12, padding: '2px 6px', cursor: 'pointer' }}
          >
            {showFull ? 'Hide full token' : 'Show full token'}
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(token)
              } catch {}
            }}
            style={{ fontSize: 12, padding: '2px 6px', cursor: 'pointer' }}
          >
            Copy token
          </button>
        </>
      )}
    </div>
  )
}
