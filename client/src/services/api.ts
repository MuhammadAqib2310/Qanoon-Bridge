import axios from 'axios';
import type { User, Case, LawyerProfile, AuthResponse } from '@/types';

// Points to Next.js API routes — works both locally and on Vercel
const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ────────────────────────────────────────────────────────────────────
export interface LoginCredentials { email: string; password: string; }
export interface RegisterData {
  email: string; password: string; full_name: string; phone?: string; cnic?: string;
  role: 'citizen' | 'lawyer';
  bar_license_no?: string; specialization?: string; experience_years?: number;
  bio?: string; service_city?: string; service_district?: string; service_province?: string;
}

export const authService = {
  login:        (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),
  register:     (userData: RegisterData) =>
    api.post<{ message: string; user: Partial<User> }>('/auth/register', userData),
  getMe:        () => api.get<{ user: User }>('/auth/me'),
  refreshToken: (refreshToken: string) =>
    api.post<{ accessToken: string }>('/auth/refresh-token', { refreshToken }),
};

// ─── Cases ───────────────────────────────────────────────────────────────────
export interface CaseFilters {
  status?: Case['status']; category?: string; priority?: Case['priority'];
  page?: number; limit?: number;
}

export const caseService = {
  getAll:       (params?: CaseFilters) => api.get<{ cases: Case[] }>('/cases', { params }),
  getMy:        () => api.get<{ cases: Case[] }>('/cases/my'),
  getById:      (id: string) => api.get<{ case: Case }>(`/cases/${id}`),
  create:       (data: Partial<Case>) => api.post<{ case: Case }>('/cases', data),
  updateStatus: (id: string, status: Case['status']) =>
    api.patch<{ case: Case }>(`/cases/${id}/status`, { status }),
};

// ─── Lawyers ─────────────────────────────────────────────────────────────────
export interface NearbyLawyerParams {
  latitude?: number; longitude?: number; radius_km?: number; specialization?: string;
}

export const lawyerService = {
  getNearby:     (params: NearbyLawyerParams) =>
    api.get<{ lawyers: LawyerProfile[] }>('/lawyers/nearby', { params }),
  getAll:        (params?: { city?: string; province?: string }) =>
    api.get<{ lawyers: LawyerProfile[] }>('/lawyers', { params }),
  getProfile:    (id: string) => api.get<{ lawyer: LawyerProfile }>(`/lawyers/${id}`),
  updateProfile: (id: string, data: Partial<LawyerProfile>) =>
    api.patch<{ lawyer: LawyerProfile }>(`/lawyers/${id}`, data),
  getPending:    () => api.get<{ lawyers: LawyerProfile[] }>('/lawyers/pending'),
  verify:        (id: string, action: 'approve' | 'reject') =>
    api.patch(`/lawyers/${id}/verify`, { action }),
};

// ─── Analytics ───────────────────────────────────────────────────────────────
export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getCases:     () => api.get('/analytics/cases'),
};
