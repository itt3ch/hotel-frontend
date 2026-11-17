import type { ReactNode } from 'react'

/** Спільний каркас сторінок входу та реєстрації. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="container-page grid min-h-[calc(100vh-4rem)] items-center gap-10 py-12 lg:grid-cols-2">
      <div className="relative hidden h-full max-h-[640px] overflow-hidden rounded-[2rem] bg-ink-900 lg:block">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=70"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-60"
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/30 to-transparent" />
        <div className="absolute right-10 bottom-10 left-10 text-sand-50">
          <p className="font-display text-4xl leading-tight font-semibold">
            «Найкращий відпочинок — той, що починається без зайвих турбот.»
          </p>
          <p className="mt-4 text-sm text-sand-300">Бронюйте онлайн, накопичуйте бонуси та керуйте поїздками в кабінеті.</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-4xl font-semibold">{title}</h1>
        <p className="mt-2 text-ink-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <div className="mt-6 text-center text-sm text-ink-500">{footer}</div>
      </div>
    </div>
  )
}
