import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { Tone } from '@/lib/dictionaries'
import { BOOKING_STATUS } from '@/lib/dictionaries'
import type { BookingStatus } from '@/types'

const TONES: Record<Tone, string> = {
  neutral: 'bg-sand-100 text-ink-700 ring-sand-300',
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  success: 'bg-sage-100 text-sage-700 ring-sage-500/25',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  info: 'bg-sky-50 text-sky-800 ring-sky-200',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Бейдж статусу бронювання: вигляд визначається стратегією з BOOKING_STATUS. */
export function StatusBadge({ status }: { status: BookingStatus }) {
  const meta = BOOKING_STATUS[status] ?? { label: status, tone: 'neutral' as Tone }
  return (
    <Badge tone={meta.tone}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {meta.label}
    </Badge>
  )
}
