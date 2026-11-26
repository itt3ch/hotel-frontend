import { useState, type FormEvent } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminUsersApi, getErrorMessage } from '@/api'
import { Badge, Button, DataTable, EmptyState, Modal, PageHeader, QueryBoundary, TextField, type Column } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { toast } from '@/lib/eventBus'
import { formatDate, formatNumber, formatPrice, pointsLabel } from '@/lib/format'
import type { AdminUser } from '@/types'

function BonusAdjustModal({ user, onClose }: { user: AdminUser; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [sign, setSign] = useState<1 | -1>(1)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () => adminUsersApi.adjustBonus(user.id, { amount: sign * Math.round(Number(amount)), description: description.trim() }),
    onSuccess: async (updated) => {
      toast.success(`Баланс ${updated.full_name}: ${pointsLabel(updated.bonus_balance)}`)
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      onClose()
    },
    onError: (err) => setError(getErrorMessage(err)),
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!(Number(amount) > 0)) return setError('Вкажіть додатну кількість бонусів')
    if (!description.trim()) return setError('Вкажіть причину коригування')
    if (sign < 0 && Number(amount) > user.bonus_balance) return setError('Не можна списати більше, ніж є на балансі')
    setError(null)
    mutation.mutate()
  }

  const preview = user.bonus_balance + sign * (Math.round(Number(amount)) || 0)

  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title="Коригування бонусів"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" form="bonus-form" loading={mutation.isPending}>
            Застосувати
          </Button>
        </>
      }
    >
      <form id="bonus-form" onSubmit={submit} className="space-y-4">
        <p className="text-sm text-ink-500">
          {user.full_name} · поточний баланс <b className="text-ink-900">{formatNumber(user.bonus_balance)}</b>
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant={sign > 0 ? 'primary' : 'outline'} icon="plus" onClick={() => setSign(1)}>
            Нарахувати
          </Button>
          <Button variant={sign < 0 ? 'danger' : 'outline'} icon="minus" onClick={() => setSign(-1)}>
            Списати
          </Button>
        </div>
        <TextField label="Кількість бонусів" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
        <TextField label="Причина" placeholder="Компенсація, акція…" value={description} onChange={(e) => setDescription(e.target.value)} />
        <p className="rounded-xl bg-sand-100 px-4 py-2 text-sm">
          Новий баланс: <b>{formatNumber(preview)}</b>
        </p>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      </form>
    </Modal>
  )
}

export default function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const debounced = useDebouncedValue(search.trim())
  const [adjusting, setAdjusting] = useState<AdminUser | null>(null)
  const query = useQuery({
    queryKey: queryKeys.admin.users(debounced),
    queryFn: () => adminUsersApi.list(debounced || undefined),
    placeholderData: keepPreviousData,
  })

  const columns: Column<AdminUser>[] = [
    {
      key: 'name',
      header: 'Користувач',
      render: (u) => (
        <div>
          <p className="font-semibold">{u.full_name}</p>
          <p className="text-xs text-ink-400">{u.email}</p>
        </div>
      ),
    },
    { key: 'phone', header: 'Телефон', render: (u) => u.phone || '—' },
    {
      key: 'role',
      header: 'Роль',
      render: (u) => <Badge tone={u.role === 'admin' ? 'brand' : 'neutral'}>{u.role === 'admin' ? 'Адміністратор' : 'Клієнт'}</Badge>,
    },
    { key: 'bookings', header: 'Бронювань', align: 'center', render: (u) => u.bookings_count },
    { key: 'spent', header: 'Витрачено', align: 'right', render: (u) => formatPrice(u.total_spent) },
    { key: 'bonus', header: 'Бонуси', align: 'right', render: (u) => <span className="font-semibold">{formatNumber(u.bonus_balance)}</span> },
    { key: 'created', header: 'Реєстрація', render: (u) => <span className="text-xs text-ink-500">{formatDate(u.created_at)}</span> },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (u) =>
        u.role === 'client' && (
          <Button size="sm" variant="outline" icon="gift" onClick={() => setAdjusting(u)}>
            Бонуси
          </Button>
        ),
    },
  ]

  return (
    <div>
      <PageHeader eyebrow="Операції" title="Клієнти" subtitle="Користувачі системи, їхня активність і бонусні рахунки." />
      <input
        className="input mb-4 max-w-sm"
        placeholder="Пошук за ім'ям або email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <QueryBoundary query={query}>
        {(rows) => <DataTable columns={columns} rows={rows} rowKey={(u) => u.id} empty={<EmptyState icon="users" title="Користувачів не знайдено" />} />}
      </QueryBoundary>
      {adjusting && <BonusAdjustModal user={adjusting} onClose={() => setAdjusting(null)} />}
    </div>
  )
}
