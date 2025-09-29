import axios from "axios";

export const API_BASE_URL = "http://localhost:3001/api";

// Crea istanza axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor per aggiungere token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor per gestire errori
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token scaduto o non valido
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// API Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    email: string;
    nome: string;
    cognome: string;
    ruolo: string;
    ristorante?: {
      id: number;
      nome: string;
      logoURL?: string;
      temaColore: string;
    };
  };
}

export interface Ristorante {
  id: number;
  nome: string;
  indirizzo: string;
  citta: string;
  telefono?: string;
  email?: string;
  logoURL?: string;
  temaColore: string;
  orarioApertura?: string;
  orarioChiusura?: string;
  attivo: boolean;
  dataCreazione: string;
  admin?: {
    id: number;
    nome: string;
    cognome: string;
    email: string;
    ultimoAccesso?: string;
  };
  _count: {
    menu: number;
    tavoli: number;
  };
}

export interface CreateRistoranteRequest {
  nome: string;
  indirizzo: string;
  citta: string;
  telefono?: string;
  email?: string;
  adminEmail: string;
  adminPassword: string;
  adminNome: string;
  adminCognome: string;
}

// Auth API
export const authApi = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
  },

  getCurrentUser: (): LoginResponse["user"] | null => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("authToken");
  },
};

// Super Admin API
export const superAdminApi = {
  getRistoranti: async (): Promise<Ristorante[]> => {
    const response = await api.get("/superadmin/ristoranti");
    return response.data;
  },

  createRistorante: async (data: CreateRistoranteRequest) => {
    const response = await api.post("/superadmin/ristoranti", data);
    return response.data;
  },
};

// Admin API
export const adminApi = {
  getDashboard: async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
  },
};

// Customer API (pubbliche)
export const customerApi = {
  getMenu: async (tavoloId: string) => {
    const response = await axios.get(`${API_BASE_URL}/menu/${tavoloId}`);
    return response.data;
  },
};

// Test API
export const testApi = {
  ping: async () => {
    const response = await api.get("/test");
    return response.data;
  },
};

export default api;
