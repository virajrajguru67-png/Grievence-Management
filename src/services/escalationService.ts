import { apiClient } from '@/integrations/api/client';

export interface CreateEscalationData {
  grievance_id: string;
  escalated_from: string;
  escalated_to: string;
  reason: string;
}

export interface Escalation {
  id: string;
  grievance_id: string;
  escalated_from: string;
  escalated_to: string;
  reason: string;
  escalated_by: string;
  created_at: string;
  resolved_at: string | null;
  escalated_from_user?: {
    id: string;
    full_name: string;
    email: string;
  };
  escalated_to_user?: {
    id: string;
    full_name: string;
    email: string;
  };
  escalated_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
}

export const escalationService = {
  async create(data: CreateEscalationData) {
    return apiClient.post<Escalation>('/escalations', data);
  },

  async getByGrievance(grievanceId: string) {
    return apiClient.get<Escalation[]>(`/escalations/grievance/${grievanceId}`);
  },

  async resolve(escalationId: string) {
    return apiClient.patch<Escalation>(`/escalations/${escalationId}/resolve`, {});
  },

  async autoEscalate(grievanceId: string) {
    // This would be handled server-side via cron job or scheduled task
    // For now, just return a promise that resolves
    return Promise.resolve();
  },
};
