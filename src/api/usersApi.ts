import type { BonusSummary, ProfileUpdatePayload, User } from '@/types'
import { http } from './httpClient'

/** Фасад профілю поточного користувача. */
export const usersApi = {
  bonuses: () => http.get<BonusSummary>('/api/users/me/bonuses'),
  updateProfile: (payload: ProfileUpdatePayload) => http.put<User>('/api/users/me', payload),
}
