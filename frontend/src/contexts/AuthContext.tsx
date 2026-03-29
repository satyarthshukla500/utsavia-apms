import React, { createContext, useContext, useState } from 'react'

interface AuthUser {
  token: string
  role: string
  designation: string | null
  name?: string
}

interface AuthContextType {
  user: AuthUser | null
  login: (token: string, role: string, designation: string | null, name?: string) => void
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('utsavia_user')
    return stored ? JSON.parse(stored) : null
  })

  const login = (token: string, role: string, designation: string | null, name?: string) => {
    const u = { token, role, designation, name }
    setUser(u)
    localStorage.setItem('utsavia_user', JSON.stringify(u))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('utsavia_user')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
