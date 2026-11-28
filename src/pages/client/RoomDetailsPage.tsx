import { Link, useParams } from 'react-router'
import { BookingWidget } from '@/components/booking/BookingWidget'
import { AmenityGrid } from '@/components/rooms/AmenityList'
import { RoomGallery } from '@/components/rooms/RoomGallery'
import { Badge, ErrorState, Icon, PageSpinner } from '@/components/ui'
import { useBookedDates, useRoom } from '@/hooks/useCatalog'
import { CATEGORY_STYLE } from '@/lib/dictionaries'
import { formatDateRange, upToGuestsLabel } from '@/lib/format'
import { todayISO } from '@/lib/dates'
import { NotFoundPage } from '@/pages/StatusPages'
import { ApiError } from '@/api'

export default function RoomDetailsPage() {
  const id = Number(useParams().id)
  const roomQuery = useRoom(id)
  const bookedQuery = useBookedDates(id)

  if (!Number.isFinite(id)) return <NotFoundPage />
  if (roomQuery.isPending) return <PageSpinner />
  if (roomQuery.error instanceof ApiError && roomQuery.error.isNotFound) return <NotFoundPage />
  if (roomQuery.error || !roomQuery.data)
    return (
      <div className="container-page py-10">
        <ErrorState error={roomQuery.error} onRetry={() => roomQuery.refetch()} />
      </div>
    )

  const room = roomQuery.data
  const booked = bookedQuery.data ?? []
  const today = todayISO()
  const upcoming = booked.filter((b) => b.check_out > today).sort((a, b) => a.check_in.localeCompare(b.check_in))

  const facts = [
    { icon: 'users', label: 'Місткість', value: upToGuestsLabel(room.capacity) },
    { icon: 'area', label: 'Площа', value: `${room.area} м²` },
    { icon: 'floor', label: 'Поверх', value: room.floor },
    { icon: 'key', label: 'Номер', value: `№ ${room.number}` },
  ]

  return (
    <div className="container-page py-8">
      <nav className="mb-5 flex items-center gap-2 text-sm text-ink-400">
        <Link to="/" className="hover:text-ink-900">
          Головна
        </Link>
        <Icon name="chevronRight" size={14} />
        <Link to="/rooms" className="hover:text-ink-900">
          Номери
        </Link>
        <Icon name="chevronRight" size={14} />
        <span className="truncate text-ink-700">{room.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0 space-y-10">
          <RoomGallery photos={room.photos} title={room.title} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={CATEGORY_STYLE[room.category.code]?.tone ?? 'neutral'}>{room.category.name}</Badge>
              {!room.is_active && <Badge tone="danger">Недоступний для бронювання</Badge>}
            </div>
            <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{room.title}</h1>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="rounded-2xl border border-sand-200 bg-white px-4 py-3">
                  <p className="flex items-center gap-1.5 text-xs text-ink-400">
                    <Icon name={f.icon} size={14} /> {f.label}
                  </p>
                  <p className="mt-1 font-semibold">{f.value}</p>
                </div>
              ))}
            </div>
          </div>

          <section>
            <h2 className="mb-3 text-3xl font-semibold">Про номер</h2>
            <p className="leading-relaxed whitespace-pre-line text-ink-700">{room.description || 'Опис ще не додано.'}</p>
            {room.category.description && (
              <p className="mt-4 rounded-2xl bg-sand-100 px-5 py-4 text-sm text-ink-500">
                <b className="text-ink-700">Категорія «{room.category.name}».</b> {room.category.description}
              </p>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-3xl font-semibold">Зручності</h2>
            <AmenityGrid amenities={room.amenities} />
          </section>

          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-3 text-3xl font-semibold">Зайняті періоди</h2>
              <div className="flex flex-wrap gap-2">
                {upcoming.map((b) => (
                  <span key={`${b.check_in}-${b.check_out}`} className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                    {formatDateRange(b.check_in, b.check_out)}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside>
          <div id="booking">
            {room.is_active ? (
              <BookingWidget room={room} booked={booked} />
            ) : (
              <div className="card p-6 text-sm text-ink-500">Цей номер тимчасово не приймає бронювань.</div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
