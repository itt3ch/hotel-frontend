import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminBookingsApi, getErrorMessage } from '@/api'
import { Button, ConfirmDialog } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { ADMIN_BOOKING_ACTIONS } from '@/lib/dictionaries'
import { toast } from '@/lib/eventBus'
import type { AdminBookingAction, Booking } from '@/types'

const isAdminAction = (a: string): a is AdminBookingAction => a in ADMIN_BOOKING_ACTIONS

/**
 * Кнопки переходів стану бронювання. Набір кнопок визначає бекенд (`allowed_actions`,
 * State pattern на сервері), а вигляд і тексти — стратегії з ADMIN_BOOKING_ACTIONS.
 */
export function BookingActions({ booking, onDone }: { booking: Booking; onDone?: (b: Booking) => void }) {
  const queryClient = useQueryClient()
  const [pending, setPending] = useState<AdminBookingAction | null>(null)

  const mutation = useMutation({
    mutationFn: (action: AdminBookingAction) => adminBookingsApi.action(booking.id, action),
    onSuccess: async (updated, action) => {
      toast.success(`${ADMIN_BOOKING_ACTIONS[action].success} (№${booking.id})`)
      setPending(null)
      onDone?.(updated)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] }),
      ])
    },
    onError: (err) => {
      toast.error(getErrorMessage(err))
      setPending(null)
    },
  })

  const actions = booking.allowed_actions.filter(isAdminAction)
  if (!actions.length) return <span className="text-xs text-ink-300">—</span>

  return (
    <>
      <div className="flex flex-wrap justify-end gap-1.5">
        {actions.map((a) => (
          <Button
            key={a}
            size="sm"
            variant={ADMIN_BOOKING_ACTIONS[a].variant}
            onClick={(e) => {
              e.stopPropagation()
              setPending(a)
            }}
          >
            {ADMIN_BOOKING_ACTIONS[a].label}
          </Button>
        ))}
      </div>
      <ConfirmDialog
        open={pending !== null}
        title={pending ? `${ADMIN_BOOKING_ACTIONS[pending].label} — бронювання №${booking.id}` : ''}
        message={pending && ADMIN_BOOKING_ACTIONS[pending].confirm}
        danger={pending === 'cancel'}
        confirmLabel={pending ? ADMIN_BOOKING_ACTIONS[pending].label : undefined}
        cancelLabel="Назад"
        loading={mutation.isPending}
        onClose={() => setPending(null)}
        onConfirm={() => pending && mutation.mutate(pending)}
      />
    </>
  )
}
