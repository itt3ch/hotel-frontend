import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { PRICING_TYPE, SERVICE_CATEGORY } from '@/lib/dictionaries'
import { formatPrice } from '@/lib/format'
import type { Service, ServiceCategory } from '@/types'

interface Props {
  services: Service[]
  selected: Record<number, number> // service_id → quantity
  onChange: (next: Record<number, number>) => void
}

const ORDER: ServiceCategory[] = ['meal', 'transfer', 'spa', 'other']

/** Вибір додаткових послуг, згрупованих за категоріями, з кількістю. */
export function ServicePicker({ services, selected, onChange }: Props) {
  const groups = ORDER.map((cat) => ({ cat, items: services.filter((s) => s.category === cat && s.is_active) })).filter(
    (g) => g.items.length,
  )
  if (!groups.length) return <p className="text-sm text-ink-400">Додаткові послуги наразі недоступні.</p>

  const setQty = (id: number, qty: number) => {
    const next = { ...selected }
    if (qty <= 0) delete next[id]
    else next[id] = Math.min(qty, 20)
    onChange(next)
  }

  return (
    <div className="space-y-4">
      {groups.map(({ cat, items }) => (
        <div key={cat}>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-widest text-ink-400 uppercase">
            <Icon name={SERVICE_CATEGORY[cat].icon} size={14} /> {SERVICE_CATEGORY[cat].label}
          </p>
          <div className="space-y-2">
            {items.map((s) => {
              const qty = selected[s.id] ?? 0
              const active = qty > 0
              // Для «за гостя за ніч» кількість не має сенсу — лише вкл/викл.
              const quantifiable = s.pricing_type !== 'per_person_night'
              return (
                <div
                  key={s.id}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border px-3 py-2.5 transition',
                    active ? 'border-brand-300 bg-brand-50/60' : 'border-sand-200 bg-white',
                  )}
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 accent-brand-600"
                      checked={active}
                      onChange={(e) => setQty(s.id, e.target.checked ? 1 : 0)}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{s.name}</span>
                      <span className="block text-xs text-ink-400">
                        {formatPrice(s.price)} {PRICING_TYPE[s.pricing_type].unit}
                      </span>
                    </span>
                  </label>
                  {active && quantifiable && (
                    <div className="flex items-center rounded-lg border border-sand-300 bg-white">
                      <button
                        type="button"
                        className="grid size-7 place-items-center text-ink-500 hover:text-ink-900"
                        onClick={() => setQty(s.id, qty - 1)}
                        aria-label="Менше"
                      >
                        <Icon name="minus" size={13} />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        className="grid size-7 place-items-center text-ink-500 hover:text-ink-900"
                        onClick={() => setQty(s.id, qty + 1)}
                        aria-label="Більше"
                      >
                        <Icon name="plus" size={13} />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
