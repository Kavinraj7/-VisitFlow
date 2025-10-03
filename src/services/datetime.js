// Date/time utilities to align frontend with backend format
// Backend expects and returns: 'yyyy-MM-dd HH:mm:ss'

function pad(n) {
  return String(n).padStart(2, '0')
}

export function formatForBackend(input) {
  if (!input) return input
  // If already in the exact format, return as-is
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(input.trim())) {
    return input.trim()
  }
  let d
  if (input instanceof Date) {
    d = input
  } else if (typeof input === 'string') {
    let s = input.trim().replace('T', ' ')
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(s)) s = `${s}:00`
    // Convert to ISO-like for Date parsing by reintroducing 'T'
    const isoLike = s.replace(' ', 'T')
    d = new Date(isoLike)
  } else if (typeof input === 'number') {
    d = new Date(input)
  }
  if (d && !isNaN(d.getTime())) {
    const y = d.getFullYear()
    const m = pad(d.getMonth() + 1)
    const day = pad(d.getDate())
    const hh = pad(d.getHours())
    const mm = pad(d.getMinutes())
    const ss = pad(d.getSeconds())
    return `${y}-${m}-${day} ${hh}:${mm}:${ss}`
  }
  return input
}

export function formatForDisplay(value) {
  // Display exactly the backend format everywhere
  return formatForBackend(value) || '-'
}
