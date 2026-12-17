/** Sign-in calls (AuthController.java). */
import { http } from '@/utils/http'

export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }),
  me: () => http.get('/auth/me'),
}
