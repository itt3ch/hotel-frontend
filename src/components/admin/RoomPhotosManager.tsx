import { useRef, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminRoomsApi, getErrorMessage } from '@/api'
import { Button, Icon, SmartImage } from '@/components/ui'
import { queryKeys } from '@/hooks/queryKeys'
import { toast } from '@/lib/eventBus'
import type { Room } from '@/types'

/** Керування фото номера: завантаження файлу, додавання за URL, видалення. */
export function RoomPhotosManager({ room }: { room: Room }) {
  const queryClient = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState('')

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.rooms }),
      queryClient.invalidateQueries({ queryKey: queryKeys.room(room.id) }),
      queryClient.invalidateQueries({ queryKey: ['rooms'] }),
    ])
  const onError = (err: unknown) => toast.error(getErrorMessage(err))

  const upload = useMutation({
    mutationFn: async (files: File[]) => {
      for (const f of files) await adminRoomsApi.uploadPhoto(room.id, f)
    },
    onSuccess: () => {
      toast.success('Фото завантажено')
      return refresh()
    },
    onError,
  })
  const addUrl = useMutation({
    mutationFn: (u: string) => adminRoomsApi.addPhotoByUrl(room.id, u),
    onSuccess: () => {
      setUrl('')
      toast.success('Фото додано')
      return refresh()
    },
    onError,
  })
  const remove = useMutation({
    mutationFn: (photoId: number) => adminRoomsApi.deletePhoto(photoId),
    onSuccess: refresh,
    onError,
  })

  const onAddUrl = (e: FormEvent) => {
    e.preventDefault()
    if (!/^https?:\/\/\S+$/i.test(url.trim())) return toast.error('Вкажіть коректне посилання (http/https)')
    addUrl.mutate(url.trim())
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {room.photos.map((p, i) => (
          <div key={p.id} className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-sand-200">
            <SmartImage src={p.url} alt="" className="size-full" />
            {i === 0 && (
              <span className="absolute top-1.5 left-1.5 rounded-md bg-ink-900/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
                Обкладинка
              </span>
            )}
            <button
              type="button"
              onClick={() => remove.mutate(p.id)}
              disabled={remove.isPending}
              className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-lg bg-white/90 text-red-700 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100"
              aria-label="Видалити фото"
            >
              <Icon name="trash" size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={upload.isPending}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-sand-300 text-sm text-ink-400 transition hover:border-brand-300 hover:text-brand-600"
        >
          <Icon name="upload" size={20} />
          {upload.isPending ? 'Завантаження…' : 'Завантажити'}
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          if (files.length) upload.mutate(files)
          e.target.value = ''
        }}
      />
      <form onSubmit={onAddUrl} className="flex gap-2">
        <input
          className="input"
          placeholder="https://… — посилання на зображення"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button type="submit" variant="outline" icon="link" loading={addUrl.isPending}>
          Додати
        </Button>
      </form>
    </div>
  )
}
