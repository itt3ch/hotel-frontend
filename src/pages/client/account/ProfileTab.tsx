import { useState, type FormEvent } from 'react'
import { getErrorMessage, usersApi } from '@/api'
import { Button, Card, TextField } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/lib/eventBus'
import { formatDate } from '@/lib/format'
import type { User } from '@/types'

export function ProfileTab({ user }: { user: User }) {
  const { setUser } = useAuth()
  const [fullName, setFullName] = useState(user.full_name)
  const [phone, setPhone] = useState(user.phone ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dirty = fullName.trim() !== user.full_name || phone.trim() !== (user.phone ?? '')

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (fullName.trim().length < 2) {
      setError('Вкажіть ім’я та прізвище')
      return
    }
    setError(null)
    setSaving(true)
    try {
      const updated = await usersApi.updateProfile({ full_name: fullName.trim(), phone: phone.trim() })
      setUser(updated)
      toast.success('Профіль оновлено')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="max-w-2xl">
      <Card.Header title="Особисті дані" subtitle={`Клієнт з ${formatDate(user.created_at, 'LLLL yyyy')}`} />
      <form onSubmit={onSubmit}>
        <Card.Body className="space-y-4">
          <TextField label="Email" value={user.email} disabled hint="Email використовується для входу і не змінюється" />
          <TextField label="Ім’я та прізвище" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <TextField label="Телефон" type="tel" placeholder="+380…" value={phone} onChange={(e) => setPhone(e.target.value)} />
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </Card.Body>
        <Card.Footer>
          <Button
            variant="ghost"
            disabled={!dirty || saving}
            onClick={() => {
              setFullName(user.full_name)
              setPhone(user.phone ?? '')
            }}
          >
            Скинути
          </Button>
          <Button type="submit" loading={saving} disabled={!dirty}>
            Зберегти зміни
          </Button>
        </Card.Footer>
      </form>
    </Card>
  )
}
