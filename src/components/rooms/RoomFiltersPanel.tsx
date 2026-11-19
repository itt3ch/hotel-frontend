import { useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { useAmenities, useCategories } from '@/hooks/useCatalog'
import { addDaysISO, todayISO } from '@/lib/dates'
import { cn } from '@/lib/cn'
import type { RoomFilters } from '@/types'

interface Props {
  filters: RoomFilters
  onChange: (patch: Partial<RoomFilters>) => void
  onReset: () => void
  activeCount: number
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-sand-200 py-5 last:border-0">
      <p className="mb-3 text-xs font-bold tracking-widest text-ink-400 uppercase">{title}</p>
      {children}
    </div>
  )
}

/** Поле ціни: локальний стан, застосування по blur/Enter — щоб не смикати API на кожну цифру. */
function PriceInput({ value, placeholder, onCommit }: { value?: number; placeholder: string; onCommit: (v?: number) => void }) {
  const [draft, setDraft] = useState<string>(value?.toString() ?? '')
  const [prevValue, setPrevValue] = useState(value)
  if (prevValue !== value) {
    setPrevValue(value)
    setDraft(value?.toString() ?? '')
  }
  const commit = () => onCommit(draft === '' ? undefined : Math.max(0, Number(draft)))
  return (
    <input
      type="number"
      min={0}
      step={100}
      inputMode="numeric"
      className="input"
      placeholder={placeholder}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && commit()}
    />
  )
}

export function RoomFiltersPanel({ filters, onChange, onReset, activeCount }: Props) {
  const { data: categories = [] } = useCategories()
  const { data: amenities = [] } = useAmenities()
  const today = todayISO()

  const toggleAmenity = (id: number) => {
    const current = filters.amenities ?? []
    const next = current.includes(id) ? current.filter((a) => a !== id) : [...current, id]
    onChange({ amenities: next.length ? next : undefined })
  }

  return (
    <div className="card px-5 py-1">
      <div className="flex items-center justify-between border-b border-sand-200 py-4">
        <p className="font-semibold">Фільтри</p>
        {activeCount > 0 && (
          <button onClick={onReset} className="text-xs font-semibold text-brand-600 hover:underline">
            Скинути ({activeCount})
          </button>
        )}
      </div>

      <Section title="Дати проживання">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            aria-label="Дата заїзду"
            className="input px-2.5"
            min={today}
            value={filters.check_in ?? ''}
            onChange={(e) => {
              const v = e.target.value || undefined
              const patch: Partial<RoomFilters> = { check_in: v }
              if (v && (!filters.check_out || filters.check_out <= v)) patch.check_out = addDaysISO(v, 1)
              onChange(patch)
            }}
          />
          <input
            type="date"
            aria-label="Дата виїзду"
            className="input px-2.5"
            min={filters.check_in ? addDaysISO(filters.check_in, 1) : addDaysISO(today, 1)}
            value={filters.check_out ?? ''}
            onChange={(e) => onChange({ check_out: e.target.value || undefined })}
          />
        </div>
        {filters.check_in && filters.check_out ? (
          <p className="mt-2 text-xs text-sage-700">Показано лише вільні на ці дати номери</p>
        ) : (
          <p className="mt-2 text-xs text-ink-400">Вкажіть обидві дати, щоб перевірити наявність</p>
        )}
      </Section>

      <Section title="Категорія">
        <div className="flex flex-wrap gap-2">
          <Chip active={!filters.category_id} onClick={() => onChange({ category_id: undefined })}>
            Усі
          </Chip>
          {categories.map((c) => (
            <Chip key={c.id} active={filters.category_id === c.id} onClick={() => onChange({ category_id: c.id })}>
              {c.name}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Ціна за ніч, грн">
        <div className="grid grid-cols-2 gap-2">
          <PriceInput value={filters.min_price} placeholder="від" onCommit={(v) => onChange({ min_price: v })} />
          <PriceInput value={filters.max_price} placeholder="до" onCommit={(v) => onChange({ max_price: v })} />
        </div>
      </Section>

      <Section title="Кількість гостей">
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <Chip
              key={n}
              active={filters.guests === n}
              onClick={() => onChange({ guests: filters.guests === n ? undefined : n })}
            >
              {n === 5 ? '5+' : n}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Зручності">
        <div className="flex flex-wrap gap-2">
          {amenities.map((a) => {
            const active = filters.amenities?.includes(a.id) ?? false
            return (
              <Chip key={a.id} active={active} onClick={() => toggleAmenity(a.id)}>
                <Icon name={a.icon} size={14} /> {a.name}
              </Chip>
            )
          })}
        </div>
      </Section>

      {activeCount > 0 && (
        <div className="pb-4 lg:hidden">
          <Button variant="outline" className="w-full" onClick={onReset}>
            Скинути фільтри
          </Button>
        </div>
      )}
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
        active
          ? 'border-brand-600 bg-brand-600 text-white'
          : 'border-sand-300 bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50',
      )}
    >
      {children}
    </button>
  )
}
