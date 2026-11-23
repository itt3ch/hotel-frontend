import { Badge, DataTable, EmptyState, Icon, QueryBoundary, type Column } from '@/components/ui'
import { useMyBonuses } from '@/hooks/useBookings'
import { cn } from '@/lib/cn'
import { BONUS_TYPE } from '@/lib/dictionaries'
import { formatDateTime, formatNumber, pointsLabel } from '@/lib/format'
import type { BonusTransaction } from '@/types'

const columns: Column<BonusTransaction>[] = [
  { key: 'created_at', header: 'Дата', render: (t) => <span className="text-ink-500">{formatDateTime(t.created_at)}</span> },
  {
    key: 'type',
    header: 'Тип',
    render: (t) => <Badge tone={BONUS_TYPE[t.type]?.tone ?? 'neutral'}>{BONUS_TYPE[t.type]?.label ?? t.type}</Badge>,
  },
  { key: 'description', header: 'Опис', render: (t) => t.description || '—' },
  {
    key: 'amount',
    header: 'Сума',
    align: 'right',
    render: (t) => (
      <span className={cn('font-bold tabular-nums', t.amount >= 0 ? 'text-sage-700' : 'text-red-700')}>
        {t.amount > 0 ? '+' : ''}
        {formatNumber(t.amount)}
      </span>
    ),
  },
]

export function BonusesTab() {
  const query = useMyBonuses()
  return (
    <QueryBoundary query={query}>
      {(data) => {
        const earned = data.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0)
        const spent = data.transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-sand-50 sm:col-span-1">
                <Icon name="gift" size={90} className="absolute -right-4 -bottom-4 opacity-15" />
                <p className="text-sm text-sand-200">Доступно зараз</p>
                <p className="mt-1 text-4xl font-bold">{formatNumber(data.balance)}</p>
                <p className="text-sm text-sand-200">{pointsLabel(data.balance)} = {formatNumber(data.balance)} грн знижки</p>
              </div>
              <div className="card p-6">
                <p className="text-sm text-ink-400">Усього отримано</p>
                <p className="mt-1 text-3xl font-bold text-sage-700">+{formatNumber(earned)}</p>
              </div>
              <div className="card p-6">
                <p className="text-sm text-ink-400">Усього використано</p>
                <p className="mt-1 text-3xl font-bold text-ink-700">−{formatNumber(spent)}</p>
              </div>
            </div>
            <div className="rounded-2xl bg-sand-100 px-5 py-4 text-sm text-ink-500">
              <b className="text-ink-700">Як це працює?</b> Після завершення проживання на рахунок нараховується відсоток від
              його вартості. Бонусами можна оплатити частину наступного бронювання (1 бонус = 1 грн). При скасуванні
              бронювання витрачені бонуси повертаються.
            </div>
            <div>
              <h3 className="mb-3 font-sans text-lg font-bold">Історія операцій</h3>
              <DataTable
                columns={columns}
                rows={data.transactions}
                rowKey={(t) => t.id}
                empty={<EmptyState icon="gift" title="Операцій ще не було" description="Бонуси з'являться після першого завершеного проживання." />}
              />
            </div>
          </div>
        )
      }}
    </QueryBoundary>
  )
}
