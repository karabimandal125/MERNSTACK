"use client"

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import api from "./api-client"

export type UserRole = "parent" | "doctor" | "babysitter" | "admin"

export interface AuthUser {
  id: string
  _id?: string
  name: string
  email: string
  role: UserRole
  phone?: string
  avatar?: string
  bio?: string
  specialization?: string
  experience?: number
  charges?: number
  location?: string
  settings?: { emailNotifications: boolean; pushNotifications: boolean }
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (name: string, email: string, password: string, role: UserRole) => Promise<AuthUser>
  logout: () => void
  refresh: () => Promise<void>
  setUser: (u: AuthUser | null) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const TOKEN_KEY = "brightsteps_token"

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const loadUser = useCallback(async () => {
    if (typeof window === "undefined") return
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const { data } = await api.get("/auth/me")
      const u = data.data.user
      setUser({ ...u, id: u._id })
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password })
    localStorage.setItem(TOKEN_KEY, data.data.token)
    const u = data.data.user
    setUser(u)
    return u
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string, role: UserRole) => {
      const { data } = await api.post("/auth/register", { name, email, password, role })
      localStorage.setItem(TOKEN_KEY, data.data.token)
      const u = data.data.user
      setUser(u)
      return u
    },
    [],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
    router.push("/login")
  }, [router])

  const refresh = useCallback(async () => {
    await loadUser()
  }, [loadUser])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
