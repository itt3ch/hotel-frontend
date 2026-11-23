import { useSearchParams } from 'react-router'
import { ButtonLink, Icon, Tabs } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { formatNumber } from '@/lib/format'
import { BonusesTab } from './account/BonusesTab'
import { BookingsTab } from './account/BookingsTab'
import { ProfileTab } from './account/ProfileTab'

type TabKey = 'bookings' | 'bonuses' | 'profile'
const TAB_KEYS: TabKey[] = ['bookings', 'bonuses', 'profile']

export default function AccountPage() {
  const { user, isAdmin } = useAuth()
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as TabKey | null
  const tab: TabKey = raw && TAB_KEYS.includes(raw) ? raw : 'bookings'
  const highlight = Number(params.get('booking')) || undefined

  if (!user) return null

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 rounded-[2rem] bg-ink-900 px-6 py-8 text-sand-50 sm:px-10">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-brand-300 uppercase">Особистий кабінет</p>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Вітаємо, {user.full_name.split(' ')[0]}!</h1>
          <p className="mt-2 text-sm text-sand-300">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <ButtonLink to="/admin" variant="secondary" icon="chart">
              Адмін-панель
            </ButtonLink>
          )}
          <button
            onClick={() => setParams({ tab: 'bonuses' })}
            className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-3 text-left transition hover:bg-white/15"
          >
            <Icon name="gift" size={26} className="text-brand-300" />
            <span>
              <span className="block text-xs text-sand-300">Бонусний баланс</span>
              <span className="block text-2xl font-bold">{formatNumber(user.bonus_balance)}</span>
            </span>
          </button>
          <ButtonLink to="/rooms" icon="plus">
            Нове бронювання
          </ButtonLink>
        </div>
      </div>

      <div className="mb-6">
        <Tabs<TabKey>
          value={tab}
          onChange={(key) => setParams({ tab: key })}
          items={[
            { key: 'bookings', label: 'Мої бронювання', icon: 'calendar' },
            { key: 'bonuses', label: 'Бонуси', icon: 'gift' },
            { key: 'profile', label: 'Профіль', icon: 'user' },
          ]}
        />
      </div>

      {tab === 'bookings' && <BookingsTab highlightId={highlight} />}
      {tab === 'bonuses' && <BonusesTab />}
      {tab === 'profile' && <ProfileTab key={user.id} user={user} />}
    </div>
  )
}
