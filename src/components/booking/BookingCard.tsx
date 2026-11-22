import { Link } from 'react-router'
import { Button, Icon, SmartImage, StatusBadge } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDateRange, formatPrice, guestsLabel, nightsLabel } from '@/lib/format'
import type { Booking } from '@/types'

interface Props {
  booking: Booking
  highlighted?: boolean
  onDetails: () => void
  onCancel: () => void
  onExtend: () => void
}

/** Картка бронювання в кабінеті; кнопки дій визначаються полем `allowed_actions` з API. */
export function BookingCard({ booking, highlighted, onDetails, onCancel, onExtend }: Props) {
  const can = (a: 'cancel' | 'extend') => booking.allowed_actions.includes(a)
  return (
    <article
      id={`booking-${booking.id}`}
      className={cn(
        'card flex flex-col overflow-hidden sm:flex-row',
        highlighted && 'ring-2 ring-brand-500 ring-offset-2 ring-offset-sand-50',
      )}
    >
      <Link to={`/rooms/${booking.room.id}`} className="block shrink-0 sm:w-52">
        <SmartImage src={booking.room.photo_url} alt={booking.room.title} className="h-40 w-full sm:h-full" fallbackLabel={`№ ${booking.room.number}`} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-400">
              Бронювання №{booking.id} · {booking.room.category_name}
            </p>
            <h3 className="font-sans text-lg font-bold">
              {booking.room.title} <span className="font-medium text-ink-400">№ {booking.room.number}</span>
            </h3>
          </div>
          <StatusBadge status={booking.status} />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="calendar" size={15} /> {formatDateRange(booking.check_in, booking.check_out)}
          </span>
          <span>{nightsLabel(booking.nights)}</span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="users" size={15} /> {guestsLabel(booking.guests)}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-2">
          <p className="text-xl font-bold">{formatPrice(booking.total_price)}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="ghost" onClick={onDetails}>
              Деталі
            </Button>
            {can('extend') && (
              <Button size="sm" variant="outline" icon="plus" onClick={onExtend}>
                Продовжити
              </Button>
            )}
            {can('cancel') && (
              <Button size="sm" variant="danger" onClick={onCancel}>
                Скасувати
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
