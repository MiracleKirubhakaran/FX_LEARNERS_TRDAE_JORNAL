import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/authApi.js'
import { TOKEN_KEY } from '../api/client.js'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [initializing, setInitializing] = useState(true)

  // Restore session on load: if a token exists, resolve the user via /me.
  useEffect(() => {
    let active = true
    ;(async () => {
      const token = localStorage.getItem(TOKEN_KEY)
      if (token) {
        try {
          const me = await authApi.me()
          if (active) setUser(me)
        } catch {
          localStorage.removeItem(TOKEN_KEY)
        }
      }
      if (active) setInitializing(false)
    })()
    return () => {
      active = false
    }
  }, [])

  const login = async (email, password) => {
    const { token, user: profile } = await authApi.login({ email, password })
    localStorage.setItem(TOKEN_KEY, token)
    setUser(profile)
    return profile
  }

  const register = async (name, email, password) => {
    const { token, user: profile } = await authApi.register({ name, email, password })
    localStorage.setItem(TOKEN_KEY, token)
    setUser(profile)
    return profile
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, initializing, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
