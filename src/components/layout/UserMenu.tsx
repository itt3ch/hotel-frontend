import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ButtonLink, Icon } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { pointsLabel } from '@/lib/format'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function UserMenu() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <ButtonLink to="/login" variant="ghost" size="sm">
          Увійти
        </ButtonLink>
        <ButtonLink to="/register" size="sm" className="hidden sm:inline-flex">
          Реєстрація
        </ButtonLink>
      </div>
    )
  }

  const item = 'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-sand-100'

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-sand-200 bg-white py-1 pr-3 pl-1 transition hover:border-brand-300"
        aria-expanded={open}
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
          {initials(user.full_name) || '?'}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">{user.full_name.split(' ')[0]}</span>
        <Icon name="chevronDown" size={14} className="text-ink-400" />
      </button>
      {open && (
        <div
          className="absolute right-0 z-40 mt-2 w-64 animate-fade-in rounded-2xl border border-sand-200 bg-white p-2 shadow-pop"
          onClick={() => setOpen(false)}
        >
          <div className="mb-1 border-b border-sand-100 px-3 pt-1 pb-3">
            <p className="truncate text-sm font-semibold">{user.full_name}</p>
            <p className="truncate text-xs text-ink-400">{user.email}</p>
            {user.role === 'client' && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                <Icon name="gift" size={13} /> {pointsLabel(user.bonus_balance)}
              </p>
            )}
          </div>
          <Link to="/account" className={item}>
            <Icon name="user" size={16} /> Особистий кабінет
          </Link>
          {isAdmin && (
            <Link to="/admin" className={item}>
              <Icon name="chart" size={16} /> Адмін-панель
            </Link>
          )}
          <button
            className={`${item} w-full text-red-700 hover:bg-red-50`}
            onClick={() => {
              logout()
              navigate('/')
            }}
          >
            <Icon name="logout" size={16} /> Вийти
          </button>
        </div>
      )}
    </div>
  )
}
