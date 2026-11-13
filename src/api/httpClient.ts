import { appEvents } from '@/lib/eventBus'
import { API_BASE_URL } from './config'
import { ApiError, extractErrorMessage } from './ApiError'
import { tokenStorage } from './tokenStorage'

type QueryValue = string | number | boolean | null | undefined | (string | number)[]
export type QueryParams = Record<string, QueryValue>

interface RequestOptions {
  query?: QueryParams
  body?: unknown
  signal?: AbortSignal
}

/**
 * HTTP-клієнт застосунку.
 *
 * Патерн Singleton: існує єдиний екземпляр (`HttpClient.instance`), що тримає
 * базову адресу, автоматично підставляє JWT-токен і нормалізує помилки до `ApiError`.
 * Усі модулі API (фасади) працюють тільки через нього.
 */
export class HttpClient {
  private static _instance: HttpClient | null = null

  static get instance(): HttpClient {
    return (this._instance ??= new HttpClient(API_BASE_URL))
  }

  private constructor(private readonly baseUrl: string) {}

  get<T>(path: string, query?: QueryParams, signal?: AbortSignal) {
    return this.request<T>('GET', path, { query, signal })
  }
  post<T>(path: string, body?: unknown) {
    return this.request<T>('POST', path, { body })
  }
  put<T>(path: string, body?: unknown) {
    return this.request<T>('PUT', path, { body })
  }
  delete<T = void>(path: string) {
    return this.request<T>('DELETE', path)
  }

  /** Відправка multipart/form-data (завантаження файлів). */
  upload<T>(path: string, formData: FormData) {
    return this.request<T>('POST', path, { body: formData })
  }

  buildUrl(path: string, query?: QueryParams): string {
    const url = new URL(`${this.baseUrl}${path}`, window.location.origin)
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null || value === '') continue
        if (Array.isArray(value)) {
          if (value.length) url.searchParams.set(key, value.join(','))
        } else {
          url.searchParams.set(key, String(value))
        }
      }
    }
    return url.toString()
  }

  private async request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json' }
    const token = tokenStorage.get()
    if (token) headers.Authorization = `Bearer ${token}`

    let body: BodyInit | undefined
    if (options.body instanceof FormData) {
      body = options.body
    } else if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(options.body)
    }

    let response: Response
    try {
      response = await fetch(this.buildUrl(path, options.query), {
        method,
        headers,
        body,
        signal: options.signal,
      })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err
      throw new ApiError(0, extractErrorMessage(0, null))
    }

    if (response.status === 204) return undefined as T

    const text = await response.text()
    let data: unknown = null
    if (text) {
      try {
        data = JSON.parse(text)
      } catch {
        data = text
      }
    }

    if (!response.ok) {
      if (response.status === 401 && token) appEvents.emit('unauthorized', undefined)
      throw new ApiError(response.status, extractErrorMessage(response.status, data), data)
    }
    return data as T
  }
}

export const http = HttpClient.instance
