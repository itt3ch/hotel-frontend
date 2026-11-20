import { useState } from 'react'
import { Icon, SmartImage } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { Photo } from '@/types'

export function RoomGallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [index, setIndex] = useState(0)
  const count = photos.length
  const current = photos[Math.min(index, Math.max(0, count - 1))]
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count)

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-sand-100">
        <SmartImage key={current?.id ?? 'none'} src={current?.url} alt={title} fallbackLabel={title} className="size-full animate-fade-in" />
        {count > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-900 shadow-card transition hover:bg-white"
              aria-label="Попереднє фото"
            >
              <Icon name="chevronLeft" />
            </button>
            <button
              onClick={() => go(1)}
              className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-900 shadow-card transition hover:bg-white"
              aria-label="Наступне фото"
            >
              <Icon name="chevronRight" />
            </button>
            <span className="absolute right-4 bottom-4 rounded-full bg-ink-900/60 px-2.5 py-1 text-xs font-semibold text-white">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setIndex(i)}
              className={cn(
                'h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition',
                i === index ? 'ring-brand-500' : 'opacity-70 ring-transparent hover:opacity-100',
              )}
              aria-label={`Фото ${i + 1}`}
            >
              <SmartImage src={p.url} alt="" className="size-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
