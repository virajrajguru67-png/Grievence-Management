import { apiClient } from '@/integrations/api/client';

export interface Assignment {
  id: string;
  grievance_id: string;
  assigned_to: string;
  assigned_by: string;
  assigned_at: string;
  unassigned_at: string | null;
  notes: string | null;
  assigned_to_user?: {
    id: string;
    full_name: string;
    email: string;
  };
  assigned_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
}

export interface AssignData {
  grievance_id: string;
  assigned_to: string;
  notes?: string;
}

export const assignmentService = {
  async assign(data: AssignData) {
    return apiClient.post<Assignment>('/assignments', data);
  },

  async unassign(grievanceId: string) {
    return apiClient.patch(`/assignments/${grievanceId}/unassign`, {});
  },

  async reassign(grievanceId: string, newAssignee: string, notes?: string) {
    await this.unassign(grievanceId);
    return this.assign({ grievance_id: grievanceId, assigned_to: newAssignee, notes });
  },

  async getAssignmentHistory(grievanceId: string) {
    return apiClient.get<Assignment[]>(`/assignments/grievance/${grievanceId}`);
  },

  async getHandlersByDepartment(departmentId: string) {
    return apiClient.get<any[]>(`/assignments/handlers/department/${departmentId}`);
  },
};
