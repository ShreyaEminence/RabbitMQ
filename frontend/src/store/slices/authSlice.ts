import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/types';
import api from '@/utils/api';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

// Helper function to get initial state from multiple sources
const getInitialState = (): AuthState => {
  if (typeof window === 'undefined') {
    return {
      user: null,
      token: null,
      loading: false,
      error: null,
      isAuthenticated: false,
    };
  }

  // Check localStorage first
  let token = localStorage.getItem('token');
  let user = localStorage.getItem('user');
  
  // If not in localStorage, check cookies
  if (!token || !user) {
    const cookies = document.cookie.split(';');
    const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
    const userCookie = cookies.find(cookie => cookie.trim().startsWith('user='));
    
    if (tokenCookie) token = tokenCookie.split('=')[1];
    if (userCookie) {
      try {
        user = decodeURIComponent(userCookie.split('=')[1]);
      } catch (e) {
        user = null;
      }
    }
  }
  
  return {
    user: user ? JSON.parse(user) : null,
    token: token,
    loading: false,
    error: null,
    isAuthenticated: !!token && !!user,
  };
};

const initialState: AuthState = getInitialState();

// ✅ Async thunk to validate token on app load
export const validateToken = createAsyncThunk(
  'auth/validateToken',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      if (!state.auth.token) {
        throw new Error('No token found');
      }

      // Call backend to validate token
      const response = await api.get('/auth/validate');
      return response.data;
    } catch (error: any) {
      // Token is invalid, clear it
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      return rejectWithValue('Token expired');
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }) => {
    // ✅ Fixed: Remove /auth prefix to match backend route
    const response = await api.post('/login', credentials);
    
    // ✅ Store in localStorage for persistence
    const { user, token } = response.data;
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    
    // Also set cookies
    document.cookie = `token=${token}; path=/; max-age=86400`; // 24 hours
    document.cookie = `user=${encodeURIComponent(JSON.stringify(user))}; path=/; max-age=86400`;
    
    return response.data;
  }
);

export const signup = createAsyncThunk(
  'auth/signup',
  async (userData: { name: string; email: string; password: string }) => {
    // ✅ Fixed: Remove /auth prefix to match backend route
    const response = await api.post('/signup', userData);
    
    // ✅ Store in localStorage for persistence
    const { user, token } = response.data;
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    
    // Also set cookies
    document.cookie = `token=${token}; path=/; max-age=86400`; // 24 hours
    document.cookie = `user=${encodeURIComponent(JSON.stringify(user))}; path=/; max-age=86400`;
    
    return response.data;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.isAuthenticated = false;
      
      // Clear both localStorage and cookies
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    // ✅ Action to restore auth state from localStorage
    restoreAuth: (state) => {
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        
        if (token && user) {
          state.token = token;
          state.user = JSON.parse(user);
          state.isAuthenticated = true;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(validateToken.pending, (state) => {
        state.loading = true;
      })
      .addCase(validateToken.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(validateToken.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
        state.isAuthenticated = false;
      })
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Signup failed';
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearError, restoreAuth } = authSlice.actions;
export default authSlice.reducer; 