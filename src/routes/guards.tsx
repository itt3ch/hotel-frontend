import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { PageSpinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import type { Role } from '@/types'

/**
 * Захищені маршрути (Proxy / Protection Proxy): компонент-замісник
 * перевіряє права доступу перед тим, як віддати керування реальній сторінці.
 */
export function RequireAuth({ role, children }: { role?: Role; children?: ReactNode }) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageSpinner label="Перевіряємо сесію…" />
  if (status === 'anonymous' || !user) {
    const from = location.pathname + location.search
    return <Navigate to={`/login?redirect=${encodeURIComponent(from)}`} replace />
  }
  if (role && user.role !== role) return <Navigate to="/forbidden" replace />
  return <>{children ?? <Outlet />}</>
}

/** Сторінки входу/реєстрації недоступні вже автентифікованому користувачу. */
export function GuestOnly({ children }: { children?: ReactNode }) {
  const { status, user } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <PageSpinner />
  if (status === 'authenticated' && user) {
    const redirect = new URLSearchParams(location.search).get('redirect')
    return <Navigate to={safeRedirect(redirect) ?? (user.role === 'admin' ? '/admin' : '/account')} replace />
  }
  return <>{children ?? <Outlet />}</>
}

/** Дозволяє лише внутрішні шляхи, щоб уникнути open redirect. */
export function safeRedirect(value: string | null): string | null {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null
  return value
}
