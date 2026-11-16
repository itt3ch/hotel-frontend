import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Патерн Composite (compound components): Card складається з
 * довільної комбінації Card.Header / Card.Body / Card.Footer.
 */
function CardRoot({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('card', className)}>{children}</section>
}

function CardHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-sand-200 px-5 py-4', className)}>
      <div>
        <h3 className="font-sans text-base font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>
}

function CardFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <footer className={cn('flex flex-wrap items-center justify-end gap-2 border-t border-sand-200 px-5 py-3', className)}>
      {children}
    </footer>
  )
}

export const Card = Object.assign(CardRoot, { Header: CardHeader, Body: CardBody, Footer: CardFooter })
