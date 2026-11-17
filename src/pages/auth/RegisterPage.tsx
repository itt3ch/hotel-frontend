import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { getErrorMessage } from '@/api'
import { Button, TextField } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/lib/eventBus'
import { safeRedirect } from '@/routes/guards'
import { AuthShell } from './AuthShell'

interface FormState {
  full_name: string
  email: string
  phone: string
  password: string
  confirm: string
}

function validate(f: FormState): Partial<Record<keyof FormState, string>> {
  const errors: Partial<Record<keyof FormState, string>> = {}
  if (f.full_name.trim().length < 2) errors.full_name = 'Вкажіть ім’я та прізвище'
  if (!/^\S+@\S+\.\S+$/.test(f.email)) errors.email = 'Некоректний email'
  if (f.phone && !/^\+?[\d\s()-]{7,}$/.test(f.phone)) errors.phone = 'Некоректний номер телефону'
  if (f.password.length < 6) errors.password = 'Мінімум 6 символів'
  if (f.confirm !== f.password) errors.confirm = 'Паролі не збігаються'
  return errors
}

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))

  const [form, setForm] = useState<FormState>({ full_name: '', email: '', phone: '', password: '', confirm: '' })
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const errors = touched ? validate(form) : {}

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (Object.keys(validate(form)).length) return
    setError(null)
    setLoading(true)
    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || undefined,
      })
      toast.success('Акаунт створено. Ласкаво просимо!')
      navigate(redirect ?? '/account', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Реєстрація"
      subtitle="Створіть акаунт — і отримуйте бонуси за кожне проживання."
      footer={
        <>
          Вже маєте акаунт?{' '}
          <Link
            to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            className="font-semibold text-brand-600 hover:underline"
          >
            Увійти
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <TextField label="Ім’я та прізвище" autoComplete="name" value={form.full_name} onChange={set('full_name')} error={errors.full_name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
          <TextField
            label="Телефон"
            type="tel"
            autoComplete="tel"
            placeholder="+380…"
            value={form.phone}
            onChange={set('phone')}
            error={errors.phone}
            hint="Необов’язково"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Пароль" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
          <TextField label="Повторіть пароль" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        </div>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Створити акаунт
        </Button>
      </form>
    </AuthShell>
  )
}
