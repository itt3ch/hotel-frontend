/** Нормалізована помилка API: завжди має статус і людське повідомлення українською. */
export class ApiError extends Error {
  readonly status: number
  readonly details: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }

  get isUnauthorized() {
    return this.status === 401
  }
  get isForbidden() {
    return this.status === 403
  }
  get isNotFound() {
    return this.status === 404
  }
  get isConflict() {
    return this.status === 409
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  0: 'Сервер недоступний. Перевірте з’єднання або чи запущено бекенд.',
  400: 'Некоректний запит.',
  401: 'Необхідно увійти в систему.',
  403: 'Недостатньо прав для цієї дії.',
  404: 'Ресурс не знайдено.',
  409: 'Конфлікт: дію неможливо виконати.',
  422: 'Перевірте правильність введених даних.',
  500: 'Внутрішня помилка сервера.',
}

interface ValidationItem {
  loc?: (string | number)[]
  msg?: string
}

/** Витягує зрозуміле повідомлення з тіла відповіді FastAPI (`{detail}`). */
export function extractErrorMessage(status: number, body: unknown): string {
  const detail = (body as { detail?: unknown } | null)?.detail
  if (typeof detail === 'string' && detail.trim()) return detail
  if (Array.isArray(detail) && detail.length) {
    // 422 від pydantic: [{loc, msg, type}]
    return (detail as ValidationItem[])
      .map((d) => {
        const field = d.loc?.filter((p) => p !== 'body').join('.')
        return field ? `${field}: ${d.msg ?? ''}` : (d.msg ?? '')
      })
      .join('; ')
  }
  return STATUS_MESSAGES[status] ?? STATUS_MESSAGES[Math.floor(status / 100) * 100] ?? 'Невідома помилка.'
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Невідома помилка.'
}
