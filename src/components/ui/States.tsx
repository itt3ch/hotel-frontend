import type { ReactNode } from 'react'
import { getErrorMessage } from '@/api'
import { Button } from './Button'
import { Icon } from './Icon'
import { PageSpinner } from './Spinner'

export function EmptyState({
  icon = 'search',
  title,
  description,
  action,
}: {
  icon?: string
  title: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-white/60 px-6 py-14 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-sand-100 text-brand-500">
        <Icon name={icon} size={22} />
      </div>
      <h3 className="font-sans text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 px-6 py-12 text-center">
      <div className="mb-3 grid size-11 place-items-center rounded-full bg-red-100 text-red-600">
        <Icon name="alert" size={20} />
      </div>
      <h3 className="font-sans text-base font-semibold text-red-800">Не вдалося завантажити дані</h3>
      <p className="mt-1 max-w-md text-sm text-red-700">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry} icon="clock">
          Спробувати ще раз
        </Button>
      )}
    </div>
  )
}

interface QueryLike<T> {
  data: T | undefined
  isPending: boolean
  error: unknown
  refetch: () => unknown
}

/**
 * Обгортка над результатом запиту: показує спінер / помилку,
 * а дочірній render-prop отримує вже гарантовано наявні дані.
 */
export function QueryBoundary<T>({
  query,
  children,
  loading,
}: {
  query: QueryLike<T>
  children: (data: T) => ReactNode
  loading?: ReactNode
}) {
  if (query.isPending) return <>{loading ?? <PageSpinner />}</>
  if (query.error || query.data === undefined) return <ErrorState error={query.error} onRetry={() => query.refetch()} />
  return <>{children(query.data)}</>
}
