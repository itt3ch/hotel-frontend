import { useEffect, useState } from 'react'
import { getErrorMessage } from '@/api'
import { BookingCard } from '@/components/booking/BookingCard'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { ExtendBookingModal } from '@/components/booking/ExtendBookingModal'
import { ButtonLink, ConfirmDialog, EmptyState, Modal, QueryBoundary, Tabs } from '@/components/ui'
import { useCancelBooking, useMyBookings } from '@/hooks/useBookings'
import { toast } from '@/lib/eventBus'
import { formatDateRange } from '@/lib/format'
import type { Booking, BookingStatus } from '@/types'

type Filter = 'all' | 'active' | 'past'

const ACTIVE: BookingStatus[] = ['pending', 'confirmed', 'checked_in']
const MATCHERS: Record<Filter, (b: Booking) => boolean> = {
  all: () => true,
  active: (b) => ACTIVE.includes(b.status),
  past: (b) => !ACTIVE.includes(b.status),
}

export function BookingsTab({ highlightId }: { highlightId?: number }) {
  const query = useMyBookings()
  const cancel = useCancelBooking()
  const [filter, setFilter] = useState<Filter>('all')
  const [details, setDetails] = useState<Booking | null>(null)
  const [toCancel, setToCancel] = useState<Booking | null>(null)
  const [toExtend, setToExtend] = useState<Booking | null>(null)

  // Прокрутка до щойно створеного бронювання.
  useEffect(() => {
    if (!highlightId || !query.data) return
    document.getElementById(`booking-${highlightId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [highlightId, query.data])

  const onCancelConfirm = async () => {
    if (!toCancel) return
    try {
      await cancel.mutateAsync(toCancel.id)
      toast.success(`Бронювання №${toCancel.id} скасовано`)
      setToCancel(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <>
      <QueryBoundary query={query}>
        {(bookings) => {
          const visible = bookings.filter(MATCHERS[filter])
          return (
            <div className="space-y-5">
              <Tabs<Filter>
                value={filter}
                onChange={setFilter}
                items={[
                  { key: 'all', label: `Усі (${bookings.length})` },
                  { key: 'active', label: `Активні (${bookings.filter(MATCHERS.active).length})` },
                  { key: 'past', label: 'Архів' },
                ]}
              />
              {visible.length ? (
                <div className="space-y-4">
                  {visible.map((b) => (
                    <BookingCard
                      key={b.id}
                      booking={b}
                      highlighted={b.id === highlightId}
                      onDetails={() => setDetails(b)}
                      onCancel={() => setToCancel(b)}
                      onExtend={() => setToExtend(b)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon="calendar"
                  title="Бронювань тут немає"
                  description="Оберіть номер у каталозі — і ваша подорож з'явиться в цьому списку."
                  action={<ButtonLink to="/rooms">До каталогу</ButtonLink>}
                />
              )}
            </div>
          )
        }}
      </QueryBoundary>

      <Modal open={Boolean(details)} onClose={() => setDetails(null)} title={details ? `Бронювання №${details.id}` : ''}>
        {details && <BookingSummary booking={details} />}
      </Modal>

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Скасувати бронювання?"
        danger
        loading={cancel.isPending}
        confirmLabel="Так, скасувати"
        cancelLabel="Ні"
        onClose={() => setToCancel(null)}
        onConfirm={onCancelConfirm}
        message={
          toCancel && (
            <>
              Бронювання №{toCancel.id} ({formatDateRange(toCancel.check_in, toCancel.check_out)}) буде скасовано.
              {toCancel.bonus_used > 0 && ' Витрачені бонуси повернуться на ваш рахунок.'} Цю дію не можна відмінити.
            </>
          )
        }
      />

      {toExtend && <ExtendBookingModal booking={toExtend} onClose={() => setToExtend(null)} />}
    </>
  )
}
