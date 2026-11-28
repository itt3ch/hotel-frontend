import { format, parseISO, isValid } from 'date-fns'
import { uk } from 'date-fns/locale'

const priceFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2, minimumFractionDigits: 0 })
const numberFormatter = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 })

/** 12500 → «12 500 грн» */
export function formatPrice(value: number | null | undefined): string {
  return `${priceFormatter.format(Number(value ?? 0))} грн`
}

/** Ціна зі знаком для рядків розрахунку (знижки — з мінусом). */
export function formatSignedPrice(value: number): string {
  if (value < 0) return `− ${formatPrice(Math.abs(value))}`
  return formatPrice(value)
}

export function formatNumber(value: number | null | undefined): string {
  return numberFormatter.format(Number(value ?? 0))
}

export function formatPercent(value: number | null | undefined): string {
  return `${numberFormatter.format(Number(value ?? 0))}%`
}

function toDate(value: string | Date): Date | null {
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? date : null
}

/** «12 берез. 2026» */
export function formatDate(value: string | Date | null | undefined, pattern = 'd MMM yyyy'): string {
  if (!value) return '—'
  const date = toDate(value)
  return date ? format(date, pattern, { locale: uk }) : String(value)
}

export function formatDateTime(value: string | null | undefined): string {
  return formatDate(value, 'd MMM yyyy, HH:mm')
}

export function formatDateRange(from: string, to: string): string {
  return `${formatDate(from, 'd MMM')} — ${formatDate(to, 'd MMM yyyy')}`
}

/** Українська множина: plural(5, ['ніч', 'ночі', 'ночей']) → «ночей». */
export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (last > 1 && last < 5) return forms[1]
  if (last === 1) return forms[0]
  return forms[2]
}

export const nightsLabel = (n: number) => `${n} ${plural(n, ['ніч', 'ночі', 'ночей'])}`
export const guestsLabel = (n: number) => `${n} ${plural(n, ['гість', 'гості', 'гостей'])}`
export const bookingsLabel = (n: number) => `${n} ${plural(n, ['бронювання', 'бронювання', 'бронювань'])}`
export const pointsLabel = (n: number) => `${formatNumber(n)} ${plural(n, ['бонус', 'бонуси', 'бонусів'])}`
/** «до 1 гостя», «до 3 гостей» — після прийменника «до» завжди родовий відмінок. */
export const upToGuestsLabel = (n: number) => `до ${n} ${n === 1 ? 'гостя' : 'гостей'}`
