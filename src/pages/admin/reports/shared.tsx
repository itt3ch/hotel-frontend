import { useState } from 'react'
import { Button } from '@/components/ui'
import { formatPercent } from '@/lib/format'
import type { ISODate } from '@/types'

/** Фільтр періоду звіту: зміни застосовуються кнопкою, щоб не робити зайвих запитів. */
export function DateRangeFilter({
  value,
  onChange,
  allowEmpty,
}: {
  value: { date_from?: ISODate; date_to?: ISODate }
  onChange: (v: { date_from: ISODate; date_to: ISODate }) => void
  allowEmpty?: boolean
}) {
  const [from, setFrom] = useState(value.date_from ?? '')
  const [to, setTo] = useState(value.date_to ?? '')
  const invalid = (!allowEmpty && (!from || !to)) || Boolean(from && to && from > to)
  return (
    <div className="card flex flex-wrap items-end gap-3 p-4">
      <label className="flex flex-col gap-1 text-xs font-semibold text-ink-500 uppercase">
        Від
        <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold text-ink-500 uppercase">
        До
        <input type="date" className="input" min={from || undefined} value={to} onChange={(e) => setTo(e.target.value)} />
      </label>
      <Button disabled={invalid} onClick={() => onChange({ date_from: from, date_to: to })}>
        Показати
      </Button>
      {allowEmpty && (from || to) && (
        <Button
          variant="ghost"
          onClick={() => {
            setFrom('')
            setTo('')
            onChange({ date_from: '', date_to: '' })
          }}
        >
          За весь час
        </Button>
      )}
    </div>
  )
}

/** Відсоток з горизонтальною смужкою (для таблиць звітів). */
export function PercentBar({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="flex min-w-36 items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-sand-100">
        <div className="h-full rounded-full bg-[#b06f2e]" style={{ width: `${v}%` }} />
      </div>
      <span className="w-12 text-right text-xs font-semibold tabular-nums">{formatPercent(value)}</span>
    </div>
  )
}
