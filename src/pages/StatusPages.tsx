import { ButtonLink } from '@/components/ui'

function StatusPage({ code, title, text }: { code: string; title: string; text: string }) {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-8xl font-semibold text-brand-300">{code}</p>
      <h1 className="mt-2 text-4xl font-semibold">{title}</h1>
      <p className="mt-3 max-w-md text-ink-500">{text}</p>
      <div className="mt-8 flex gap-3">
        <ButtonLink to="/" variant="outline">
          На головну
        </ButtonLink>
        <ButtonLink to="/rooms" iconRight="arrowRight">
          Переглянути номери
        </ButtonLink>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return <StatusPage code="404" title="Сторінку не знайдено" text="Можливо, посилання застаріло або сторінку було переміщено." />
}

export function ForbiddenPage() {
  return <StatusPage code="403" title="Доступ обмежено" text="Ця сторінка доступна лише адміністраторам готелю." />
}
