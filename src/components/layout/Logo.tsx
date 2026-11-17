import { Link } from 'react-router'
import { cn } from '@/lib/cn'

export function Logo({ light, to = '/' }: { light?: boolean; to?: string }) {
  return (
    <Link to={to} className="group flex items-center gap-2.5" aria-label="Готель «Ковила» — на головну">
      <span
        className={cn(
          'grid size-9 place-items-center rounded-xl font-display text-xl font-bold transition group-hover:rotate-[-6deg]',
          light ? 'bg-sand-50 text-brand-700' : 'bg-brand-600 text-sand-50',
        )}
      >
        К
      </span>
      <span className="leading-none">
        <span className={cn('block font-display text-2xl font-semibold', light ? 'text-sand-50' : 'text-ink-900')}>
          Ковила
        </span>
        <span className={cn('block text-[10px] font-bold tracking-[0.28em] uppercase', light ? 'text-sand-300' : 'text-brand-500')}>
          boutique hotel
        </span>
      </span>
    </Link>
  )
}
