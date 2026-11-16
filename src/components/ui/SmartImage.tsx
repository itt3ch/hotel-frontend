import { useState, type ImgHTMLAttributes } from 'react'
import { resolveMediaUrl } from '@/api'
import { cn } from '@/lib/cn'
import { Icon } from './Icon'

interface SmartImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null | undefined
  fallbackLabel?: string
}

/**
 * Зображення з API: додає базову адресу до `/static/...`
 * і показує брендований плейсхолдер, якщо фото відсутнє або не завантажилось.
 */
export function SmartImage({ src, alt = '', className, fallbackLabel, ...rest }: SmartImageProps) {
  const resolved = resolveMediaUrl(src)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!resolved || failedSrc === resolved) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-sand-200 via-sand-100 to-brand-100 text-brand-500',
          className,
        )}
        role="img"
        aria-label={alt || 'Фото відсутнє'}
      >
        <Icon name="image" size={28} strokeWidth={1.4} />
        {fallbackLabel && <span className="font-display text-lg text-brand-600">{fallbackLabel}</span>}
      </div>
    )
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(resolved)}
      className={cn('object-cover', className)}
      {...rest}
    />
  )
}
