import axios from 'axios'

export const TOKEN_KEY = 'fxlearners.token'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

// Origin without the trailing "/api", used to resolve uploaded screenshot URLs.
export const API_ORIGIN = baseURL.replace(/\/api\/?$/, '')

/** Resolve a stored screenshot path to a full URL (passes through absolute URLs). */
export function mediaUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return API_ORIGIN + path
}

const api = axios.create({ baseURL })

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, drop the token and bounce to login (unless already on an auth page).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      const path = window.location.pathname
      if (!path.startsWith('/login') && !path.startsWith('/register')) {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

/** Extract a human-readable message from an Axios error. */
export function apiError(error, fallback = 'Something went wrong') {
  return error?.response?.data?.message || error?.message || fallback
}

export default api
