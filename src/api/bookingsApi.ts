import type { Booking, BookingRequest, ISODate, PriceQuote } from '@/types'
import { http } from './httpClient'

/** Фасад бронювань клієнта: розрахунок, створення, скасування, продовження. */
export const bookingsApi = {
  quote: (payload: BookingRequest) => http.post<PriceQuote>('/api/bookings/quote', payload),
  create: (payload: BookingRequest) => http.post<Booking>('/api/bookings', payload),
  my: () => http.get<Booking[]>('/api/bookings/my'),
  get: (id: number) => http.get<Booking>(`/api/bookings/${id}`),
  cancel: (id: number) => http.post<Booking>(`/api/bookings/${id}/cancel`),
  extendQuote: (id: number, newCheckOut: ISODate) =>
    http.post<PriceQuote>(`/api/bookings/${id}/extend/quote`, { new_check_out: newCheckOut }),
  extend: (id: number, newCheckOut: ISODate) =>
    http.post<Booking>(`/api/bookings/${id}/extend`, { new_check_out: newCheckOut }),
}
