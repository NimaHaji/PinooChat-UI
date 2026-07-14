import { api } from './api'

export type LoginPayload = { identifier: string; password: string }
export type RegisterPayload = {
  userName: string
  firstName: string
  lastName?: string
  mobilePhone?: string
  email: string
  password: string
}

export const authService = {
  async login(payload: LoginPayload) {
    const { data } = await api.post('/User/login', payload)
    const token = data.accesstoken ?? data.accessToken
    if (token) sessionStorage.setItem('pinoochat-access-token', token)
    return data
  },
  register: (payload: RegisterPayload) => api.post('/User/Register', payload),
  logout: () => api.post('/User/Logout'),
  profile: () => api.get('/User/Profile'),
}
