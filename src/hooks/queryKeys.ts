import type { AdminBookingFilters, ReportRange, RoomFilters } from '@/types'

/** Централізована фабрика ключів кешу TanStack Query. */
export const queryKeys = {
  categories: ['categories'] as const,
  amenities: ['amenities'] as const,
  services: ['services'] as const,
  rooms: (filters: RoomFilters) => ['rooms', filters] as const,
  room: (id: number) => ['room', id] as const,
  bookedDates: (id: number) => ['room', id, 'booked-dates'] as const,

  myBookings: ['me', 'bookings'] as const,
  myBonuses: ['me', 'bonuses'] as const,

  admin: {
    all: ['admin'] as const,
    dashboard: ['admin', 'dashboard'] as const,
    rooms: ['admin', 'rooms'] as const,
    categories: ['admin', 'categories'] as const,
    amenities: ['admin', 'amenities'] as const,
    services: ['admin', 'services'] as const,
    bookings: (filters: AdminBookingFilters) => ['admin', 'bookings', filters] as const,
    users: (search: string) => ['admin', 'users', search] as const,
    settings: ['admin', 'settings'] as const,
    occupancy: (range: ReportRange) => ['admin', 'reports', 'occupancy', range] as const,
    revenue: (year: number) => ['admin', 'reports', 'revenue', year] as const,
    popularity: (range: ReportRange) => ['admin', 'reports', 'popularity', range] as const,
    regulars: (min: number) => ['admin', 'reports', 'regulars', min] as const,
  },
}
