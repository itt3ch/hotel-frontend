import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

interface FormFieldProps {
  label: ReactNode
  hint?: ReactNode
  error?: string | null
  className?: string
  /** Render-prop отримує згенерований id, щоб пов'язати label з полем. */
  children: (id: string) => ReactNode
}

/** Обгортка поля форми: підпис, підказка, повідомлення про помилку. */
export function FormField({ label, hint, error, className, children }: FormFieldProps) {
  const id = useId()
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-xs font-semibold tracking-wide text-ink-500 uppercase">
        {label}
      </label>
      {children(id)}
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-ink-400">{hint}</p>
      )}
    </div>
  )
}

type Labeled = { label: ReactNode; hint?: ReactNode; error?: string | null; wrapperClassName?: string }

export function TextField({ label, hint, error, wrapperClassName, className, ...rest }: Labeled & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FormField label={label} hint={hint} error={error} className={wrapperClassName}>
      {(id) => <input id={id} className={cn('input', error && 'border-red-300', className)} {...rest} />}
    </FormField>
  )
}

export function TextAreaField({ label, hint, error, wrapperClassName, className, ...rest }: Labeled & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FormField label={label} hint={hint} error={error} className={wrapperClassName}>
      {(id) => <textarea id={id} rows={4} className={cn('input resize-y', className)} {...rest} />}
    </FormField>
  )
}

export function SelectField({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  children,
  ...rest
}: Labeled & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FormField label={label} hint={hint} error={error} className={wrapperClassName}>
      {(id) => (
        <select id={id} className={cn('input cursor-pointer pr-8', className)} {...rest}>
          {children}
        </select>
      )}
    </FormField>
  )
}

export function Checkbox({ label, className, ...rest }: { label: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2.5 text-sm text-ink-700 select-none', className)}>
      <input type="checkbox" className="size-4 cursor-pointer rounded accent-brand-600" {...rest} />
      {label}
    </label>
  )
}
