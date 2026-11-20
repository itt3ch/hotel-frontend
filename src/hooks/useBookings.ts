import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { bookingsApi, usersApi } from '@/api'
import type { BookingRequest, ISODate } from '@/types'
import { useAuth } from './useAuth'
import { useDebouncedValue } from './useDebouncedValue'
import { queryKeys } from './queryKeys'

/** Живий розрахунок вартості: запит дебаунситься, попередній результат лишається на екрані. */
export function usePriceQuote(request: BookingRequest | null) {
  const debounced = useDebouncedValue(request, 300)
  return useQuery({
    queryKey: ['quote', debounced],
    queryFn: () => bookingsApi.quote(debounced!),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 10_000,
  })
}

export function useMyBookings() {
  const { user } = useAuth()
  return useQuery({ queryKey: queryKeys.myBookings, queryFn: bookingsApi.my, enabled: Boolean(user) })
}

export function useMyBonuses() {
  const { user } = useAuth()
  return useQuery({ queryKey: queryKeys.myBonuses, queryFn: usersApi.bonuses, enabled: Boolean(user) })
}

/** Після змін бронювання оновлюємо пов'язані дані: список, бонуси, зайняті дати, профіль. */
function useBookingInvalidation() {
  const queryClient = useQueryClient()
  const { refreshUser } = useAuth()
  return async (roomId?: number) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.myBookings }),
      queryClient.invalidateQueries({ queryKey: queryKeys.myBonuses }),
      queryClient.invalidateQueries({ queryKey: ['rooms'] }),
      roomId ? queryClient.invalidateQueries({ queryKey: queryKeys.bookedDates(roomId) }) : undefined,
      refreshUser(),
    ])
  }
}

export function useCreateBooking() {
  const invalidate = useBookingInvalidation()
  return useMutation({
    mutationFn: bookingsApi.create,
    onSuccess: (booking) => invalidate(booking.room.id),
  })
}

export function useCancelBooking() {
  const invalidate = useBookingInvalidation()
  return useMutation({
    mutationFn: (id: number) => bookingsApi.cancel(id),
    onSuccess: (booking) => invalidate(booking.room.id),
  })
}

export function useExtendBooking() {
  const invalidate = useBookingInvalidation()
  return useMutation({
    mutationFn: ({ id, newCheckOut }: { id: number; newCheckOut: ISODate }) => bookingsApi.extend(id, newCheckOut),
    onSuccess: (booking) => invalidate(booking.room.id),
  })
}
