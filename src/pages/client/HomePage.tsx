import { Link } from 'react-router'
import { RoomCard, RoomCardSkeleton } from '@/components/rooms/RoomCard'
import { SearchForm } from '@/components/rooms/SearchForm'
import { ButtonLink, Icon } from '@/components/ui'
import { useCategories, useRooms } from '@/hooks/useCatalog'
import { catalogUrl } from '@/hooks/useRoomFilters'
import { CATEGORY_STYLE } from '@/lib/dictionaries'

const HERO_IMG = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=70'

const CATEGORY_IMG: Record<string, string> = {
  economy: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=70',
  standard: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=70',
  luxury: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=70',
}

const PERKS = [
  { icon: 'gift', title: 'Бонусна програма', text: 'Повертаємо частину вартості бонусами — оплачуйте ними наступні проживання.' },
  { icon: 'clock', title: 'Гнучке скасування', text: 'Безкоштовне скасування до заїзду прямо з особистого кабінету.' },
  { icon: 'spa', title: 'Сервіс без меж', text: 'Сніданки, трансфер з аеропорту, SPA-процедури — додайте до бронювання в один клік.' },
  { icon: 'calendar', title: 'Довше — вигідніше', text: 'Знижка на тривале проживання розраховується автоматично.' },
]

function CategoryHighlights() {
  const { data: categories, isPending } = useCategories()
  if (isPending) return <div className="grid gap-5 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-72 animate-pulse rounded-3xl bg-sand-100" />)}</div>
  if (!categories?.length) return null
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {categories.map((c) => (
        <Link
          key={c.id}
          to={catalogUrl({ category_id: c.id })}
          className="group relative flex h-80 overflow-hidden rounded-3xl bg-ink-900"
        >
          {CATEGORY_IMG[c.code] && (
            <img
              src={CATEGORY_IMG[c.code]}
              alt=""
              loading="lazy"
              onError={(e) => (e.currentTarget.style.display = 'none')}
              className="absolute inset-0 size-full object-cover opacity-75 transition duration-700 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900/90 via-ink-900/20 to-transparent" />
          <div className="relative mt-auto p-6 text-sand-50">
            <p className="text-xs font-bold tracking-[0.2em] text-brand-300 uppercase">
              {CATEGORY_STYLE[c.code]?.tagline ?? 'Категорія номерів'}
            </p>
            <h3 className="mt-1 text-4xl font-semibold">{c.name}</h3>
            <p className="mt-2 line-clamp-2 text-sm text-sand-200/90">{c.description}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:gap-2.5">
              Обрати номер <Icon name="arrowRight" size={15} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}

function FeaturedRooms() {
  const { data: rooms, isPending, error } = useRooms({ sort: 'price_desc' })
  if (error) return null
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {isPending
        ? [0, 1, 2].map((i) => <RoomCardSkeleton key={i} />)
        : rooms?.slice(0, 3).map((r) => <RoomCard key={r.id} room={r} />)}
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-900">
        <img
          src={HERO_IMG}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover opacity-55"
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-900/30 via-ink-900/40 to-ink-900/85" />
        <div className="container-page flex min-h-[78vh] flex-col justify-end pt-28 pb-14">
          <p className="text-xs font-bold tracking-[0.3em] text-brand-300 uppercase">Бутик-готель · Київ</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1.02] font-semibold text-sand-50 sm:text-7xl">
            Тиша степу посеред міста
          </h1>
          <p className="mt-5 max-w-xl text-base text-sand-200/90 sm:text-lg">
            Затишні номери трьох категорій, сніданки з місцевих продуктів і SPA. Обирайте дати — решту ми візьмемо на себе.
          </p>
          <div className="mt-10 max-w-4xl">
            <SearchForm />
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-brand-500 uppercase">Категорії</p>
            <h2 className="mt-1 text-4xl font-semibold sm:text-5xl">Номер під ваш настрій</h2>
          </div>
          <ButtonLink to="/rooms" variant="outline" iconRight="arrowRight">
            Усі номери
          </ButtonLink>
        </div>
        <CategoryHighlights />
      </section>

      <section className="bg-sand-100/70 py-20">
        <div className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map((p) => (
            <div key={p.title} className="rounded-3xl bg-white p-6 shadow-card">
              <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <Icon name={p.icon} size={22} />
              </div>
              <h3 className="mt-5 font-sans text-lg font-bold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page py-20">
        <div className="mb-10">
          <p className="text-xs font-bold tracking-[0.2em] text-brand-500 uppercase">Вибір гостей</p>
          <h2 className="mt-1 text-4xl font-semibold sm:text-5xl">Найкращі номери</h2>
        </div>
        <FeaturedRooms />
      </section>
    </>
  )
}
