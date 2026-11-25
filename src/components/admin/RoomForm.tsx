import { useState, type FormEvent } from 'react'
import { Button, Checkbox, FormField, Icon, SelectField, TextAreaField, TextField } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { Amenity, Category, Room, RoomPayload } from '@/types'

interface RoomFormState {
  number: string
  title: string
  description: string
  category_id: string
  price_per_night: string
  capacity: string
  floor: string
  area: string
  is_active: boolean
  amenity_ids: number[]
}

const toState = (room?: Room): RoomFormState => ({
  number: room?.number ?? '',
  title: room?.title ?? '',
  description: room?.description ?? '',
  category_id: room ? String(room.category.id) : '',
  price_per_night: room ? String(room.price_per_night) : '',
  capacity: room ? String(room.capacity) : '2',
  floor: room ? String(room.floor) : '1',
  area: room ? String(room.area) : '',
  is_active: room?.is_active ?? true,
  amenity_ids: room?.amenities.map((a) => a.id) ?? [],
})

function validate(s: RoomFormState): string | null {
  if (!s.number.trim()) return 'Вкажіть номер кімнати'
  if (!s.title.trim()) return 'Вкажіть назву'
  if (!s.category_id) return 'Оберіть категорію'
  if (!(Number(s.price_per_night) > 0)) return 'Ціна має бути більшою за 0'
  if (!(Number.isInteger(Number(s.capacity)) && Number(s.capacity) >= 1)) return 'Місткість — ціле число від 1'
  if (!(Number(s.area) > 0)) return 'Вкажіть площу'
  return null
}

interface Props {
  room?: Room
  categories: Category[]
  amenities: Amenity[]
  saving: boolean
  onSubmit: (payload: RoomPayload) => Promise<void>
  onCancel: () => void
}

export function RoomForm({ room, categories, amenities, saving, onSubmit, onCancel }: Props) {
  const [s, setS] = useState<RoomFormState>(() => toState(room))
  const [error, setError] = useState<string | null>(null)
  const set = (patch: Partial<RoomFormState>) => setS((prev) => ({ ...prev, ...patch }))

  const toggleAmenity = (id: number) =>
    set({ amenity_ids: s.amenity_ids.includes(id) ? s.amenity_ids.filter((a) => a !== id) : [...s.amenity_ids, id] })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const v = validate(s)
    if (v) return setError(v)
    setError(null)
    try {
      await onSubmit({
        number: s.number.trim(),
        title: s.title.trim(),
        description: s.description.trim(),
        category_id: Number(s.category_id),
        price_per_night: Number(s.price_per_night),
        capacity: Number(s.capacity),
        floor: Number(s.floor) || 0,
        area: Number(s.area),
        is_active: s.is_active,
        amenity_ids: s.amenity_ids,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Помилка збереження')
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
        <TextField label="Номер" value={s.number} onChange={(e) => set({ number: e.target.value })} placeholder="101" />
        <TextField label="Назва" value={s.title} onChange={(e) => set({ title: e.target.value })} placeholder="Стандарт з видом на парк" />
      </div>
      <TextAreaField label="Опис" value={s.description} onChange={(e) => set({ description: e.target.value })} />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Категорія" value={s.category_id} onChange={(e) => set({ category_id: e.target.value })}>
          <option value="">— оберіть —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <TextField label="Ціна за ніч, грн" type="number" min={0} step="1" value={s.price_per_night} onChange={(e) => set({ price_per_night: e.target.value })} />
        <TextField label="Місткість" type="number" min={1} max={12} value={s.capacity} onChange={(e) => set({ capacity: e.target.value })} />
        <TextField label="Поверх" type="number" value={s.floor} onChange={(e) => set({ floor: e.target.value })} />
        <TextField label="Площа, м²" type="number" min={1} step="0.1" value={s.area} onChange={(e) => set({ area: e.target.value })} />
        <div className="flex items-end pb-2.5">
          <Checkbox label="Доступний для бронювання" checked={s.is_active} onChange={(e) => set({ is_active: e.target.checked })} />
        </div>
      </div>
      <FormField label={`Зручності (${s.amenity_ids.length})`}>
        {() => (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {amenities.map((a) => {
              const on = s.amenity_ids.includes(a.id)
              return (
                <label
                  key={a.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition',
                    on ? 'border-brand-300 bg-brand-50' : 'border-sand-200 hover:bg-sand-50',
                  )}
                >
                  <input type="checkbox" className="accent-brand-600" checked={on} onChange={() => toggleAmenity(a.id)} />
                  <Icon name={a.icon} size={15} className="text-ink-500" />
                  {a.name}
                </label>
              )
            })}
          </div>
        )}
      </FormField>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          Закрити
        </Button>
        <Button type="submit" loading={saving}>
          {room ? 'Зберегти зміни' : 'Створити номер'}
        </Button>
      </div>
    </form>
  )
}
