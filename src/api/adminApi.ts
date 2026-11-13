import type {
  AdminBookingAction,
  AdminBookingFilters,
  AdminUser,
  Amenity,
  AmenityPayload,
  BonusAdjustPayload,
  Booking,
  Category,
  CategoryPayload,
  CategoryPopularityReport,
  Dashboard,
  OccupancyReport,
  Photo,
  RegularCustomersReport,
  ReportRange,
  RevenueReport,
  Room,
  RoomPayload,
  Service,
  ServicePayload,
  Settings,
  User,
} from '@/types'
import { http } from './httpClient'

/**
 * Узагальнений CRUD-фасад для простих довідників адмінки.
 * Фабрика повертає однаковий інтерфейс для категорій, зручностей і послуг.
 */
export interface CrudApi<T, P> {
  list: () => Promise<T[]>
  create: (payload: P) => Promise<T>
  update: (id: number, payload: P) => Promise<T>
  remove: (id: number) => Promise<void>
}

function createCrudApi<T, P>(resource: string): CrudApi<T, P> {
  const base = `/api/admin/${resource}`
  return {
    list: () => http.get<T[]>(base),
    create: (payload) => http.post<T>(base, payload),
    update: (id, payload) => http.put<T>(`${base}/${id}`, payload),
    remove: (id) => http.delete(`${base}/${id}`),
  }
}

export const adminCategoriesApi = createCrudApi<Category, CategoryPayload>('categories')
export const adminAmenitiesApi = createCrudApi<Amenity, AmenityPayload>('amenities')
export const adminServicesApi = createCrudApi<Service, ServicePayload>('services')

export const adminRoomsApi = {
  ...createCrudApi<Room, RoomPayload>('rooms'),
  uploadPhoto: (roomId: number, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return http.upload<Photo>(`/api/admin/rooms/${roomId}/photos`, form)
  },
  addPhotoByUrl: (roomId: number, url: string) =>
    http.post<Photo>(`/api/admin/rooms/${roomId}/photos/url`, { url }),
  deletePhoto: (photoId: number) => http.delete(`/api/admin/photos/${photoId}`),
}

export const adminBookingsApi = {
  list: (filters: AdminBookingFilters = {}) => http.get<Booking[]>('/api/admin/bookings', { ...filters }),
  action: (id: number, action: AdminBookingAction) =>
    http.post<Booking>(`/api/admin/bookings/${id}/action`, { action }),
}

export const adminUsersApi = {
  list: (search?: string) => http.get<AdminUser[]>('/api/admin/users', { search }),
  adjustBonus: (id: number, payload: BonusAdjustPayload) =>
    http.put<User>(`/api/admin/users/${id}/bonus`, payload),
}

export const adminSettingsApi = {
  get: () => http.get<Settings>('/api/admin/settings'),
  update: (payload: Settings) => http.put<Settings>('/api/admin/settings', payload),
}

export const adminReportsApi = {
  dashboard: () => http.get<Dashboard>('/api/admin/dashboard'),
  occupancy: (range: ReportRange = {}) => http.get<OccupancyReport>('/api/admin/reports/occupancy', { ...range }),
  revenue: (year?: number) => http.get<RevenueReport>('/api/admin/reports/revenue', { year }),
  categoryPopularity: (range: ReportRange = {}) =>
    http.get<CategoryPopularityReport>('/api/admin/reports/category-popularity', { ...range }),
  regularCustomers: (minBookings?: number) =>
    http.get<RegularCustomersReport>('/api/admin/reports/regular-customers', { min_bookings: minBookings }),
}
