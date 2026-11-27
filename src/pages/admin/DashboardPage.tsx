import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { adminBookingsApi, adminReportsApi } from '@/api'
import { BookingActions } from '@/components/admin/BookingActions'
import { ButtonLink, Card, EmptyState, Icon, PageHeader, QueryBoundary, StatCard } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { useAuth } from '@/hooks/useAuth'
import { formatDate, formatDateRange, formatNumber, formatPercent, formatPrice } from '@/lib/format'

const QUICK_LINKS = [
  { to: '/admin/rooms', icon: 'bed', label: 'Номери' },
  { to: '/admin/services', icon: 'spa', label: 'Послуги' },
  { to: '/admin/reports', icon: 'chart', label: 'Звіти' },
  { to: '/admin/settings', icon: 'settings', label: 'Налаштування' },
]

function PendingBookings() {
  const filters = { status: 'pending' as const }
  const query = useQuery({ queryKey: queryKeys.admin.bookings(filters), queryFn: () => adminBookingsApi.list(filters) })
  return (
    <Card>
      <Card.Header
        title="Очікують підтвердження"
        subtitle="Нові заявки від гостей"
        actions={
          <ButtonLink to="/admin/bookings?status=pending" size="sm" variant="ghost" iconRight="arrowRight">
            Усі
          </ButtonLink>
        }
      />
      <QueryBoundary query={query}>
        {(rows) =>
          rows.length ? (
            <ul className="divide-y divide-sand-100">
              {rows.slice(0, 6).map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      #{b.id} · {b.user.full_name}
                    </p>
                    <p className="text-xs text-ink-400">
                      № {b.room.number} · {formatDateRange(b.check_in, b.check_out)} · {formatPrice(b.total_price)}
                    </p>
                  </div>
                  <BookingActions booking={b} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <EmptyState icon="check" title="Усі заявки оброблено" />
            </div>
          )
        }
      </QueryBoundary>
    </Card>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const query = useQuery({ queryKey: queryKeys.admin.dashboard, queryFn: adminReportsApi.dashboard })

  return (
    <div>
      <PageHeader
        eyebrow={formatDate(new Date(), 'EEEE, d MMMM yyyy')}
        title={`Добрий день, ${user?.full_name.split(' ')[0] ?? ''}`}
        subtitle="Стан готелю на сьогодні."
      />
      <QueryBoundary query={query}>
        {(d) => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon="bed"
              label="Завантаженість сьогодні"
              value={formatPercent(d.occupancy_today_percent)}
              hint={`${d.rooms_occupied_today} з ${d.rooms_total} номерів зайнято`}
            />
            <StatCard icon="wallet" label="Дохід цього місяця" value={formatPrice(d.revenue_current_month)} />
            <StatCard icon="clock" label="Очікують підтвердження" value={formatNumber(d.bookings_pending)} hint="нових заявок" />
            <StatCard icon="key" label="Активні бронювання" value={formatNumber(d.bookings_active)} hint={`${formatNumber(d.clients_total)} клієнтів у базі`} />
          </div>
        )}
      </QueryBoundary>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <PendingBookings />
        <Card>
          <Card.Header title="Швидкий доступ" />
          <Card.Body className="grid grid-cols-2 gap-3">
            {QUICK_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="flex flex-col items-center gap-2 rounded-2xl border border-sand-200 px-3 py-5 text-sm font-semibold text-ink-700 transition hover:border-brand-300 hover:bg-brand-50"
              >
                <Icon name={l.icon} size={22} className="text-brand-600" />
                {l.label}
              </Link>
            ))}
          </Card.Body>
        </Card>
      </div>
    </div>
  )
}
