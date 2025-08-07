import Cookies from 'js-cookie';
import { User } from '@/types';

export const getStoredToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return Cookies.get('token') || null;
  }
  return null;
};

export const getStoredUser = (): User | null => {
  if (typeof window !== 'undefined') {
    const userData = Cookies.get('user');
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (error) {
        console.error('Error parsing user data from cookies:', error);
        return null;
      }
    }
  }
  return null;
};

export const setAuthData = (token: string, user: User) => {
  if (typeof window !== 'undefined') {
    Cookies.set('token', token, { expires: 7, secure: true, sameSite: 'strict' });
    Cookies.set('user', JSON.stringify(user), { expires: 7, secure: true, sameSite: 'strict' });
  }
};

export const clearAuthData = () => {
  if (typeof window !== 'undefined') {
    Cookies.remove('token');
    Cookies.remove('user');
  }
};

export const isAuthenticated = (): boolean => {
  return getStoredToken() !== null;
}; 