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

// Handle 401 — redirect to login only from protected pages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const path = window.location.pathname;
      // Only redirect if on a dashboard page (not login/register/landing)
      const isProtectedPage = path.startsWith('/dashboard');
      if (isProtectedPage) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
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
  getById:      (id: string) => api.get<{ case: CaseDetail }>(`/cases/${id}`),
  create:       (data: Partial<Case>) => api.post<{ case: Case }>('/cases', data),
  update:       (id: string, data: Partial<Case> & { assigned_lawyer?: string }) =>
    api.patch<{ case: Case }>(`/cases/${id}`, data),
  updateStatus: (id: string, status: Case['status']) =>
    api.patch<{ case: Case }>(`/cases/${id}`, { status }),
};

// ─── Case Comments ────────────────────────────────────────────────────────────
export interface CaseComment {
  id: string;
  case_id?: string;
  content: string;
  is_internal: boolean;
  created_at: string;
  author_id: string;
  author_name: string;
  author_role: string;
}

export const commentService = {
  getByCase: (caseId: string) =>
    api.get<{ comments: CaseComment[] }>(`/cases/${caseId}/comments`),
  create: (caseId: string, content: string, is_internal = false) =>
    api.post<{ comment: CaseComment }>(`/cases/${caseId}/comments`, { content, is_internal }),
};

// ─── Case Detail (extended) ───────────────────────────────────────────────────
export interface CaseDetail extends Case {
  submitter_name?: string;
  submitter_email?: string;
  submitter_phone?: string;
  lawyer_name?: string;
  lawyer_email?: string;
  documents?: import('@/types').CaseDocument[];
  comments?: CaseComment[];
}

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

// ─── Aggregations ─────────────────────────────────────────────────────────────
export const aggregationService = {
  getAll: () => api.get<{ aggregations: any[] }>('/aggregations'),
  create: (data: { title: string; category: string; description?: string; lead_lawyer?: string }) =>
    api.post<{ aggregation: any }>('/aggregations', data),
};

// ─── Lawyer Rating ────────────────────────────────────────────────────────────
export const ratingService = {
  rateLawyer: (lawyerId: string, rating: number, review?: string, case_id?: string) =>
    api.post(`/lawyers/${lawyerId}/rate`, { rating, review, case_id }),
};

// ─── Audit Logs ───────────────────────────────────────────────────────────────
export const auditService = {
  getLogs: (params?: { limit?: number; offset?: number; action?: string; search?: string }) =>
    api.get<{ logs: any[]; total: number }>('/audit-logs', { params }),
};

// ─── Tenants ──────────────────────────────────────────────────────────────────
export const tenantService = {
  getAll: () => api.get<{ tenants: any[] }>('/tenants'),
  create: (data: { name: string; slug: string; domain?: string; plan?: string }) =>
    api.post<{ tenant: any }>('/tenants', data),
  update: (id: string, data: Partial<{ name: string; domain: string; plan: string; status: string }>) =>
    api.patch<{ tenant: any }>(`/tenants/${id}`, data),
  delete: (id: string) => api.delete(`/tenants/${id}`),
};

// ─── Lawyers (extended) ──────────────────────────────────────────────────────
export interface ServiceArea {
  id: string;
  lawyer_id: string;
  tenant_id: string;
  city: string;
  district: string;
  province: string;
  is_primary: boolean;
  created_at?: string;
}

export const lawyerServiceExtended = {
  ...lawyerService,
  getMyCases: (lawyerId: string) =>
    api.get<{ cases: Case[] }>(`/lawyers/${lawyerId}/cases`),
  getServiceAreas: (lawyerId: string) =>
    api.get<{ areas: ServiceArea[] }>(`/lawyers/${lawyerId}/service-areas`),
  updateServiceAreas: (lawyerId: string, areas: { city: string; district?: string; province: string; is_primary?: boolean }[]) =>
    api.post<{ areas: ServiceArea[] }>(`/lawyers/${lawyerId}/service-areas`, { areas }),
  deleteServiceArea: (lawyerId: string, areaId: string) =>
    api.delete(`/lawyers/${lawyerId}/service-areas?areaId=${areaId}`),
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
