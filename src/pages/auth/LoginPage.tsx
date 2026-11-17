import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { getErrorMessage } from '@/api'
import { Button, TextField } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { toast } from '@/lib/eventBus'
import { safeRedirect } from '@/routes/guards'
import { AuthShell } from './AuthShell'

const DEMO = [
  { label: 'Клієнт', email: 'client@hotel.ua', password: 'client123' },
  { label: 'Адміністратор', email: 'admin@hotel.ua', password: 'admin123' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const user = await login({ email: email.trim(), password })
      toast.success(`Вітаємо, ${user.full_name}!`)
      navigate(redirect ?? (user.role === 'admin' ? '/admin' : '/account'), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Вхід"
      subtitle="Увійдіть, щоб бронювати номери та користуватися бонусами."
      footer={
        <>
          Ще не маєте акаунта?{' '}
          <Link
            to={`/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            className="font-semibold text-brand-600 hover:underline"
          >
            Зареєструватися
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <TextField
          label="Пароль"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>
          Увійти
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-sand-300 bg-white/60 p-4">
        <p className="text-xs font-semibold tracking-wide text-ink-400 uppercase">Демо-акаунти</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <button
              key={d.email}
              type="button"
              onClick={() => {
                setEmail(d.email)
                setPassword(d.password)
              }}
              className="rounded-lg bg-sand-100 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-sand-200"
            >
              {d.label}: {d.email}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  )
}
