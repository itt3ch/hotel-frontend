import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { getErrorMessage, type CrudApi } from '@/api'
import { toast } from '@/lib/eventBus'

/**
 * Узагальнений хук для CRUD-довідників адмінки: список + створення/оновлення/видалення
 * з інвалідацією кешу і сповіщеннями. Публічні довідники (`publicKey`) також оновлюються.
 */
export function useAdminCrud<T, P>(key: QueryKey, api: CrudApi<T, P>, publicKey?: QueryKey) {
  const queryClient = useQueryClient()
  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: key }),
      publicKey ? queryClient.invalidateQueries({ queryKey: publicKey }) : undefined,
    ])

  const list = useQuery({ queryKey: key, queryFn: api.list })

  const save = useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: P }) => (id ? api.update(id, payload) : api.create(payload)),
    onSuccess: (_d, vars) => {
      toast.success(vars.id ? 'Зміни збережено' : 'Запис створено')
      return invalidate()
    },
  })

  const remove = useMutation({
    mutationFn: (id: number) => api.remove(id),
    onSuccess: () => {
      toast.success('Запис видалено')
      return invalidate()
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  })

  return { list, save, remove }
}
