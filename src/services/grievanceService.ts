import { apiClient } from '@/integrations/api/client';
import type { Grievance, GrievancePriority, GrievanceStatus } from '@/types/database';

export interface CreateGrievanceData {
  subject: string;
  description: string;
  category_id: string;
  department_id: string;
  priority: GrievancePriority;
  is_anonymous?: boolean;
}

export interface UpdateGrievanceData {
  subject?: string;
  description?: string;
  category_id?: string;
  department_id?: string;
  priority?: GrievancePriority;
  status?: GrievanceStatus;
  assigned_to?: string | null;
}

export const grievanceService = {
  async create(data: CreateGrievanceData, complainantId: string) {
    return apiClient.post<Grievance>('/grievances', data);
  },

  async getAll(filters?: {
    status?: GrievanceStatus;
    priority?: GrievancePriority;
    category_id?: string;
    department_id?: string;
    assigned_to?: string;
    complainant_id?: string;
    search?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.category_id) params.append('category_id', filters.category_id);
    if (filters?.department_id) params.append('department_id', filters.department_id);
    if (filters?.assigned_to) params.append('assigned_to', filters.assigned_to);
    if (filters?.complainant_id) params.append('complainant_id', filters.complainant_id);
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString();
    return apiClient.get<Grievance[]>(`/grievances${queryString ? `?${queryString}` : ''}`);
  },

  async getById(id: string) {
    return apiClient.get<Grievance>(`/grievances/${id}`);
  },

  async update(id: string, updates: UpdateGrievanceData, userId?: string) {
    return apiClient.patch<Grievance>(`/grievances/${id}`, updates);
  },

  async updateStatus(id: string, status: GrievanceStatus, userId: string, notes?: string) {
    return apiClient.patch<Grievance>(`/grievances/${id}`, { status, notes });
  },

  async delete(id: string) {
    return apiClient.delete(`/grievances/${id}`);
  },
};
