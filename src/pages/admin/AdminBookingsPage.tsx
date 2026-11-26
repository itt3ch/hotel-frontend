import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { adminBookingsApi } from '@/api'
import { BookingActions } from '@/components/admin/BookingActions'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { Button, DataTable, EmptyState, Modal, PageHeader, QueryBoundary, StatusBadge, type Column } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { BOOKING_STATUS } from '@/lib/dictionaries'
import { formatDate, formatDateRange, formatPrice, nightsLabel } from '@/lib/format'
import type { AdminBookingFilters, Booking, BookingStatus } from '@/types'

export default function AdminBookingsPage() {
  const [params, setParams] = useSearchParams()
  const status = (params.get('status') as BookingStatus | null) ?? undefined
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const [details, setDetails] = useState<Booking | null>(null)

  const filters: AdminBookingFilters = {
    status: status && status in BOOKING_STATUS ? status : undefined,
    date_from: dateFrom || undefined,
    date_to: dateTo || undefined,
    search: debouncedSearch || undefined,
  }
  const query = useQuery({
    queryKey: queryKeys.admin.bookings(filters),
    queryFn: () => adminBookingsApi.list(filters),
    placeholderData: keepPreviousData,
  })

  const setStatus = (s?: string) => {
    const next = new URLSearchParams(params)
    if (s) next.set('status', s)
    else next.delete('status')
    setParams(next, { replace: true })
  }
  const hasFilters = Boolean(filters.status || dateFrom || dateTo || search)

  const columns: Column<Booking>[] = [
    { key: 'id', header: '№', render: (b) => <span className="font-mono text-xs text-ink-400">#{b.id}</span> },
    {
      key: 'guest',
      header: 'Клієнт',
      render: (b) => (
        <div>
          <p className="font-semibold">{b.user.full_name}</p>
          <p className="text-xs text-ink-400">{b.user.email}</p>
        </div>
      ),
    },
    {
      key: 'room',
      header: 'Номер',
      render: (b) => (
        <div>
          <p className="font-semibold">№ {b.room.number}</p>
          <p className="text-xs text-ink-400">{b.room.category_name}</p>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Період',
      render: (b) => (
        <div>
          <p>{formatDateRange(b.check_in, b.check_out)}</p>
          <p className="text-xs text-ink-400">
            {nightsLabel(b.nights)} · {b.guests} гост.
          </p>
        </div>
      ),
    },
    { key: 'total', header: 'Сума', align: 'right', render: (b) => <span className="font-semibold">{formatPrice(b.total_price)}</span> },
    { key: 'status', header: 'Статус', render: (b) => <StatusBadge status={b.status} /> },
    { key: 'created', header: 'Створено', render: (b) => <span className="text-xs text-ink-500">{formatDate(b.created_at)}</span> },
    {
      key: 'actions',
      header: 'Дії',
      align: 'right',
      render: (b) => (
        <div onClick={(e) => e.stopPropagation()}>
          <BookingActions booking={b} />
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader eyebrow="Операції" title="Бронювання" subtitle="Підтвердження заявок, заселення, завершення та скасування." />

      <div className="mb-4 flex flex-wrap gap-1.5">
        <StatusChip active={!filters.status} onClick={() => setStatus()}>
          Усі
        </StatusChip>
        {(Object.keys(BOOKING_STATUS) as BookingStatus[]).map((s) => (
          <StatusChip key={s} active={filters.status === s} onClick={() => setStatus(s)}>
            {BOOKING_STATUS[s].label}
          </StatusChip>
        ))}
      </div>

      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_auto]">
        <input
          className="input"
          placeholder="Пошук: ім'я, email або номер кімнати"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input type="date" className="input" aria-label="Дата від" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input type="date" className="input" aria-label="Дата до" min={dateFrom || undefined} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        <Button
          variant="ghost"
          disabled={!hasFilters}
          onClick={() => {
            setSearch('')
            setDateFrom('')
            setDateTo('')
            setStatus()
          }}
        >
          Скинути
        </Button>
      </div>

      <QueryBoundary query={query}>
        {(rows) => (
          <>
            <p className="mb-2 text-sm text-ink-500">
              Знайдено: <b className="text-ink-900">{rows.length}</b>
            </p>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(b) => b.id}
              onRowClick={setDetails}
              empty={<EmptyState icon="calendar" title="Бронювань не знайдено" description="Змініть параметри фільтрації." />}
            />
          </>
        )}
      </QueryBoundary>

      <Modal open={Boolean(details)} onClose={() => setDetails(null)} title={details ? `Бронювання №${details.id}` : ''}>
        {details && (
          <div className="space-y-5">
            <BookingSummary booking={details} showGuest />
            <div className="border-t border-sand-200 pt-4">
              <BookingActions booking={details} onDone={(b) => setDetails(b)} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function StatusChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={
        active
          ? 'rounded-full bg-ink-900 px-3.5 py-1.5 text-xs font-semibold text-white'
          : 'rounded-full border border-sand-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-sand-100'
      }
    >
      {children}
    </button>
  )
}
