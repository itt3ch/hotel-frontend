import { useState } from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { uk } from 'date-fns/locale'
import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { addDaysISO, isNightBooked, toISODate, todayISO } from '@/lib/dates'
import type { DateRange, ISODate } from '@/types'

interface Props {
  booked: DateRange[]
  checkIn?: ISODate
  checkOut?: ISODate
  onChange: (range: { check_in?: ISODate; check_out?: ISODate }) => void
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']

/**
 * Календар доступності: ночі, зайняті іншими бронюваннями, недоступні.
 * Перший клік — дата заїзду, другий — дата виїзду. Діапазон не може
 * перетинати зайняті ночі (виїзд у день чужого заїзду — дозволено).
 */
export function AvailabilityCalendar({ booked, checkIn, checkOut, onChange }: Props) {
  const today = todayISO()
  const [month, setMonth] = useState(() => startOfMonth(checkIn ? parseISO(checkIn) : new Date()))
  const [hover, setHover] = useState<ISODate | null>(null)

  const selectingCheckOut = Boolean(checkIn && !checkOut)

  /** Перша зайнята ніч після дати заїзду — межа для дати виїзду. */
  const limit = (() => {
    if (!checkIn) return null
    let d = checkIn
    for (let i = 0; i < 366; i++) {
      if (isNightBooked(d, booked)) return d
      d = addDaysISO(d, 1)
    }
    return null
  })()

  const isDisabled = (iso: ISODate) => {
    if (iso < today) return true
    if (selectingCheckOut && checkIn) {
      if (iso <= checkIn) return isNightBooked(iso, booked) // дозволяємо перевибрати заїзд
      return limit !== null && iso > limit
    }
    return isNightBooked(iso, booked)
  }

  const onPick = (iso: ISODate) => {
    if (selectingCheckOut && checkIn && iso > checkIn) {
      onChange({ check_in: checkIn, check_out: iso })
    } else {
      onChange({ check_in: iso, check_out: undefined })
    }
  }

  const days = eachDayOfInterval({
    start: startOfWeek(month, { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  })
  const rangeEnd = checkOut ?? (selectingCheckOut ? hover : null)
  const canGoBack = month > startOfMonth(new Date())

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          disabled={!canGoBack}
          className="grid size-8 place-items-center rounded-lg hover:bg-sand-100 disabled:opacity-30"
          aria-label="Попередній місяць"
        >
          <Icon name="chevronLeft" size={16} />
        </button>
        <p className="text-sm font-bold capitalize">{format(month, 'LLLL yyyy', { locale: uk })}</p>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          className="grid size-8 place-items-center rounded-lg hover:bg-sand-100"
          aria-label="Наступний місяць"
        >
          <Icon name="chevronRight" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-1 text-[11px] font-bold text-ink-300 uppercase">
            {d}
          </span>
        ))}
        {days.map((day) => {
          const iso = toISODate(day)
          const inMonth = isSameMonth(day, month)
          const disabled = isDisabled(iso)
          const bookedNight = iso >= today && isNightBooked(iso, booked)
          const isStart = iso === checkIn
          const isEnd = iso === checkOut
          const inRange = Boolean(checkIn && rangeEnd && iso > checkIn && iso < rangeEnd)
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onPick(iso)}
              onMouseEnter={() => setHover(iso)}
              onMouseLeave={() => setHover(null)}
              title={bookedNight ? 'Зайнято' : undefined}
              className={cn(
                'relative mx-auto grid size-9 place-items-center rounded-xl text-sm tabular-nums transition',
                !inMonth && 'opacity-35',
                inRange && 'rounded-none bg-brand-50 text-brand-800',
                (isStart || isEnd) && 'bg-brand-600 font-bold text-white',
                !disabled && !isStart && !isEnd && !inRange && 'hover:bg-sand-100',
                disabled && 'cursor-not-allowed text-ink-300',
                bookedNight && !isStart && 'text-red-300 line-through decoration-red-300',
              )}
            >
              {format(day, 'd')}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded bg-brand-600" /> Обрано
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="text-red-300 line-through">12</span> Зайнято
        </span>
        <span>{selectingCheckOut ? 'Оберіть дату виїзду' : 'Оберіть дату заїзду'}</span>
      </div>
    </div>
  )
}
