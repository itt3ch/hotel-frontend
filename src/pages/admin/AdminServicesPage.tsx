import { adminServicesApi } from '@/api'
import { CrudManager } from '@/components/admin/CrudManager'
import { Badge, Checkbox, Icon, SelectField, TextAreaField, TextField } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { PRICING_TYPE, SERVICE_CATEGORY } from '@/lib/dictionaries'
import { formatPrice } from '@/lib/format'
import type { PricingType, Service, ServiceCategory, ServicePayload } from '@/types'

interface ServiceForm extends Omit<ServicePayload, 'price'> {
  price: string
}

export default function AdminServicesPage() {
  return (
    <CrudManager<Service, ServicePayload, ServiceForm>
      title="Додаткові послуги"
      subtitle="Харчування, трансфер, SPA — те, що гість може додати до бронювання."
      labels={{ add: 'Додати послугу', create: 'Нова послуга', edit: 'Редагування послуги' }}
      queryKey={queryKeys.admin.services}
      publicKey={queryKeys.services}
      api={adminServicesApi}
      columns={[
        {
          key: 'name',
          header: 'Послуга',
          render: (s) => (
            <div>
              <p className="font-semibold">{s.name}</p>
              <p className="line-clamp-1 max-w-sm text-xs text-ink-400">{s.description}</p>
            </div>
          ),
        },
        {
          key: 'category',
          header: 'Категорія',
          render: (s) => (
            <span className="inline-flex items-center gap-1.5 text-ink-700">
              <Icon name={SERVICE_CATEGORY[s.category]?.icon ?? 'sparkle'} size={15} />
              {SERVICE_CATEGORY[s.category]?.label ?? s.category}
            </span>
          ),
        },
        { key: 'price', header: 'Ціна', align: 'right', render: (s) => <span className="font-semibold">{formatPrice(s.price)}</span> },
        { key: 'pricing_type', header: 'Тарифікація', render: (s) => PRICING_TYPE[s.pricing_type]?.label ?? s.pricing_type },
        {
          key: 'is_active',
          header: 'Статус',
          render: (s) => <Badge tone={s.is_active ? 'success' : 'neutral'}>{s.is_active ? 'Активна' : 'Прихована'}</Badge>,
        },
      ]}
      emptyForm={{ name: '', description: '', category: 'meal', price: '', pricing_type: 'per_stay', is_active: true }}
      toForm={(s) => ({ ...s, price: String(s.price) })}
      toPayload={(f) => ({
        name: f.name.trim(),
        description: f.description.trim(),
        category: f.category,
        price: Number(f.price),
        pricing_type: f.pricing_type,
        is_active: f.is_active,
      })}
      validate={(f) => (!f.name.trim() ? 'Вкажіть назву' : !(Number(f.price) >= 0) || f.price === '' ? 'Вкажіть коректну ціну' : null)}
      renderForm={(f, set) => (
        <>
          <TextField label="Назва" value={f.name} onChange={(e) => set({ name: e.target.value })} required />
          <TextAreaField label="Опис" rows={3} value={f.description} onChange={(e) => set({ description: e.target.value })} />
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField label="Категорія" value={f.category} onChange={(e) => set({ category: e.target.value as ServiceCategory })}>
              {Object.entries(SERVICE_CATEGORY).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </SelectField>
            <TextField label="Ціна, грн" type="number" min={0} step="0.01" value={f.price} onChange={(e) => set({ price: e.target.value })} required />
            <SelectField label="Тарифікація" value={f.pricing_type} onChange={(e) => set({ pricing_type: e.target.value as PricingType })}>
              {Object.entries(PRICING_TYPE).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </SelectField>
          </div>
          <Checkbox label="Послуга доступна для замовлення" checked={f.is_active} onChange={(e) => set({ is_active: e.target.checked })} />
        </>
      )}
    />
  )
}
