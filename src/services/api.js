import axios from 'axios'

// Resolve base URL dynamically so backend port can change without rebuilding
const resolveBaseURL = () => {
  // 1) runtime override via localStorage (e.g., set to http://localhost:5000)
  const fromStorage = typeof localStorage !== 'undefined' ? localStorage.getItem('apiBaseUrl') : null
  if (fromStorage && fromStorage.trim()) return fromStorage.trim()
  // 2) window global (can be set in index.html before app script)
  // eslint-disable-next-line no-undef
  if (typeof window !== 'undefined' && window.__API_BASE_URL && window.__API_BASE_URL.trim) {
    const w = window.__API_BASE_URL.trim()
    if (w) return w
  }
  // 3) Vite env at build time
  if (import.meta?.env?.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL
  // 4) fallback to relative (use dev proxy if configured)
  return '/'
}

const api = axios.create({ baseURL: resolveBaseURL() })

// Attach Bearer token if present (mirrors Angular HttpHeaders Authorization)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

// Log API errors centrally to help diagnosing issues quickly
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.error('API error:', {
        status: err?.response?.status,
        data: err?.response?.data,
        url: err?.config?.url,
        method: err?.config?.method,
        baseURL: err?.config?.baseURL,
        headers: err?.config?.headers,
      })
    }

    // Intentionally do not auto-redirect/logout on 401/403.
    // Let pages decide how to handle authorization errors.
    return Promise.reject(err)
  }
)

export default api
