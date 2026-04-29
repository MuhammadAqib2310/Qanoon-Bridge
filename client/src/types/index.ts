export type Role = 'citizen' | 'lawyer' | 'admin' | 'super_admin';

export interface User {
  id: string;
  tenant_id: string;
  email: string;
  full_name: string;
  phone?: string;
  cnic?: string;
  avatar_url?: string;
  role: Role;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export interface LawyerProfile extends User {
  bar_license_no: string;
  specialization: string;
  experience_years: number;
  bio?: string;
  service_city: string;
  service_district: string;
  service_province: string;
  office_latitude?: number;
  office_longitude?: number;
  max_radius_km: number;
  verification_status: 'pending' | 'verified' | 'rejected';
  rating: number;
  cases_handled: number;
}

export interface Case {
  id: string;
  tenant_id: string;
  submitted_by: string;
  assigned_lawyer?: string;
  title: string;
  description: string;
  category: string;
  sub_category?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'submitted' | 'under_review' | 'validated' | 'assigned' | 'in_progress' | 'aggregated' | 'resolved' | 'closed' | 'rejected';
  location_city: string;
  location_district: string;
  location_province: string;
  submitted_at: string;
  resolved_at?: string;
  updated_at: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain?: string;
  plan: 'free' | 'basic' | 'premium';
  status: 'active' | 'suspended' | 'trial';
  settings: Record<string, any>;
  created_at: string;
}

export interface CaseDocument {
  id: string;
  case_id: string;
  tenant_id: string;
  uploaded_by: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  created_at: string;
  uploader_name?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
