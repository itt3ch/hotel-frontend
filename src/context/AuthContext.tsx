import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError, authApi, tokenStorage } from '@/api'
import { appEvents, toast } from '@/lib/eventBus'
import type { LoginPayload, RegisterPayload, User } from '@/types'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  isAdmin: boolean
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => void
  /** Повторно завантажує профіль (напр. після зміни бонусного балансу). */
  refreshUser: () => Promise<void>
  setUser: (user: User) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Провайдер стану автентифікації. Компоненти підписуються на нього через `useAuth()`
 * (Observer через React Context) і перемальовуються при вході/виході.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStorage.get() ? 'loading' : 'anonymous'))

  const applySession = useCallback((token: string, nextUser: User) => {
    tokenStorage.set(token)
    setUser(nextUser)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
    setStatus('anonymous')
    queryClient.removeQueries({ queryKey: ['me'] })
    queryClient.removeQueries({ queryKey: ['admin'] })
  }, [queryClient])

  const refreshUser = useCallback(async () => {
    if (!tokenStorage.get()) return
    try {
      const me = await authApi.me()
      setUser(me)
      setStatus('authenticated')
    } catch {
      logout()
    }
  }, [logout])

  // Відновлення сесії при старті застосунку.
  useEffect(() => {
    if (!tokenStorage.get()) return
    let cancelled = false
    authApi
      .me()
      .then((me) => {
        if (cancelled) return
        setUser(me)
        setStatus('authenticated')
      })
      .catch((err) => {
        if (cancelled) return
        // 401 → токен недійсний; інші помилки (бекенд недоступний) — токен зберігаємо.
        if (err instanceof ApiError && err.isUnauthorized) logout()
        else setStatus('anonymous')
      })
    return () => {
      cancelled = true
    }
  }, [logout])

  // Сервер відповів 401 на запит з токеном → сесія прострочена.
  useEffect(
    () =>
      appEvents.on('unauthorized', () => {
        if (!tokenStorage.get()) return
        logout()
        toast.info('Сесія завершилась. Увійдіть знову.')
      }),
    [logout],
  )

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await authApi.login(payload)
      applySession(res.access_token, res.user)
      return res.user
    },
    [applySession],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const res = await authApi.register(payload)
      applySession(res.access_token, res.user)
      return res.user
    },
    [applySession],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      refreshUser,
      setUser,
    }),
    [user, status, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
