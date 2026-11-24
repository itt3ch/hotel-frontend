import { adminCategoriesApi } from '@/api'
import { CrudManager } from '@/components/admin/CrudManager'
import { Badge, TextAreaField, TextField } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import type { Category, CategoryPayload } from '@/types'

export default function AdminCategoriesPage() {
  return (
    <CrudManager<Category, CategoryPayload, CategoryPayload>
      title="Категорії номерів"
      subtitle="Економ, стандарт, люкс та інші категорії, за якими групуються номери."
      labels={{ add: 'Додати категорію', create: 'Нова категорія', edit: 'Редагування категорії' }}
      queryKey={queryKeys.admin.categories}
      publicKey={queryKeys.categories}
      api={adminCategoriesApi}
      columns={[
        { key: 'name', header: 'Назва', render: (c) => <span className="font-semibold">{c.name}</span> },
        { key: 'code', header: 'Код', render: (c) => <Badge>{c.code}</Badge> },
        { key: 'description', header: 'Опис', render: (c) => <span className="line-clamp-2 max-w-md text-ink-500">{c.description || '—'}</span> },
      ]}
      emptyForm={{ code: '', name: '', description: '' }}
      toForm={(c) => ({ code: c.code, name: c.name, description: c.description ?? '' })}
      toPayload={(f) => ({ code: f.code.trim().toLowerCase(), name: f.name.trim(), description: f.description.trim() })}
      validate={(f) =>
        !f.name.trim() ? 'Вкажіть назву' : !/^[a-z0-9_-]+$/i.test(f.code.trim()) ? 'Код — латиниця, цифри, «_» або «-»' : null
      }
      deleteWarning={(c) => `Категорію «${c.name}» буде видалено. Якщо до неї прив'язані номери, сервер відхилить дію.`}
      renderForm={(f, set) => (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Назва" value={f.name} onChange={(e) => set({ name: e.target.value })} required />
            <TextField label="Код" value={f.code} onChange={(e) => set({ code: e.target.value })} hint="напр. economy, standard, luxury" required />
          </div>
          <TextAreaField label="Опис" value={f.description} onChange={(e) => set({ description: e.target.value })} />
        </>
      )}
    />
  )
}
