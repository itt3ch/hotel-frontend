const rawBase = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000'

/** Базова адреса бекенду без кінцевого слеша. */
export const API_BASE_URL = rawBase.replace(/\/+$/, '')

/**
 * Перетворює URL медіафайлу з API в абсолютний.
 * Відносні шляхи `/static/...` віддає бекенд, тому додаємо його адресу.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (/^(https?:|data:|blob:)/i.test(url)) return url
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}
