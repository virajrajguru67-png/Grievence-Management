import { apiClient } from '@/integrations/api/client';

export interface CreateCommentData {
  grievance_id: string;
  comment: string;
  is_internal: boolean;
}

export interface Comment {
  id: string;
  grievance_id: string;
  comment: string;
  is_internal: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  created_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
}

export const commentService = {
  async create(data: CreateCommentData) {
    return apiClient.post<Comment>('/comments', data);
  },

  async getByGrievance(grievanceId: string) {
    return apiClient.get<Comment[]>(`/comments/grievance/${grievanceId}`);
  },

  async update(id: string, comment: string) {
    return apiClient.patch<Comment>(`/comments/${id}`, { comment });
  },

  async delete(id: string) {
    return apiClient.delete(`/comments/${id}`);
  },
};
