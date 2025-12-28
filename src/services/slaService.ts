import { apiClient } from '@/integrations/api/client';
import type { GrievancePriority } from '@/types/database';

export interface SLAConfiguration {
  id?: string;
  category_id?: string | null;
  department_id?: string | null;
  priority: GrievancePriority;
  response_time_hours: number;
  resolution_time_hours: number;
  created_at?: string;
  updated_at?: string;
  category?: {
    id: string;
    name: string;
  };
  department?: {
    id: string;
    name: string;
  };
}

export interface SLATracking {
  id: string;
  grievance_id: string;
  response_deadline: string;
  resolution_deadline: string;
  response_met: boolean | null;
  resolution_met: boolean | null;
  created_at: string;
  updated_at: string;
  response_overdue?: boolean;
  resolution_overdue?: boolean;
  response_time_remaining?: number;
  resolution_time_remaining?: number;
}

export const slaService = {
  async createConfig(data: SLAConfiguration) {
    return apiClient.post<SLAConfiguration>('/sla/configs', data);
  },

  async updateConfig(id: string, data: Partial<SLAConfiguration>) {
    return apiClient.patch<SLAConfiguration>(`/sla/configs/${id}`, data);
  },

  async getAllConfigs() {
    return apiClient.get<SLAConfiguration[]>('/sla/configs');
  },

  async getTracking(grievanceId: string) {
    return apiClient.get<SLATracking | null>(`/sla/tracking/${grievanceId}`);
  },

  async checkViolations() {
    return apiClient.get<{
      response_violations: any[];
      resolution_violations: any[];
    }>('/sla/violations');
  },

  async markResponseMet(grievanceId: string) {
    return apiClient.patch<SLATracking>(`/sla/tracking/${grievanceId}/response`, {});
  },

  async markResolutionMet(grievanceId: string) {
    return apiClient.patch<SLATracking>(`/sla/tracking/${grievanceId}/resolution`, {});
  },

  async getSLAStatus(grievanceId: string) {
    return this.getTracking(grievanceId);
  },
};
