/**
 * Типи, що дзеркально відображають схеми REST API (див. API_CONTRACT.md).
 */

export type Role = 'client' | 'admin'
export type ISODate = string // YYYY-MM-DD
export type ISODateTime = string

export interface User {
  id: number
  email: string
  full_name: string
  phone: string | null
  role: Role
  bonus_balance: number
  created_at: ISODateTime
}

export interface TokenResponse {
  access_token: string
  token_type: 'bearer'
  user: User
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload extends LoginPayload {
  full_name: string
  phone?: string
}

export interface ProfileUpdatePayload {
  full_name?: string
  phone?: string
}

export interface Category {
  id: number
  code: string
  name: string
  description: string
}
export type CategoryPayload = Omit<Category, 'id'>

export interface Amenity {
  id: number
  name: string
  icon: string
}
export type AmenityPayload = Omit<Amenity, 'id'>

export interface Photo {
  id: number
  url: string
}

export interface Room {
  id: number
  number: string
  title: string
  description: string
  category: Category
  price_per_night: number
  capacity: number
  floor: number
  area: number
  is_active: boolean
  amenities: Amenity[]
  photos: Photo[]
}

export interface RoomPayload {
  number: string
  title: string
  description: string
  category_id: number
  price_per_night: number
  capacity: number
  floor: number
  area: number
  is_active: boolean
  amenity_ids: number[]
}

export type RoomSort = 'price_asc' | 'price_desc' | 'capacity'

export interface RoomFilters {
  category_id?: number
  min_price?: number
  max_price?: number
  guests?: number
  amenities?: number[]
  check_in?: ISODate
  check_out?: ISODate
  sort?: RoomSort
}

export interface DateRange {
  check_in: ISODate
  check_out: ISODate
}

export type ServiceCategory = 'meal' | 'transfer' | 'spa' | 'other'
export type PricingType = 'per_stay' | 'per_night' | 'per_person_night'

export interface Service {
  id: number
  name: string
  description: string
  category: ServiceCategory
  price: number
  pricing_type: PricingType
  is_active: boolean
}
export type ServicePayload = Omit<Service, 'id'>

export interface ServiceSelection {
  service_id: number
  quantity: number
}

export interface BookingRequest {
  room_id: number
  check_in: ISODate
  check_out: ISODate
  guests: number
  services: ServiceSelection[]
  use_bonus: number
}

export interface PriceLine {
  label: string
  amount: number
}

export interface PriceQuote {
  nights: number
  room_cost: number
  services_cost: number
  discount: number
  bonus_used: number
  total: number
  bonus_to_earn: number
  lines: PriceLine[]
}

export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled'
export type ClientBookingAction = 'cancel' | 'extend'
export type AdminBookingAction = 'confirm' | 'check_in' | 'complete' | 'cancel'
export type BookingAction = AdminBookingAction | ClientBookingAction

export interface BookingService {
  service_id: number
  name: string
  quantity: number
  unit_price: number
  total: number
}

export interface RoomShort {
  id: number
  number: string
  title: string
  category_name: string
  photo_url: string | null
}

export interface UserShort {
  id: number
  full_name: string
  email: string
}

export interface Booking {
  id: number
  room: RoomShort
  user: UserShort
  check_in: ISODate
  check_out: ISODate
  guests: number
  status: BookingStatus
  nights: number
  room_cost: number
  services_cost: number
  discount: number
  bonus_used: number
  total_price: number
  bonus_earned: number
  services: BookingService[]
  created_at: ISODateTime
  allowed_actions: BookingAction[]
}

export type BonusTransactionType = 'earn' | 'spend' | 'refund' | 'adjust'

export interface BonusTransaction {
  id: number
  amount: number
  type: BonusTransactionType
  description: string
  created_at: ISODateTime
}

export interface BonusSummary {
  balance: number
  transactions: BonusTransaction[]
}

export interface Settings {
  bonus_earn_percent: number
  max_bonus_payment_percent: number
  long_stay_min_nights: number
  long_stay_discount_percent: number
  weekend_markup_percent: number
  free_cancellation_hours: number
}

/* ---------- Адміністрування ---------- */

export interface Dashboard {
  rooms_total: number
  rooms_occupied_today: number
  occupancy_today_percent: number
  bookings_pending: number
  bookings_active: number
  revenue_current_month: number
  clients_total: number
}

export interface AdminUser extends User {
  bookings_count: number
  total_spent: number
}

export interface BonusAdjustPayload {
  amount: number
  description: string
}

export interface AdminBookingFilters {
  status?: BookingStatus
  date_from?: ISODate
  date_to?: ISODate
  search?: string
}

export interface OccupancyByCategory {
  category: string
  rooms: number
  booked_nights: number
  available_nights: number
  occupancy_percent: number
}

export interface OccupancyByRoom {
  room_id: number
  room_number: string
  category: string
  booked_nights: number
  occupancy_percent: number
}

export interface OccupancyReport {
  date_from: ISODate
  date_to: ISODate
  total_rooms: number
  occupancy_percent: number
  by_category: OccupancyByCategory[]
  by_room: OccupancyByRoom[]
  daily: { date: ISODate; occupied: number; total: number }[]
}

export interface RevenueMonth {
  month: number
  label: string
  revenue: number
  bookings: number
}

export interface RevenueReport {
  year: number
  total: number
  bookings: number
  average_check: number
  months: RevenueMonth[]
}

export interface CategoryPopularityItem {
  category: string
  bookings: number
  nights: number
  revenue: number
  share_percent: number
}

export interface CategoryPopularityReport {
  items: CategoryPopularityItem[]
}

export interface RegularCustomer {
  user_id: number
  full_name: string
  email: string
  phone: string | null
  bookings: number
  nights: number
  total_spent: number
  bonus_balance: number
  last_stay: ISODate | null
}

export interface RegularCustomersReport {
  items: RegularCustomer[]
}

export interface ReportRange {
  date_from?: ISODate
  date_to?: ISODate
}
