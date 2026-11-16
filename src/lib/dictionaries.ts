/**
 * Патерн Strategy (через таблиці відповідностей): для кожного значення
 * перелічуваного типу задається власна «стратегія» відображення —
 * підпис, тон бейджа, текст підтвердження тощо. Компоненти не містять
 * розгалужень `if/switch` за статусами, а беруть поведінку з цих мап.
 */
import type {
  AdminBookingAction,
  BonusTransactionType,
  BookingStatus,
  PricingType,
  RoomSort,
  ServiceCategory,
} from '@/types'

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

interface StatusStrategy {
  label: string
  tone: Tone
  description: string
}

export const BOOKING_STATUS: Record<BookingStatus, StatusStrategy> = {
  pending: { label: 'Очікує підтвердження', tone: 'warning', description: 'Заявку отримано, адміністратор її перевіряє.' },
  confirmed: { label: 'Підтверджено', tone: 'info', description: 'Номер закріплено за вами. Чекаємо на заїзд!' },
  checked_in: { label: 'Проживання', tone: 'brand', description: 'Ви зараз проживаєте в готелі.' },
  completed: { label: 'Завершено', tone: 'success', description: 'Проживання завершено, бонуси нараховано.' },
  cancelled: { label: 'Скасовано', tone: 'danger', description: 'Бронювання скасовано.' },
}

interface ActionStrategy {
  label: string
  variant: 'primary' | 'secondary' | 'danger'
  confirm: string
  success: string
}

export const ADMIN_BOOKING_ACTIONS: Record<AdminBookingAction, ActionStrategy> = {
  confirm: {
    label: 'Підтвердити',
    variant: 'primary',
    confirm: 'Підтвердити це бронювання?',
    success: 'Бронювання підтверджено',
  },
  check_in: {
    label: 'Заселити',
    variant: 'primary',
    confirm: 'Відмітити заселення гостя?',
    success: 'Гостя заселено',
  },
  complete: {
    label: 'Завершити',
    variant: 'secondary',
    confirm: 'Завершити проживання? Клієнту будуть нараховані бонуси.',
    success: 'Проживання завершено',
  },
  cancel: {
    label: 'Скасувати',
    variant: 'danger',
    confirm: 'Скасувати бронювання? Витрачені бонуси буде повернуто клієнту.',
    success: 'Бронювання скасовано',
  },
}

export const SERVICE_CATEGORY: Record<ServiceCategory, { label: string; icon: string }> = {
  meal: { label: 'Харчування', icon: 'meal' },
  transfer: { label: 'Трансфер', icon: 'car' },
  spa: { label: 'SPA та відпочинок', icon: 'spa' },
  other: { label: 'Інше', icon: 'sparkle' },
}

export const PRICING_TYPE: Record<PricingType, { label: string; unit: string }> = {
  per_stay: { label: 'За перебування', unit: 'за раз' },
  per_night: { label: 'За ніч', unit: 'за ніч' },
  per_person_night: { label: 'За гостя за ніч', unit: 'за гостя / ніч' },
}

export const BONUS_TYPE: Record<BonusTransactionType, { label: string; tone: Tone }> = {
  earn: { label: 'Нарахування', tone: 'success' },
  spend: { label: 'Списання', tone: 'warning' },
  refund: { label: 'Повернення', tone: 'info' },
  adjust: { label: 'Коригування', tone: 'neutral' },
}

export const ROOM_SORT: Record<RoomSort, string> = {
  price_asc: 'Спочатку дешевші',
  price_desc: 'Спочатку дорожчі',
  capacity: 'За місткістю',
}

/** Оформлення категорій номерів для відомих кодів (інші — нейтральне). */
export const CATEGORY_STYLE: Record<string, { tagline: string; tone: Tone }> = {
  economy: { tagline: 'Затишно та доступно', tone: 'neutral' },
  standard: { tagline: 'Комфорт для відпочинку й роботи', tone: 'info' },
  luxury: { tagline: 'Простір, вид і максимум сервісу', tone: 'brand' },
}

export const AMENITY_ICON_KEYS = ['wifi', 'tv', 'ac', 'minibar', 'balcony', 'jacuzzi', 'safe', 'kitchen', 'parking', 'coffee', 'bath', 'pet'] as const
