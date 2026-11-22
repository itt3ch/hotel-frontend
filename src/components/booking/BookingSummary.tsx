import { formatDate, formatPrice, formatSignedPrice, guestsLabel, nightsLabel, pointsLabel } from '@/lib/format'
import { StatusBadge } from '@/components/ui'
import { BOOKING_STATUS } from '@/lib/dictionaries'
import type { Booking } from '@/types'

/** Детальна інформація про бронювання (використовується і клієнтом, і адміном). */
export function BookingSummary({ booking, showGuest }: { booking: Booking; showGuest?: boolean }) {
  const rows: [string, number][] = [
    [`Проживання (${nightsLabel(booking.nights)})`, booking.room_cost],
    ['Додаткові послуги', booking.services_cost],
  ]
  if (booking.discount) rows.push(['Знижка', -Math.abs(booking.discount)])
  if (booking.bonus_used) rows.push(['Оплачено бонусами', -Math.abs(booking.bonus_used)])

  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={booking.status} />
        <span className="text-xs text-ink-400">Створено {formatDate(booking.created_at, 'd MMM yyyy, HH:mm')}</span>
      </div>
      <p className="text-ink-500">{BOOKING_STATUS[booking.status]?.description}</p>

      <dl className="grid grid-cols-2 gap-3">
        <Info label="Номер" value={`№ ${booking.room.number} · ${booking.room.title}`} />
        <Info label="Категорія" value={booking.room.category_name} />
        <Info label="Заїзд" value={formatDate(booking.check_in, 'EEEEEE, d MMMM yyyy')} />
        <Info label="Виїзд" value={formatDate(booking.check_out, 'EEEEEE, d MMMM yyyy')} />
        <Info label="Гості" value={guestsLabel(booking.guests)} />
        <Info label="Тривалість" value={nightsLabel(booking.nights)} />
        {showGuest && <Info label="Клієнт" value={`${booking.user.full_name} (${booking.user.email})`} wide />}
      </dl>

      {booking.services.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold tracking-widest text-ink-400 uppercase">Послуги</p>
          <ul className="divide-y divide-sand-100 rounded-xl border border-sand-200">
            {booking.services.map((s) => (
              <li key={s.service_id} className="flex justify-between gap-3 px-3 py-2">
                <span>
                  {s.name} <span className="text-ink-400">× {s.quantity}</span>
                </span>
                <span className="font-semibold tabular-nums">{formatPrice(s.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl bg-sand-50 p-4">
        <ul className="space-y-1.5">
          {rows.map(([label, amount]) => (
            <li key={label} className="flex justify-between">
              <span className="text-ink-500">{label}</span>
              <span className="font-semibold tabular-nums">{formatSignedPrice(amount)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-baseline justify-between border-t border-dashed border-sand-300 pt-3">
          <span className="font-semibold">Разом</span>
          <span className="text-xl font-bold tabular-nums">{formatPrice(booking.total_price)}</span>
        </div>
        {booking.bonus_earned > 0 && (
          <p className="mt-2 text-xs text-sage-700">
            {booking.status === 'completed' ? 'Нараховано' : 'Буде нараховано'} {pointsLabel(booking.bonus_earned)}
          </p>
        )}
      </div>
    </div>
  )
}

function Info({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="text-xs text-ink-400">{label}</dt>
      <dd className="font-semibold first-letter:uppercase">{value}</dd>
    </div>
  )
}
