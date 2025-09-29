import { create } from 'zustand';
import { authApi, type LoginRequest, type LoginResponse } from '../utils/api';

interface AuthState {
  user: LoginResponse['user'] | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  initializeAuth: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
  // State
  user: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,

  // Actions
  login: async (credentials) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await authApi.login(credentials);
      
      // Salva token e user
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      set({ 
        user: response.user, 
        isAuthenticated: true, 
        isLoading: false,
        error: null 
      });
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Errore durante il login';
      set({ 
        error: errorMessage, 
        isLoading: false,
        user: null,
        isAuthenticated: false 
      });
      throw error;
    }
  },

  logout: () => {
    authApi.logout();
    set({ 
      user: null, 
      isAuthenticated: false, 
      error: null 
    });
  },

  clearError: () => {
    set({ error: null });
  },

  initializeAuth: () => {
    const user = authApi.getCurrentUser();
    const isAuthenticated = authApi.isAuthenticated();
    
    set({ 
      user, 
      isAuthenticated,
      isLoading: false 
    });
  },
}));
