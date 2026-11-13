import type { Amenity, Category, DateRange, Room, RoomFilters, Service } from '@/types'
import { http } from './httpClient'

/** Фасад публічного каталогу: категорії, зручності, послуги, номери. */
export const catalogApi = {
  categories: () => http.get<Category[]>('/api/categories'),
  amenities: () => http.get<Amenity[]>('/api/amenities'),
  services: () => http.get<Service[]>('/api/services'),

  rooms: (filters: RoomFilters = {}, signal?: AbortSignal) =>
    http.get<Room[]>('/api/rooms', { ...filters }, signal),
  room: (id: number) => http.get<Room>(`/api/rooms/${id}`),
  bookedDates: (id: number) => http.get<DateRange[]>(`/api/rooms/${id}/booked-dates`),
}
