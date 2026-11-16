import { useEffect, useState } from 'react'
import { appEvents, type ToastMessage } from '@/lib/eventBus'
import { cn } from '@/lib/cn'
import { Icon } from './Icon'

const STYLES = {
  success: { cls: 'border-sage-500/30 bg-white text-sage-700', icon: 'check' },
  error: { cls: 'border-red-200 bg-white text-red-700', icon: 'alert' },
  info: { cls: 'border-sand-300 bg-white text-ink-700', icon: 'info' },
} as const

/** Підписник (Observer) на подію `toast` глобальної шини. */
export function Toaster() {
  const [items, setItems] = useState<ToastMessage[]>([])

  useEffect(
    () =>
      appEvents.on('toast', (msg) => {
        setItems((prev) => [...prev.slice(-3), msg])
        window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== msg.id)), 4500)
      }),
    [],
  )

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={cn(
            'pointer-events-auto flex animate-fade-in items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-pop',
            STYLES[t.kind].cls,
          )}
          role="status"
        >
          <Icon name={STYLES[t.kind].icon} className="mt-0.5 shrink-0" />
          <span className="flex-1 text-ink-900">{t.text}</span>
          <button
            className="text-ink-300 hover:text-ink-700"
            onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
            aria-label="Закрити"
          >
            <Icon name="x" size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
