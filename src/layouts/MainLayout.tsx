import { Suspense } from 'react'
import { NavLink, Outlet, ScrollRestoration } from 'react-router'
import { Logo } from '@/components/layout/Logo'
import { UserMenu } from '@/components/layout/UserMenu'
import { PageSpinner } from '@/components/ui'
import { cn } from '@/lib/cn'

const NAV = [
  { to: '/', label: 'Головна', end: true },
  { to: '/rooms', label: 'Номери' },
  { to: '/account', label: 'Кабінет' },
]

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-200/80 bg-sand-50/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-semibold transition',
                  isActive ? 'text-brand-700' : 'text-ink-500 hover:text-ink-900',
                )
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <NavLink to="/rooms" className="rounded-lg px-2 py-2 text-sm font-semibold text-ink-500 md:hidden">
            Номери
          </NavLink>
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-20 bg-ink-900 text-sand-200">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sand-300/80">
            Бутик-готель у серці міста: 3 категорії номерів, власний SPA, сніданки з локальних продуктів і бонусна
            програма для постійних гостей.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-sand-50">Контакти</p>
          <p className="text-sand-300/80">вул. Степова, 12, Київ</p>
          <p className="text-sand-300/80">+380 44 123 45 67</p>
          <p className="text-sand-300/80">hello@kovyla.ua</p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-sand-50">Гостям</p>
          <p className="text-sand-300/80">Заїзд з 14:00, виїзд до 12:00</p>
          <p className="text-sand-300/80">Безкоштовне скасування</p>
          <p className="text-sand-300/80">Бонуси за кожне проживання</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-sand-300/60">
        © {new Date().getFullYear()} Готель «Ковила». Курсовий проєкт — система управління готелем.
      </div>
    </footer>
  )
}

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageSpinner />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
