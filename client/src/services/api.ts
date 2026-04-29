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

// ─── Lawyers (extended) ──────────────────────────────────────────────────────
export const lawyerServiceExtended = {
  ...lawyerService,
  getMyCases: (lawyerId: string) =>
    api.get<{ cases: Case[] }>(`/lawyers/${lawyerId}/cases`),
  updateServiceAreas: (lawyerId: string, areas: { city: string; district?: string; province: string; is_primary?: boolean }[]) =>
    api.post(`/lawyers/${lawyerId}/service-areas`, { areas }),
};

// ─── Analytics ───────────────────────────────────────────────────────────────
export const analyticsService = {
  getDashboard: () => api.get<{ stats: {
    total_cases: number; resolved_cases: number; pending_cases: number;
    total_users: number; verified_lawyers: number; pending_lawyers: number;
    resolution_rate: number;
  } }>('/analytics/dashboard'),
  getCases: () => api.get<{
    by_status: { status: string; count: number }[];
    by_category: { category: string; count: number }[];
    by_priority: { priority: string; count: number }[];
    monthly: { month: string; filings: number; resolved: number }[];
  }>('/analytics/cases'),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const userService = {
  getAll: (params?: { role?: string; status?: string; page?: number; limit?: number }) =>
    api.get<{ users: User[]; total: number }>('/users', { params }),
  updateStatus: (id: string, is_active: boolean) =>
    api.patch<{ user: User }>(`/users/${id}/status`, { is_active }),
  updateProfile: (id: string, data: Partial<User>) =>
    api.patch<{ user: User }>(`/users/${id}`, data),
};

// ─── Case Documents ──────────────────────────────────────────────────────────
export const documentService = {
  getByCase: (caseId: string) =>
    api.get<{ documents: import('@/types').CaseDocument[] }>(`/cases/${caseId}/documents`),
  upload: (caseId: string, formData: FormData) =>
    api.post<{ document: import('@/types').CaseDocument }>(`/cases/${caseId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (caseId: string, documentId: string) =>
    api.delete(`/cases/${caseId}/documents/${documentId}`),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link?: string;
  created_at: string;
}

export const notificationService = {
  getAll: () => api.get<{ notifications: Notification[] }>('/notifications'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`, {}),
  markAllRead: () => api.patch('/notifications/read-all', {}),
};
