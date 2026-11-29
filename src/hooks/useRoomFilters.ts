import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { RoomFilters, RoomSort } from '@/types'
import { ROOM_SORT } from '@/lib/dictionaries'

const num = (v: string | null) => {
  if (v === null || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

/** Синхронізує фільтри каталогу з query-рядком URL (можна ділитися посиланням). */
export function useRoomFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<RoomFilters>(() => parseFilters(params), [params])

  const update = useCallback(
    (patch: Partial<RoomFilters>) => {
      // Читаємо актуальний query-рядок, а не значення із замикання: blur поля ціни й клік
      // по іншому фільтру стаються в одному циклі подій, і друга зміна інакше затирала б першу.
      const next = { ...parseFilters(new URLSearchParams(window.location.search)), ...patch }
      const out = new URLSearchParams()
      for (const [key, value] of Object.entries(next)) {
        if (value === undefined || value === null || value === '') continue
        if (Array.isArray(value)) {
          if (value.length) out.set(key, value.join(','))
        } else out.set(key, String(value))
      }
      setParams(out, { replace: true })
    },
    [setParams],
  )

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams])

  /** Фільтри, що впливають на вибірку (без сортування) — для лічильника «активних». */
  const activeCount = Object.entries(filters).filter(([k, v]) => k !== 'sort' && v !== undefined).length

  return { filters, update, reset, activeCount }
}

function parseFilters(params: URLSearchParams): RoomFilters {
  const sort = params.get('sort')
  const amenities = (params.get('amenities') ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
  return {
    category_id: num(params.get('category_id')),
    min_price: num(params.get('min_price')),
    max_price: num(params.get('max_price')),
    guests: num(params.get('guests')),
    amenities: amenities.length ? amenities : undefined,
    check_in: params.get('check_in') || undefined,
    check_out: params.get('check_out') || undefined,
    sort: sort && sort in ROOM_SORT ? (sort as RoomSort) : undefined,
  }
}

/** Будує посилання на каталог з параметрами пошуку. */
export function catalogUrl(filters: Partial<RoomFilters>): string {
  const out = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '' || value === null) continue
    out.set(key, Array.isArray(value) ? value.join(',') : String(value))
  }
  const qs = out.toString()
  return qs ? `/rooms?${qs}` : '/rooms'
}
