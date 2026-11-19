import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, Icon } from '@/components/ui'
import { catalogUrl } from '@/hooks/useRoomFilters'
import { addDaysISO, todayISO } from '@/lib/dates'

/** Форма швидкого пошуку (головна сторінка) → каталог з фільтрами. */
export function SearchForm() {
  const navigate = useNavigate()
  const today = todayISO()
  const [checkIn, setCheckIn] = useState(addDaysISO(today, 1))
  const [checkOut, setCheckOut] = useState(addDaysISO(today, 3))
  const [guests, setGuests] = useState(2)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    navigate(catalogUrl({ check_in: checkIn, check_out: checkOut, guests }))
  }

  const field = 'flex flex-col gap-1 rounded-2xl px-4 py-2.5 transition hover:bg-sand-50'
  const label = 'flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-ink-400 uppercase'
  const input = 'bg-transparent text-sm font-semibold text-ink-900 outline-none'

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-1 rounded-3xl bg-white p-2 shadow-pop sm:grid-cols-[1fr_1fr_0.7fr_auto] sm:items-center"
    >
      <label className={field}>
        <span className={label}>
          <Icon name="calendar" size={13} /> Заїзд
        </span>
        <input
          type="date"
          className={input}
          min={today}
          value={checkIn}
          onChange={(e) => {
            setCheckIn(e.target.value)
            if (e.target.value >= checkOut) setCheckOut(addDaysISO(e.target.value, 1))
          }}
          required
        />
      </label>
      <label className={field}>
        <span className={label}>
          <Icon name="calendar" size={13} /> Виїзд
        </span>
        <input
          type="date"
          className={input}
          min={addDaysISO(checkIn || today, 1)}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          required
        />
      </label>
      <label className={field}>
        <span className={label}>
          <Icon name="users" size={13} /> Гостей
        </span>
        <select className={input} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" size="lg" icon="search" className="m-1 rounded-2xl">
        Знайти номер
      </Button>
    </form>
  )
}
