import { cn } from '@/lib/cn'
import { Icon } from './Icon'

export interface TabItem<K extends string> {
  key: K
  label: string
  icon?: string
}

export function Tabs<K extends string>({
  items,
  value,
  onChange,
}: {
  items: TabItem<K>[]
  value: K
  onChange: (key: K) => void
}) {
  return (
    <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-sand-200 bg-white p-1" role="tablist">
      {items.map((t) => (
        <button
          key={t.key}
          role="tab"
          aria-selected={t.key === value}
          onClick={() => onChange(t.key)}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition',
            t.key === value ? 'bg-brand-600 text-white shadow-sm' : 'text-ink-500 hover:bg-sand-100 hover:text-ink-900',
          )}
        >
          {t.icon && <Icon name={t.icon} size={16} />}
          {t.label}
        </button>
      ))}
    </div>
  )
}
