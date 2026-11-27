import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminSettingsApi, getErrorMessage } from '@/api'
import { Button, Card, PageHeader, QueryBoundary, TextField } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { toast } from '@/lib/eventBus'
import type { Settings } from '@/types'

type FieldDef = { key: keyof Settings; label: string; hint: string; suffix: string; max?: number }

const GROUPS: { title: string; subtitle: string; fields: FieldDef[] }[] = [
  {
    title: 'Бонусна програма',
    subtitle: 'Нарахування після завершення проживання та обмеження оплати бонусами.',
    fields: [
      { key: 'bonus_earn_percent', label: 'Нарахування бонусів', hint: 'Відсоток від суми бронювання', suffix: '%', max: 100 },
      { key: 'max_bonus_payment_percent', label: 'Макс. оплата бонусами', hint: 'Частка вартості, яку можна покрити бонусами', suffix: '%', max: 100 },
    ],
  },
  {
    title: 'Ціноутворення',
    subtitle: 'Правила розрахунку вартості проживання.',
    fields: [
      { key: 'long_stay_min_nights', label: 'Тривале проживання від', hint: 'Мінімальна кількість ночей для знижки', suffix: 'ночей' },
      { key: 'long_stay_discount_percent', label: 'Знижка за тривале проживання', hint: 'Від вартості проживання', suffix: '%', max: 100 },
      { key: 'weekend_markup_percent', label: 'Націнка вихідних', hint: 'Для ночей з п’ятниці та суботи', suffix: '%', max: 200 },
    ],
  },
  {
    title: 'Скасування',
    subtitle: 'Умови безкоштовного скасування бронювання.',
    fields: [{ key: 'free_cancellation_hours', label: 'Безкоштовне скасування', hint: 'За скільки годин до заїзду', suffix: 'год' }],
  },
]

function SettingsForm({ initial }: { initial: Settings }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<Record<keyof Settings, string>>(
    () => Object.fromEntries(Object.entries(initial).map(([k, v]) => [k, String(v)])) as Record<keyof Settings, string>,
  )
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: adminSettingsApi.update,
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.admin.settings, saved)
      toast.success('Налаштування збережено')
    },
    onError: (err) => setError(getErrorMessage(err)),
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const payload = {} as Settings
    for (const g of GROUPS)
      for (const f of g.fields) {
        const n = Number(form[f.key])
        if (form[f.key] === '' || !Number.isFinite(n) || n < 0 || (f.max !== undefined && n > f.max))
          return setError(`Некоректне значення поля «${f.label}»`)
        payload[f.key] = n
      }
    setError(null)
    mutation.mutate(payload)
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {GROUPS.map((g) => (
        <Card key={g.title}>
          <Card.Header title={g.title} subtitle={g.subtitle} />
          <Card.Body className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.fields.map((f) => (
              <TextField
                key={f.key}
                label={`${f.label}, ${f.suffix}`}
                type="number"
                min={0}
                max={f.max}
                step="any"
                hint={f.hint}
                value={form[f.key]}
                onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
              />
            ))}
          </Card.Body>
        </Card>
      ))}
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end">
        <Button type="submit" size="lg" loading={mutation.isPending}>
          Зберегти налаштування
        </Button>
      </div>
    </form>
  )
}

export default function SettingsPage() {
  const query = useQuery({ queryKey: queryKeys.admin.settings, queryFn: adminSettingsApi.get })
  return (
    <div className="max-w-5xl">
      <PageHeader eyebrow="Система" title="Налаштування" subtitle="Бізнес-правила, які застосовуються при розрахунку вартості та бонусів." />
      <QueryBoundary query={query}>{(settings) => <SettingsForm initial={settings} />}</QueryBoundary>
    </div>
  )
}
