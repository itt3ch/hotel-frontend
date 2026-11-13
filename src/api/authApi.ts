import type { LoginPayload, RegisterPayload, TokenResponse, User } from '@/types'
import { http } from './httpClient'

/** Фасад над ендпоінтами автентифікації. */
export const authApi = {
  login: (payload: LoginPayload) => http.post<TokenResponse>('/api/auth/login', payload),
  register: (payload: RegisterPayload) => http.post<TokenResponse>('/api/auth/register', payload),
  me: () => http.get<User>('/api/auth/me'),
}
