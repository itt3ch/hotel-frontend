import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminAmenitiesApi, adminCategoriesApi, adminRoomsApi } from '@/api'
import { RoomForm } from '@/components/admin/RoomForm'
import { RoomPhotosManager } from '@/components/admin/RoomPhotosManager'
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Modal,
  PageHeader,
  QueryBoundary,
  SmartImage,
  type Column,
} from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { useAdminCrud } from '@/hooks/useAdminCrud'
import { formatPrice } from '@/lib/format'
import type { Room } from '@/types'

type Editing = { mode: 'create' } | { mode: 'edit'; id: number }

export default function AdminRoomsPage() {
  const { list, save, remove } = useAdminCrud(queryKeys.admin.rooms, adminRoomsApi, ['rooms'])
  const categories = useQuery({ queryKey: queryKeys.admin.categories, queryFn: adminCategoriesApi.list })
  const amenities = useQuery({ queryKey: queryKeys.admin.amenities, queryFn: adminAmenitiesApi.list })

  const [editing, setEditing] = useState<Editing | null>(null)
  const [toDelete, setToDelete] = useState<Room | null>(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  // Номер для редагування беремо з актуального списку — фото оновлюються «наживо».
  const editingRoom = editing?.mode === 'edit' ? list.data?.find((r) => r.id === editing.id) : undefined

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (list.data ?? []).filter(
      (r) =>
        (!categoryFilter || String(r.category.id) === categoryFilter) &&
        (!q || r.number.toLowerCase().includes(q) || r.title.toLowerCase().includes(q)),
    )
  }, [list.data, search, categoryFilter])

  const columns: Column<Room>[] = [
    {
      key: 'photo',
      header: '',
      render: (r) => <SmartImage src={r.photos[0]?.url} alt="" className="h-12 w-16 rounded-lg" />,
    },
    {
      key: 'number',
      header: 'Номер',
      render: (r) => (
        <div>
          <p className="font-semibold">
            № {r.number} · {r.title}
          </p>
          <p className="text-xs text-ink-400">
            {r.floor} поверх · {r.area} м² · {r.photos.length} фото
          </p>
        </div>
      ),
    },
    { key: 'category', header: 'Категорія', render: (r) => r.category.name },
    { key: 'capacity', header: 'Місць', align: 'center', render: (r) => r.capacity },
    { key: 'price', header: 'Ціна / ніч', align: 'right', render: (r) => <span className="font-semibold">{formatPrice(r.price_per_night)}</span> },
    {
      key: 'active',
      header: 'Статус',
      render: (r) => <Badge tone={r.is_active ? 'success' : 'neutral'}>{r.is_active ? 'Активний' : 'Неактивний'}</Badge>,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" icon="edit" onClick={() => setEditing({ mode: 'edit', id: r.id })}>
            Змінити
          </Button>
          <Button size="sm" variant="ghost" icon="trash" className="text-red-700 hover:bg-red-50" onClick={() => setToDelete(r)}>
            <span className="sr-only">Видалити</span>
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Каталог"
        title="Номери"
        subtitle="Номерний фонд готелю: ціни, місткість, зручності та фотографії."
        actions={
          <Button icon="plus" onClick={() => setEditing({ mode: 'create' })}>
            Додати номер
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Пошук за номером або назвою" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input w-auto" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">Усі категорії</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <QueryBoundary query={list}>
        {() => (
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={(r) => r.id}
            empty={<EmptyState icon="bed" title="Номерів не знайдено" />}
          />
        )}
      </QueryBoundary>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        size="lg"
        title={editing?.mode === 'edit' ? `Номер № ${editingRoom?.number ?? ''}` : 'Новий номер'}
      >
        {editing && (editing.mode === 'create' || editingRoom) && (
          <div className="space-y-8">
            <RoomForm
              key={editing.mode === 'edit' ? editing.id : 'new'}
              room={editingRoom}
              categories={categories.data ?? []}
              amenities={amenities.data ?? []}
              saving={save.isPending}
              onCancel={() => setEditing(null)}
              onSubmit={async (payload) => {
                const saved = await save.mutateAsync({ id: editingRoom?.id, payload })
                // Після створення переходимо в режим редагування, щоб одразу додати фото.
                if (editing.mode === 'create') setEditing({ mode: 'edit', id: saved.id })
              }}
            />
            <section className="border-t border-sand-200 pt-6">
              <h3 className="mb-3 font-sans text-base font-bold">Фотографії</h3>
              {editingRoom ? (
                <RoomPhotosManager room={editingRoom} />
              ) : (
                <p className="rounded-xl bg-sand-100 px-4 py-3 text-sm text-ink-500">Збережіть номер, щоб додати фотографії.</p>
              )}
            </section>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Видалити номер?"
        danger
        confirmLabel="Видалити"
        loading={remove.isPending}
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return
          try {
            await remove.mutateAsync(toDelete.id)
          } catch {
            // помилку вже показано тостом в onError мутації
          } finally {
            setToDelete(null)
          }
        }}
        message={
          toDelete && (
            <>
              Номер № {toDelete.number} буде видалено. Якщо для нього існують бронювання, його буде лише деактивовано
              (він зникне з каталогу, але залишиться в історії).
            </>
          )
        }
      />
    </div>
  )
}
