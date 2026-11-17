import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { Logo } from '@/components/layout/Logo'
import { Icon, PageSpinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/cn'

const SECTIONS = [
  {
    title: 'Операції',
    items: [
      { to: '/admin', label: 'Огляд', icon: 'home', end: true },
      { to: '/admin/bookings', label: 'Бронювання', icon: 'calendar' },
      { to: '/admin/users', label: 'Клієнти', icon: 'users' },
      { to: '/admin/reports', label: 'Звіти', icon: 'chart' },
    ],
  },
  {
    title: 'Каталог',
    items: [
      { to: '/admin/rooms', label: 'Номери', icon: 'bed' },
      { to: '/admin/categories', label: 'Категорії', icon: 'tag' },
      { to: '/admin/amenities', label: 'Зручності', icon: 'wifi' },
      { to: '/admin/services', label: 'Послуги', icon: 'spa' },
    ],
  },
  {
    title: 'Система',
    items: [{ to: '/admin/settings', label: 'Налаштування', icon: 'settings' }],
  },
]

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="flex h-full flex-col bg-ink-900 text-sand-200">
      <div className="px-5 py-5">
        <Logo light to="/admin" />
        <p className="mt-3 inline-flex rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-widest text-sand-300 uppercase">
          Адміністрування
        </p>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <p className="mb-2 px-3 text-[11px] font-bold tracking-widest text-sand-300/50 uppercase">{s.title}</p>
            <div className="space-y-0.5">
              {s.items.map((i) => (
                <NavLink
                  key={i.to}
                  to={i.to}
                  end={i.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                      isActive ? 'bg-sand-50 text-ink-900' : 'text-sand-300 hover:bg-white/8 hover:text-sand-50',
                    )
                  }
                >
                  <Icon name={i.icon} size={17} />
                  {i.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-semibold text-sand-50">{user?.full_name}</p>
        <p className="truncate text-xs text-sand-300/60">{user?.email}</p>
        <div className="mt-3 flex gap-2">
          <Link to="/" className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-center text-xs font-semibold hover:bg-white/15">
            На сайт
          </Link>
          <button
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-red-500/30"
          >
            Вийти
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="min-h-screen bg-sand-50 lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 animate-fade-in">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-sand-200 bg-sand-50/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 hover:bg-sand-100" aria-label="Меню">
          <Icon name="menu" />
        </button>
        <span className="font-display text-xl font-semibold">Ковила · Адмін</span>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <Suspense fallback={<PageSpinner />}>
          <Outlet />
        </Suspense>
      </main>
      <ScrollRestoration />
    </div>
  )
}
