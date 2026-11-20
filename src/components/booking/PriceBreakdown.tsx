import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatPrice, formatSignedPrice, nightsLabel, pointsLabel } from '@/lib/format'
import type { PriceQuote } from '@/types'

/** Деталізований розрахунок вартості (рядки з бекенду + підсумок). */
export function PriceBreakdown({ quote, loading }: { quote: PriceQuote; loading?: boolean }) {
  return (
    <div className={cn('space-y-2 transition-opacity', loading && 'opacity-50')}>
      <p className="text-xs font-bold tracking-widest text-ink-400 uppercase">Розрахунок · {nightsLabel(quote.nights)}</p>
      <ul className="space-y-1.5 text-sm">
        {quote.lines.map((line, i) => (
          <li key={`${line.label}-${i}`} className="flex justify-between gap-4">
            <span className="text-ink-500">{line.label}</span>
            <span className={cn('shrink-0 font-semibold tabular-nums', line.amount < 0 && 'text-sage-700')}>
              {formatSignedPrice(line.amount)}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between border-t border-dashed border-sand-300 pt-3">
        <span className="font-semibold">До сплати</span>
        <span className="text-2xl font-bold tabular-nums">{formatPrice(quote.total)}</span>
      </div>
      {quote.bonus_to_earn > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-sage-700">
          <Icon name="gift" size={14} /> Після проживання ви отримаєте {pointsLabel(quote.bonus_to_earn)}
        </p>
      )}
    </div>
  )
}
