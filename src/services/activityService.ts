import { apiClient } from '@/integrations/api/client';

export interface ActivityLog {
  id: string;
  grievance_id: string | null;
  user_id: string;
  action: string;
  details: any;
  created_at: string;
  user?: {
    id: string;
    full_name: string;
    email: string;
  };
  grievance?: {
    ticket_number: string;
    subject: string;
  };
}

export const activityService = {
  async getByGrievance(grievanceId: string) {
    return apiClient.get<ActivityLog[]>(`/activity/grievance/${grievanceId}`);
  },

  async getByUser(limit = 50) {
    return apiClient.get<ActivityLog[]>(`/activity/user?limit=${limit}`);
  },

  async getAll(filters?: {
    user_id?: string;
    grievance_id?: string;
    action?: string;
    start_date?: string;
    end_date?: string;
  }, limit = 100) {
    const params = new URLSearchParams();
    if (filters?.user_id) params.append('user_id', filters.user_id);
    if (filters?.grievance_id) params.append('grievance_id', filters.grievance_id);
    if (filters?.action) params.append('action', filters.action);
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);
    params.append('limit', limit.toString());

    return apiClient.get<ActivityLog[]>(`/activity?${params.toString()}`);
  },
};
