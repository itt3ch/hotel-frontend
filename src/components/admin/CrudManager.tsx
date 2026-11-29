import { useState, type FormEvent, type ReactNode } from 'react'
import type { QueryKey } from '@tanstack/react-query'
import { getErrorMessage, type CrudApi } from '@/api'
import { Button, ConfirmDialog, DataTable, EmptyState, Modal, PageHeader, QueryBoundary, type Column } from '@/components/ui'
import { useAdminCrud } from '@/hooks/useAdminCrud'

export interface CrudConfig<T extends { id: number }, P, F> {
  title: string
  subtitle?: string
  /** Підписи: кнопка «Додати …», заголовки форми створення/редагування. */
  labels: { add: string; create: string; edit: string }
  queryKey: QueryKey
  publicKey?: QueryKey
  api: CrudApi<T, P>
  columns: Column<T>[]
  emptyForm: F
  toForm: (entity: T) => F
  toPayload: (form: F) => P
  validate?: (form: F) => string | null
  renderForm: (form: F, set: (patch: Partial<F>) => void) => ReactNode
  deleteWarning?: (entity: T) => ReactNode
}

/**
 * Шаблон сторінки керування довідником (Template Method на рівні компонентів):
 * загальний алгоритм (список → модальна форма → збереження → видалення) фіксований,
 * а конкретні сторінки підставляють лише колонки, форму та перетворення даних.
 */
export function CrudManager<T extends { id: number }, P, F>(config: CrudConfig<T, P, F>) {
  const { list, save, remove } = useAdminCrud(config.queryKey, config.api, config.publicKey)
  const [editing, setEditing] = useState<{ id?: number; form: F } | null>(null)
  const [toDelete, setToDelete] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)

  const open = (entity?: T) => {
    setError(null)
    setEditing(entity ? { id: entity.id, form: config.toForm(entity) } : { form: config.emptyForm })
  }

  const set = (patch: Partial<F>) => setEditing((e) => (e ? { ...e, form: { ...e.form, ...patch } } : e))

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!editing) return
    const validation = config.validate?.(editing.form)
    if (validation) return setError(validation)
    try {
      await save.mutateAsync({ id: editing.id, payload: config.toPayload(editing.form) })
      setEditing(null)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const columns: Column<T>[] = [
    ...config.columns,
    {
      key: '__actions',
      header: '',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" icon="edit" onClick={() => open(row)}>
            Змінити
          </Button>
          <Button size="sm" variant="ghost" icon="trash" className="text-red-700 hover:bg-red-50" onClick={() => setToDelete(row)}>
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
        title={config.title}
        subtitle={config.subtitle}
        actions={
          <Button icon="plus" onClick={() => open()}>
            {config.labels.add}
          </Button>
        }
      />
      <QueryBoundary query={list}>
        {(rows) => (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
            empty={<EmptyState icon="list" title="Записів ще немає" action={<Button onClick={() => open()}>Додати</Button>} />}
          />
        )}
      </QueryBoundary>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? config.labels.edit : config.labels.create}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Скасувати
            </Button>
            <Button type="submit" form="crud-form" loading={save.isPending}>
              Зберегти
            </Button>
          </>
        }
      >
        {editing && (
          <form id="crud-form" onSubmit={onSubmit} className="space-y-4">
            {config.renderForm(editing.form, set)}
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Видалити запис?"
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
        message={toDelete && (config.deleteWarning?.(toDelete) ?? 'Цю дію не можна скасувати.')}
      />
    </div>
  )
}
