import api from '@/lib/api'
import type { User, ApiResponse } from '@/types'

export const authService = {
  async login(email: string, password: string) {
    const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', { email, password })
    return res.data.data
  },

  async logout() {
    await api.post('/auth/logout')
  },

  async getUser() {
    const res = await api.get<ApiResponse<{ user: User }>>('/user')
    return res.data.data.user
  },

  async updateProfile(data: Record<string, any>) {
    const headers: Record<string, string> = {}
    let body: any = data

    if (data instanceof FormData) {
      headers['Content-Type'] = 'multipart/form-data'
      body = data
    }

    const res = await api.put<ApiResponse<{ user: User }>>('/user/profile', body, { headers })
    return res.data.data.user
  },

  async changePassword(currentPassword: string, newPassword: string) {
    await api.post('/user/change-password', {
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: newPassword,
    })
  },

  async toggle2FA() {
    const res = await api.post<ApiResponse<{ user: User }>>('/user/toggle-2fa')
    return res.data.data.user
  },
}
