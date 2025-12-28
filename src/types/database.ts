export type UserRole = 'complainant' | 'handler' | 'department_head' | 'admin' | 'super_admin';
export type GrievancePriority = 'low' | 'medium' | 'high' | 'critical';
export type GrievanceStatus = 'submitted' | 'acknowledged' | 'in_progress' | 'pending_information' | 'escalated' | 'resolved' | 'closed' | 'reopened';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  department_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  head_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  department_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Grievance {
  id: string;
  ticket_number: string;
  subject: string;
  description: string;
  category_id: string;
  department_id: string;
  priority: GrievancePriority;
  status: GrievanceStatus;
  complainant_id: string;
  assigned_to: string | null;
  is_anonymous: boolean;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
  // Joined data
  category?: Category;
  department?: Department;
  complainant?: Profile;
  assigned_user?: Profile;
}

