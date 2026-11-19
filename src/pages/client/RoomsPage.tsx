import { useState } from 'react'
import { RoomCard, RoomCardSkeleton } from '@/components/rooms/RoomCard'
import { RoomFiltersPanel } from '@/components/rooms/RoomFiltersPanel'
import { Button, EmptyState, ErrorState, PageHeader } from '@/components/ui'
import { useRooms } from '@/hooks/useCatalog'
import { useRoomFilters } from '@/hooks/useRoomFilters'
import { ROOM_SORT } from '@/lib/dictionaries'
import { formatDateRange, nightsLabel, plural } from '@/lib/format'
import { nightsBetween } from '@/lib/dates'
import type { RoomSort } from '@/types'

export default function RoomsPage() {
  const { filters, update, reset, activeCount } = useRoomFilters()
  const [showFilters, setShowFilters] = useState(false)

  // Дати передаємо на бекенд лише парою — інакше перевірка доступності не має сенсу.
  const datesComplete = Boolean(filters.check_in && filters.check_out && filters.check_in < filters.check_out)
  const apiFilters = datesComplete ? filters : { ...filters, check_in: undefined, check_out: undefined }
  const { data: rooms, isPending, isFetching, error, refetch } = useRooms(apiFilters)

  // Параметри бронювання переносимо на сторінку номера.
  const carry = new URLSearchParams()
  if (datesComplete) {
    carry.set('check_in', filters.check_in!)
    carry.set('check_out', filters.check_out!)
  }
  if (filters.guests) carry.set('guests', String(filters.guests))
  const carryQs = carry.toString() ? `?${carry}` : ''

  return (
    <div className="container-page py-10">
      <PageHeader
        eyebrow="Каталог"
        title="Номери готелю"
        subtitle={
          datesComplete
            ? `Вільні номери на ${formatDateRange(filters.check_in!, filters.check_out!)} · ${nightsLabel(nightsBetween(filters.check_in, filters.check_out))}`
            : 'Оберіть дати, щоб побачити лише доступні для бронювання номери.'
        }
      />

      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <aside className={showFilters ? 'block' : 'hidden lg:block'}>
          <div className="lg:sticky lg:top-24">
            <RoomFiltersPanel filters={filters} onChange={update} onReset={reset} activeCount={activeCount} />
          </div>
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                icon="list"
                className="lg:hidden"
                onClick={() => setShowFilters((v) => !v)}
              >
                Фільтри{activeCount ? ` · ${activeCount}` : ''}
              </Button>
              <p className="text-sm text-ink-500">
                {rooms ? (
                  <>
                    Знайдено <b className="text-ink-900">{rooms.length}</b> {plural(rooms.length, ['номер', 'номери', 'номерів'])}
                  </>
                ) : (
                  'Пошук…'
                )}
                {isFetching && !isPending && <span className="ml-2 text-ink-300">оновлення…</span>}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-500">
              Сортування
              <select
                className="input w-auto py-2"
                value={filters.sort ?? ''}
                onChange={(e) => update({ sort: (e.target.value || undefined) as RoomSort | undefined })}
              >
                <option value="">За замовчуванням</option>
                {Object.entries(ROOM_SORT).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <ErrorState error={error} onRetry={() => refetch()} />
          ) : isPending ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <RoomCardSkeleton key={i} />
              ))}
            </div>
          ) : rooms && rooms.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} search={carryQs} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Нічого не знайдено"
              description="Спробуйте змінити дати або послабити фільтри."
              action={
                activeCount > 0 && (
                  <Button variant="outline" onClick={reset}>
                    Скинути фільтри
                  </Button>
                )
              }
            />
          )}
        </section>
      </div>
    </div>
  )
}
