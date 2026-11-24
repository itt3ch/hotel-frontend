import { adminAmenitiesApi } from '@/api'
import { CrudManager } from '@/components/admin/CrudManager'
import { FormField, Icon, TextField } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { cn } from '@/lib/cn'
import { AMENITY_ICON_KEYS } from '@/lib/dictionaries'
import type { Amenity, AmenityPayload } from '@/types'

export default function AdminAmenitiesPage() {
  return (
    <CrudManager<Amenity, AmenityPayload, AmenityPayload>
      title="Зручності"
      subtitle="Що є в номері: Wi‑Fi, кондиціонер, мінібар тощо. Іконка відображається в каталозі."
      labels={{ add: 'Додати зручність', create: 'Нова зручність', edit: 'Редагування зручності' }}
      queryKey={queryKeys.admin.amenities}
      publicKey={queryKeys.amenities}
      api={adminAmenitiesApi}
      columns={[
        {
          key: 'icon',
          header: 'Іконка',
          render: (a) => (
            <span className="grid size-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
              <Icon name={a.icon} />
            </span>
          ),
        },
        { key: 'name', header: 'Назва', render: (a) => <span className="font-semibold">{a.name}</span> },
        { key: 'key', header: 'Ключ іконки', render: (a) => <code className="text-xs text-ink-500">{a.icon}</code> },
      ]}
      emptyForm={{ name: '', icon: 'wifi' }}
      toForm={(a) => ({ name: a.name, icon: a.icon })}
      toPayload={(f) => ({ name: f.name.trim(), icon: f.icon.trim() })}
      validate={(f) => (!f.name.trim() ? 'Вкажіть назву' : !f.icon.trim() ? 'Оберіть іконку' : null)}
      renderForm={(f, set) => (
        <>
          <TextField label="Назва" value={f.name} onChange={(e) => set({ name: e.target.value })} required />
          <FormField label="Іконка">
            {() => (
              <div className="grid grid-cols-6 gap-2">
                {AMENITY_ICON_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    title={key}
                    onClick={() => set({ icon: key })}
                    className={cn(
                      'grid h-12 place-items-center rounded-xl border transition',
                      f.icon === key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-sand-200 text-ink-500 hover:bg-sand-50',
                    )}
                  >
                    <Icon name={key} size={20} />
                  </button>
                ))}
              </div>
            )}
          </FormField>
          <TextField label="Або власний ключ" value={f.icon} onChange={(e) => set({ icon: e.target.value })} />
        </>
      )}
    />
  )
}
