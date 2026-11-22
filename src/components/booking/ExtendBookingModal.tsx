import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { bookingsApi, getErrorMessage } from '@/api'
import { Button, Modal, TextField } from '@/components/ui'
import { useExtendBooking } from '@/hooks/useBookings'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { addDaysISO, nightsBetween } from '@/lib/dates'
import { toast } from '@/lib/eventBus'
import { formatDate, formatPrice, nightsLabel } from '@/lib/format'
import type { Booking } from '@/types'
import { PriceBreakdown } from './PriceBreakdown'

/** Продовження проживання: нова дата виїзду → попередній розрахунок → підтвердження. */
export function ExtendBookingModal({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const minDate = addDaysISO(booking.check_out, 1)
  const [newCheckOut, setNewCheckOut] = useState(minDate)
  const debounced = useDebouncedValue(newCheckOut, 300)
  const valid = debounced >= minDate
  const extend = useExtendBooking()

  const quote = useQuery({
    queryKey: ['extend-quote', booking.id, debounced],
    queryFn: () => bookingsApi.extendQuote(booking.id, debounced),
    enabled: valid,
    retry: false,
  })

  const extraNights = nightsBetween(booking.check_out, newCheckOut)
  const diff = quote.data ? quote.data.total - booking.total_price : null

  const onConfirm = async () => {
    try {
      await extend.mutateAsync({ id: booking.id, newCheckOut: debounced })
      toast.success(`Проживання продовжено до ${formatDate(debounced)}`)
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Продовження проживання"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button onClick={onConfirm} loading={extend.isPending} disabled={!quote.data || quote.isFetching || debounced !== newCheckOut}>
            Підтвердити продовження
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <p className="text-sm text-ink-500">
          Номер №{booking.room.number}, поточний виїзд — <b className="text-ink-900">{formatDate(booking.check_out)}</b>.
          Вартість буде перераховано для всього проживання.
        </p>
        <TextField
          label="Нова дата виїзду"
          type="date"
          min={minDate}
          value={newCheckOut}
          onChange={(e) => setNewCheckOut(e.target.value)}
          hint={extraNights > 0 ? `+ ${nightsLabel(extraNights)}` : undefined}
        />
        {quote.error ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{getErrorMessage(quote.error)}</p>
        ) : quote.data ? (
          <div className="rounded-2xl border border-sand-200 p-4">
            <PriceBreakdown quote={quote.data} loading={quote.isFetching} />
            {diff !== null && (
              <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
                Доплата за продовження: <b>{formatPrice(Math.max(0, diff))}</b>
              </p>
            )}
          </div>
        ) : (
          <div className="h-32 animate-pulse rounded-2xl bg-sand-100" />
        )}
      </div>
    </Modal>
  )
}
