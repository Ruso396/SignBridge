import { apiRequest } from '@/services/apiClient';
import type { ApiUser } from '@/types/chat';

type AuthResponse = {
  token: string;
  expiresAt: string;
  user: ApiUser;
};

export const authApi = {
  register(input: { name: string; email: string; password: string; confirmPassword: string }) {
    return apiRequest<AuthResponse>('/api/auth/register.php', {
      method: 'POST',
      auth: false,
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
        confirm_password: input.confirmPassword,
      },
    });
  },

  login(input: { email: string; password: string }) {
    return apiRequest<AuthResponse>('/api/auth/login.php', {
      method: 'POST',
      auth: false,
      body: input,
    });
  },

  me() {
    return apiRequest<{ user: ApiUser }>('/api/auth/me.php');
  },

  logout() {
    return apiRequest<{ message: string }>('/api/auth/logout.php', { method: 'POST' });
  },
};
