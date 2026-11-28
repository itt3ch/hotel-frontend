import { Link } from 'react-router'
import { Badge, Icon, SmartImage } from '@/components/ui'
import { CATEGORY_STYLE } from '@/lib/dictionaries'
import { formatPrice, upToGuestsLabel } from '@/lib/format'
import type { Room } from '@/types'
import { AmenityIcons } from './AmenityList'

export function RoomCard({ room, search = '' }: { room: Room; search?: string }) {
  const tone = CATEGORY_STYLE[room.category.code]?.tone ?? 'neutral'
  return (
    <Link
      to={`/rooms/${room.id}${search}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-pop"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage
          src={room.photos[0]?.url}
          alt={room.title}
          fallbackLabel={`№ ${room.number}`}
          className="size-full transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3">
          <Badge tone={tone} className="bg-white/95 backdrop-blur">
            {room.category.name}
          </Badge>
        </div>
        {room.photos.length > 1 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-ink-900/60 px-2 py-0.5 text-xs font-semibold text-white">
            <Icon name="image" size={12} /> {room.photos.length}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl leading-tight font-semibold">{room.title}</h3>
          <span className="shrink-0 rounded-lg bg-sand-100 px-2 py-1 text-xs font-bold text-ink-500">№ {room.number}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="users" size={15} /> {upToGuestsLabel(room.capacity)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="area" size={15} /> {room.area} м²
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Icon name="floor" size={15} /> {room.floor} поверх
          </span>
        </div>
        <div className="mt-4">
          <AmenityIcons amenities={room.amenities} />
        </div>
        <div className="mt-auto flex items-end justify-between pt-5">
          <p>
            <span className="text-2xl font-bold text-ink-900">{formatPrice(room.price_per_night)}</span>
            <span className="text-sm text-ink-400"> / ніч</span>
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 group-hover:gap-2">
            Детальніше <Icon name="arrowRight" size={15} />
          </span>
        </div>
      </div>
    </Link>
  )
}

export function RoomCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-sand-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-sand-100" />
      <div className="space-y-3 p-5">
        <div className="h-6 w-2/3 animate-pulse rounded bg-sand-100" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-sand-100" />
        <div className="h-8 w-3/4 animate-pulse rounded bg-sand-100" />
      </div>
    </div>
  )
}
