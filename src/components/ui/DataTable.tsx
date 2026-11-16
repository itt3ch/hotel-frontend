import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { EmptyState } from './States'

export interface Column<T> {
  key: string
  header: ReactNode
  /** Як відобразити клітинку; за замовчуванням — значення поля `key`. */
  render?: (row: T) => ReactNode
  align?: 'left' | 'right' | 'center'
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  empty?: ReactNode
  onRowClick?: (row: T) => void
  dense?: boolean
}

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' }

/** Узагальнена таблиця, що описується декларативним масивом колонок. */
export function DataTable<T>({ columns, rows, rowKey, empty, onRowClick, dense }: DataTableProps<T>) {
  if (!rows.length) return <>{empty ?? <EmptyState title="Даних немає" />}</>
  return (
    <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-white">
      <table className="w-full min-w-max text-sm">
        <thead>
          <tr className="border-b border-sand-200 bg-sand-50">
            {columns.map((c) => (
              <th
                key={c.key}
                className={cn(
                  'px-4 py-3 text-xs font-semibold tracking-wide text-ink-500 uppercase',
                  ALIGN[c.align ?? 'left'],
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-sand-100">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn('transition-colors hover:bg-sand-50/70', onRowClick && 'cursor-pointer')}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(dense ? 'px-4 py-2' : 'px-4 py-3', 'align-middle', ALIGN[c.align ?? 'left'], c.className)}
                >
                  {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
