/**
 * Патерн Observer: мінімальна типізована шина подій.
 * Використовується для сповіщень (toast) та глобальних подій авторизації
 * (наприклад, 401 від сервера → автоматичний вихід користувача).
 */
export type Listener<T> = (payload: T) => void

export class EventBus<Events extends Record<string, unknown>> {
  private listeners: { [K in keyof Events]?: Set<Listener<Events[K]>> } = {}

  on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    const set = (this.listeners[event] ??= new Set())
    set.add(listener)
    return () => set.delete(listener)
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    this.listeners[event]?.forEach((listener) => listener(payload))
  }
}

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: number
  kind: ToastKind
  text: string
}

export interface AppEvents extends Record<string, unknown> {
  toast: ToastMessage
  unauthorized: void
}

/** Єдина шина подій застосунку. */
export const appEvents = new EventBus<AppEvents>()

let toastSeq = 0

/** Фасад для швидкого показу сповіщень з будь-якого місця коду. */
export const toast = {
  success: (text: string) => appEvents.emit('toast', { id: ++toastSeq, kind: 'success', text }),
  error: (text: string) => appEvents.emit('toast', { id: ++toastSeq, kind: 'error', text }),
  info: (text: string) => appEvents.emit('toast', { id: ++toastSeq, kind: 'info', text }),
}
