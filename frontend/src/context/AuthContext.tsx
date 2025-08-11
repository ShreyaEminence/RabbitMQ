'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginRequest, SignupRequest, AuthResponse } from '@/types';
import api from '@/utils/api';

interface AuthContextType {
  user: User | null;
  login: (credentials: LoginRequest) => Promise<void>;
  signup: (userData: SignupRequest) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to get user from multiple sources
const getUserFromStorage = () => {
  if (typeof window === 'undefined') return null;
  
  // Check localStorage first
  const localUser = localStorage.getItem('user');
  if (localUser) return JSON.parse(localUser);
  
  // Check cookies
  const cookies = document.cookie.split(';');
  const userCookie = cookies.find(cookie => cookie.trim().startsWith('user='));
  if (userCookie) {
    try {
      return JSON.parse(decodeURIComponent(userCookie.split('=')[1]));
    } catch (e) {
      return null;
    }
  }
  
  return null;
};

// Helper function to get token from multiple sources
const getTokenFromStorage = () => {
  if (typeof window === 'undefined') return null;
  
  // Check localStorage first
  const localToken = localStorage.getItem('token');
  if (localToken) return localToken;
  
  // Check cookies
  const cookies = document.cookie.split(';');
  const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
  if (tokenCookie) {
    return tokenCookie.split('=')[1];
  }
  
  return null;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user data on app load
    const storedUser = getUserFromStorage();
    const storedToken = getTokenFromStorage();
    
    if (storedUser && storedToken) {
      setUser(storedUser);
      // Validate token with backend
      validateStoredToken(storedToken, storedUser);
    } else {
      setLoading(false);
    }
  }, []);

  const validateStoredToken = async (token: string, storedUser: User) => {
    try {
      // Call backend to validate token
      const response = await api.get('/auth/validate');
      if (response.data.valid) {
        setUser(storedUser);
      } else {
        // Token invalid, clear storage
        clearAuthData();
      }
    } catch (error) {
      // Token validation failed, clear storage
      clearAuthData();
    } finally {
      setLoading(false);
    }
  };

  const clearAuthData = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  };

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await api.post('/login', credentials);
      const data: AuthResponse = response.data;
      
      setUser(data.user);
      
      // Store in both localStorage and cookies for redundancy
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      
      // Also set cookies
      document.cookie = `token=${data.token}; path=/; max-age=86400`; // 24 hours
      document.cookie = `user=${encodeURIComponent(JSON.stringify(data.user))}; path=/; max-age=86400`;
      
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const signup = async (userData: SignupRequest) => {
    try {
      const response = await api.post('/signup', userData);
      const data: AuthResponse = response.data;
      
      setUser(data.user);
      
      // Store in both localStorage and cookies for redundancy
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      
      // Also set cookies
      document.cookie = `token=${data.token}; path=/; max-age=86400`; // 24 hours
      document.cookie = `user=${encodeURIComponent(JSON.stringify(data.user))}; path=/; max-age=86400`;
      
    } catch (error: any) {
      console.error('Signup error:', error);
      throw new Error(error.response?.data?.message || 'Signup failed');
    }
  };

  const logout = () => {
    clearAuthData();
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 