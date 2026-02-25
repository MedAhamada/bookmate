import { apiClient, tokenStorage } from '@/lib/apiClient';
import { User, Session } from '@/types/auth';

/**
 * ==========================================
 * AUTH API FUNCTIONS
 * ==========================================
 */

interface AuthResponseData {
  user: User;
  session: Session;
}

export const register = async (email: string, password: string) => {

  const { data, error } = await apiClient.post<AuthResponseData>(
    '/auth/register',
    { email, password },
    { skipAuth: true },
  );

  if (data?.session) {
    await tokenStorage.setAccessToken(data.session.access_token);
    await tokenStorage.setRefreshToken(data.session.refresh_token);
  }

  return { data, error };
};

export const login = async (email: string, password: string) => {
  const { data, error } = await apiClient.post<AuthResponseData>(
    '/auth/login',
    { email, password },
    { skipAuth: true },
  );

  if (data?.session) {
    await tokenStorage.setAccessToken(data.session.access_token);
    await tokenStorage.setRefreshToken(data.session.refresh_token);
  }

  return { data, error };
};

export const logout = async () => {
  const result = await apiClient.post<{ message: string }>('/auth/logout');
  await tokenStorage.clearAll();
  return result;
};
