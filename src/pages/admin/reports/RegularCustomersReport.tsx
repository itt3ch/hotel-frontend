import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminReportsApi } from '@/api'
import { DataTable, EmptyState, QueryBoundary, StatCard, type Column } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { formatDate, formatNumber, formatPrice } from '@/lib/format'
import type { RegularCustomer } from '@/types'

const columns: Column<RegularCustomer>[] = [
  {
    key: 'name',
    header: 'Клієнт',
    render: (c) => (
      <div>
        <p className="font-semibold">{c.full_name}</p>
        <p className="text-xs text-ink-400">{c.email}</p>
      </div>
    ),
  },
  { key: 'phone', header: 'Телефон', render: (c) => c.phone || '—' },
  { key: 'bookings', header: 'Бронювань', align: 'right' },
  { key: 'nights', header: 'Ночей', align: 'right' },
  { key: 'total_spent', header: 'Витрачено', align: 'right', render: (c) => <span className="font-semibold">{formatPrice(c.total_spent)}</span> },
  { key: 'bonus_balance', header: 'Бонуси', align: 'right', render: (c) => formatNumber(c.bonus_balance) },
  { key: 'last_stay', header: 'Останнє проживання', render: (c) => formatDate(c.last_stay) },
]

export function RegularCustomersReport() {
  const [minBookings, setMinBookings] = useState(2)
  const query = useQuery({
    queryKey: queryKeys.admin.regulars(minBookings),
    queryFn: () => adminReportsApi.regularCustomers(minBookings),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <label htmlFor="min-bookings" className="text-xs font-semibold text-ink-500 uppercase">
          Мінімум бронювань
        </label>
        <input
          id="min-bookings"
          type="number"
          min={1}
          max={50}
          className="input w-24"
          value={minBookings}
          onChange={(e) => setMinBookings(Math.max(1, Number(e.target.value) || 1))}
        />
      </div>
      <QueryBoundary query={query}>
        {(r) => {
          const revenue = r.items.reduce((s, c) => s + c.total_spent, 0)
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard icon="users" label="Постійних клієнтів" value={r.items.length} />
                <StatCard icon="wallet" label="Їхні витрати" value={formatPrice(revenue)} />
                <StatCard
                  icon="star"
                  label="Найактивніший"
                  value={<span className="text-lg">{r.items[0]?.full_name ?? '—'}</span>}
                  hint={r.items[0] ? `${r.items[0].bookings} бронювань` : undefined}
                />
              </div>
              <DataTable
                columns={columns}
                rows={[...r.items].sort((a, b) => b.bookings - a.bookings || b.total_spent - a.total_spent)}
                rowKey={(c) => c.user_id}
                empty={<EmptyState icon="users" title="Немає клієнтів з такою кількістю бронювань" />}
              />
            </>
          )
        }}
      </QueryBoundary>
    </div>
  )
}
