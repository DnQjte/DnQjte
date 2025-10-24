import api from './api';
import { User } from '@/types';

class AuthService {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  async login(email: string, password: string) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  }

  async register(data: any) {
    const response = await api.post('/auth/register', data);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await api.get('/auth/me');
    return response.data.data;
  }

  async updateProfile(data: Partial<User>) {
    const response = await api.put('/auth/profile', data);
    return response.data.data;
  }

  async changePassword(currentPassword: string, newPassword: string) {
    const response = await api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  }
}

export const authService = new AuthService();
