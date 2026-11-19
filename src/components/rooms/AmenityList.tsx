import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { Amenity } from '@/types'

/** Компактний ряд іконок зручностей (для карток). */
export function AmenityIcons({ amenities, max = 5 }: { amenities: Amenity[]; max?: number }) {
  const shown = amenities.slice(0, max)
  const rest = amenities.length - shown.length
  return (
    <div className="flex items-center gap-1.5">
      {shown.map((a) => (
        <span key={a.id} title={a.name} className="grid size-8 place-items-center rounded-lg bg-sand-100 text-ink-500">
          <Icon name={a.icon} size={16} />
          <span className="sr-only">{a.name}</span>
        </span>
      ))}
      {rest > 0 && <span className="px-1 text-xs font-semibold text-ink-400">+{rest}</span>}
    </div>
  )
}

/** Повний список зручностей з підписами (сторінка номера). */
export function AmenityGrid({ amenities, className }: { amenities: Amenity[]; className?: string }) {
  if (!amenities.length) return <p className="text-sm text-ink-400">Зручності не вказані.</p>
  return (
    <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3', className)}>
      {amenities.map((a) => (
        <li key={a.id} className="flex items-center gap-3 rounded-xl border border-sand-200 bg-white px-3 py-2.5 text-sm">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
            <Icon name={a.icon} size={17} />
          </span>
          {a.name}
        </li>
      ))}
    </ul>
  )
}
