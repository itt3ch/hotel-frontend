import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns'
import type { DateRange, ISODate } from '@/types'

export const toISODate = (date: Date): ISODate => format(date, 'yyyy-MM-dd')
export const todayISO = (): ISODate => toISODate(new Date())
export const addDaysISO = (iso: ISODate, days: number): ISODate => toISODate(addDays(parseISO(iso), days))

export function nightsBetween(checkIn?: ISODate, checkOut?: ISODate): number {
  if (!checkIn || !checkOut) return 0
  return Math.max(0, differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn)))
}

/** Перетин інтервалів [a.in, a.out) та [b.in, b.out) — те саме правило, що й на бекенді. */
export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  return a.check_in < b.check_out && b.check_in < a.check_out
}

/** Чи зайнята конкретна ніч (дата заїзду ночі) одним із бронювань. */
export function isNightBooked(iso: ISODate, booked: DateRange[]): boolean {
  return booked.some((r) => r.check_in <= iso && iso < r.check_out)
}

export function firstDayOfMonthISO(date = new Date()): ISODate {
  return toISODate(new Date(date.getFullYear(), date.getMonth(), 1))
}

export function lastDayOfMonthISO(date = new Date()): ISODate {
  return toISODate(new Date(date.getFullYear(), date.getMonth() + 1, 0))
}
