import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { ISODate, ServiceSelection } from '@/types'

export interface BookingDraft {
  check_in?: ISODate
  check_out?: ISODate
  guests: number
  services: Record<number, number>
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/

function parseServices(raw: string | null): Record<number, number> {
  const out: Record<number, number> = {}
  for (const part of (raw ?? '').split(',')) {
    const [id, qty] = part.split(':').map(Number)
    if (Number.isInteger(id) && id > 0 && Number.isInteger(qty) && qty > 0) out[id] = qty
  }
  return out
}

/**
 * Чернетка бронювання зберігається в URL (`?check_in=…&check_out=…&guests=…&services=1:2,4:1`),
 * тож після переадресації на вхід користувач повертається до тих самих параметрів.
 */
export function useBookingDraft() {
  const [params, setParams] = useSearchParams()

  const draft = useMemo<BookingDraft>(() => {
    const ci = params.get('check_in')
    const co = params.get('check_out')
    const guests = Number(params.get('guests'))
    return {
      check_in: ci && ISO_RE.test(ci) ? ci : undefined,
      check_out: co && ISO_RE.test(co) ? co : undefined,
      guests: Number.isInteger(guests) && guests > 0 ? guests : 1,
      services: parseServices(params.get('services')),
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<BookingDraft>) => {
      const next = { ...draft, ...patch }
      const out = new URLSearchParams()
      if (next.check_in) out.set('check_in', next.check_in)
      if (next.check_out) out.set('check_out', next.check_out)
      out.set('guests', String(next.guests))
      const svc = Object.entries(next.services)
        .map(([id, q]) => `${id}:${q}`)
        .join(',')
      if (svc) out.set('services', svc)
      setParams(out, { replace: true, preventScrollReset: true })
    },
    [draft, setParams],
  )

  const selections: ServiceSelection[] = useMemo(
    () => Object.entries(draft.services).map(([id, quantity]) => ({ service_id: Number(id), quantity })),
    [draft.services],
  )

  return { draft, update, selections }
}
