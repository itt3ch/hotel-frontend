import type { ReactNode } from 'react'
import { Icon } from './Icon'

export function StatCard({
  label,
  value,
  icon,
  hint,
}: {
  label: string
  value: ReactNode
  icon: string
  hint?: ReactNode
}) {
  return (
    <div className="card flex items-start gap-4 p-5">
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
        <Icon name={icon} size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wide text-ink-400 uppercase">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-ink-500">{hint}</p>}
      </div>
    </div>
  )
}
