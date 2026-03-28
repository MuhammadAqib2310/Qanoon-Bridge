import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import type { User, Case, LawyerProfile, AuthResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// Extend AxiosRequestConfig to support silent flag
declare module 'axios' {
  interface AxiosRequestConfig {
    silent?: boolean;
  }
}

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// --- Request interceptor: attach JWT token ---
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Response interceptor: handle 401 ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// -----------------------------------------------
// Auth
// -----------------------------------------------
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  cnic?: string;
  role: 'citizen' | 'lawyer';
  // Lawyer-specific
  bar_license_no?: string;
  specialization?: string;
  experience_years?: number;
  bio?: string;
  service_city?: string;
  service_district?: string;
  service_province?: string;
}

export const authService = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),
  register: (userData: RegisterData) =>
    api.post<{ message: string; user: Partial<User> }>('/auth/register', userData),
  getMe: () => api.get<{ user: User }>('/auth/me'),
  refreshToken: (refreshToken: string) =>
    api.post<{ accessToken: string }>('/auth/refresh-token', { refreshToken }),
};

// -----------------------------------------------
// Cases
// -----------------------------------------------
export interface CaseFilters {
  status?: Case['status'];
  category?: string;
  priority?: Case['priority'];
  page?: number;
  limit?: number;
}

export const caseService = {
  getAll: (params?: CaseFilters) => api.get<{ cases: Case[] }>('/cases', { params }),
  getMy: () => api.get<{ cases: Case[] }>('/cases/my'),
  getById: (id: string) => api.get<{ case: Case }>(`/cases/${id}`),
  create: (data: Partial<Case>) => api.post<{ case: Case }>('/cases', data),
  updateStatus: (id: string, status: Case['status']) =>
    api.patch<{ case: Case }>(`/cases/${id}/status`, { status }),
};

// -----------------------------------------------
// Lawyers / Geofencing
// -----------------------------------------------
export interface NearbyLawyerParams {
  latitude: number;
  longitude: number;
  radius_km?: number;
  specialization?: string;
}

export const lawyerService = {
  getNearby: (params: NearbyLawyerParams) =>
    api.get<{ lawyers: LawyerProfile[] }>('/geofencing/nearby-lawyers', { params }),
  getProfile: (id: string) => api.get<{ lawyer: LawyerProfile }>(`/lawyers/${id}`),
  updateProfile: (id: string, data: Partial<LawyerProfile>) =>
    api.patch<{ lawyer: LawyerProfile }>(`/lawyers/${id}`, data),
};
