import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '@/api'
import { Button, Icon } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useBookingDraft } from '@/hooks/useBookingDraft'
import { useCreateBooking, usePriceQuote } from '@/hooks/useBookings'
import { useServices } from '@/hooks/useCatalog'
import { cn } from '@/lib/cn'
import { nightsBetween, rangesOverlap } from '@/lib/dates'
import { toast } from '@/lib/eventBus'
import { formatDate, formatPrice, guestsLabel, pointsLabel } from '@/lib/format'
import type { BookingRequest, DateRange, Room } from '@/types'
import { AvailabilityCalendar } from './AvailabilityCalendar'
import { PriceBreakdown } from './PriceBreakdown'
import { ServicePicker } from './ServicePicker'

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-sand-200 px-5 py-5 last:border-0">
      <p className="mb-3 flex items-center gap-2 text-sm font-bold">
        <span className="grid size-6 place-items-center rounded-full bg-brand-600 text-xs text-white">{n}</span>
        {title}
      </p>
      {children}
    </div>
  )
}

export function BookingWidget({ room, booked }: { room: Room; booked: DateRange[] }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { draft, update, selections } = useBookingDraft()
  const { data: services = [] } = useServices()
  const createBooking = useCreateBooking()

  const [useBonus, setUseBonus] = useState(false)
  const [bonusAmount, setBonusAmount] = useState(0)

  const guests = Math.min(draft.guests, room.capacity)
  const nights = nightsBetween(draft.check_in, draft.check_out)
  const hasDates = Boolean(draft.check_in && draft.check_out && nights > 0)
  const conflict =
    hasDates && booked.some((b) => rangesOverlap({ check_in: draft.check_in!, check_out: draft.check_out! }, b))

  const canUseBonus = user?.role === 'client' && user.bonus_balance > 0
  const bonusToUse = canUseBonus && useBonus ? Math.max(0, Math.min(bonusAmount, user.bonus_balance)) : 0

  const request = useMemo<BookingRequest | null>(
    () =>
      hasDates && !conflict
        ? {
            room_id: room.id,
            check_in: draft.check_in!,
            check_out: draft.check_out!,
            guests,
            services: selections,
            use_bonus: bonusToUse,
          }
        : null,
    [hasDates, conflict, room.id, draft.check_in, draft.check_out, guests, selections, bonusToUse],
  )
  const quote = usePriceQuote(request)

  const onSubmit = async () => {
    if (!request) return
    if (!user) {
      toast.info('Увійдіть або зареєструйтесь, щоб завершити бронювання')
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`)
      return
    }
    try {
      const booking = await createBooking.mutateAsync(request)
      toast.success(`Бронювання №${booking.id} створено! Очікуйте підтвердження.`)
      navigate(`/account?tab=bookings&booking=${booking.id}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="bg-ink-900 px-5 py-4 text-sand-50">
        <p className="text-sm text-sand-300">Вартість від</p>
        <p className="text-3xl font-bold">
          {formatPrice(room.price_per_night)} <span className="text-base font-medium text-sand-300">/ ніч</span>
        </p>
      </div>

      <Step n={1} title="Дати проживання">
        <AvailabilityCalendar
          booked={booked}
          checkIn={draft.check_in}
          checkOut={draft.check_out}
          onChange={(r) => update({ check_in: r.check_in, check_out: r.check_out })}
        />
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-sand-100 px-3 py-2">
            <p className="text-[11px] font-bold text-ink-400 uppercase">Заїзд</p>
            <p className="font-semibold">{formatDate(draft.check_in)}</p>
          </div>
          <div className="rounded-xl bg-sand-100 px-3 py-2">
            <p className="text-[11px] font-bold text-ink-400 uppercase">Виїзд</p>
            <p className="font-semibold">{formatDate(draft.check_out)}</p>
          </div>
        </div>
        {conflict && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
            <Icon name="alert" size={14} className="mt-0.5 shrink-0" /> Обраний період перетинається з наявним бронюванням.
            Оберіть інші дати.
          </p>
        )}
      </Step>

      <Step n={2} title="Гості">
        <div className="flex items-center justify-between">
          <span className="text-sm text-ink-500">Максимум {guestsLabel(room.capacity)}</span>
          <div className="flex items-center rounded-xl border border-sand-300 bg-white">
            <button
              type="button"
              disabled={guests <= 1}
              onClick={() => update({ guests: guests - 1 })}
              className="grid size-9 place-items-center disabled:opacity-30"
              aria-label="Менше гостей"
            >
              <Icon name="minus" size={15} />
            </button>
            <span className="w-8 text-center font-semibold tabular-nums">{guests}</span>
            <button
              type="button"
              disabled={guests >= room.capacity}
              onClick={() => update({ guests: guests + 1 })}
              className="grid size-9 place-items-center disabled:opacity-30"
              aria-label="Більше гостей"
            >
              <Icon name="plus" size={15} />
            </button>
          </div>
        </div>
      </Step>

      <Step n={3} title="Додаткові послуги">
        <ServicePicker services={services} selected={draft.services} onChange={(s) => update({ services: s })} />
      </Step>

      {canUseBonus && (
        <Step n={4} title="Бонуси">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm">
              Ваш баланс: <b>{pointsLabel(user.bonus_balance)}</b>
              <span className="block text-xs text-ink-400">1 бонус = 1 грн; частка оплати бонусами обмежена правилами готелю</span>
            </span>
            <input
              type="checkbox"
              className="size-5 accent-brand-600"
              checked={useBonus}
              onChange={(e) => {
                setUseBonus(e.target.checked)
                if (e.target.checked && !bonusAmount) setBonusAmount(user.bonus_balance)
              }}
            />
          </label>
          {useBonus && (
            <div className="mt-3 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={user.bonus_balance}
                value={bonusAmount}
                onChange={(e) => setBonusAmount(Number(e.target.value))}
                className="flex-1 accent-brand-600"
              />
              <input
                type="number"
                min={0}
                max={user.bonus_balance}
                value={bonusAmount}
                onChange={(e) => setBonusAmount(Math.max(0, Math.min(user.bonus_balance, Number(e.target.value) || 0)))}
                className="input w-24 py-1.5"
              />
            </div>
          )}
          {useBonus && quote.data && quote.data.bonus_used < bonusToUse && (
            <p className="mt-2 text-xs text-amber-700">Буде списано {pointsLabel(quote.data.bonus_used)} — максимум для цього бронювання.</p>
          )}
        </Step>
      )}

      <div className="bg-sand-50 px-5 py-5">
        {!hasDates ? (
          <p className="text-center text-sm text-ink-400">Оберіть дати, щоб побачити вартість</p>
        ) : quote.error ? (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{getErrorMessage(quote.error)}</p>
        ) : quote.data ? (
          <PriceBreakdown quote={quote.data} loading={quote.isFetching} />
        ) : (
          <div className="h-28 animate-pulse rounded-xl bg-sand-100" />
        )}
        <Button
          size="lg"
          className={cn('mt-5 w-full')}
          disabled={!request || Boolean(quote.error) || !quote.data}
          loading={createBooking.isPending}
          onClick={onSubmit}
        >
          {user ? 'Забронювати' : 'Увійти та забронювати'}
        </Button>
        {user?.role === 'admin' && (
          <p className="mt-2 text-center text-xs text-ink-400">Ви увійшли як адміністратор — бронювання буде оформлено на ваш акаунт.</p>
        )}
      </div>
    </div>
  )
}
