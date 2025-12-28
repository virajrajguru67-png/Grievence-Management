import { apiClient } from '@/integrations/api/client';

export interface Attachment {
  id: string;
  grievance_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  uploaded_by: string;
  created_at: string;
  public_url: string;
  uploaded_by_user?: {
    id: string;
    full_name: string;
    email: string;
  };
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const attachmentService = {
  async upload(grievanceId: string, file: File) {
    if (file.size > MAX_FILE_SIZE) {
      throw new Error('File size exceeds 10MB limit');
    }

    return apiClient.uploadFile<Attachment>('/attachments', file, {
      grievance_id: grievanceId
    });
  },

  async getByGrievance(grievanceId: string) {
    return apiClient.get<Attachment[]>(`/attachments/grievance/${grievanceId}`);
  },

  async getDownloadUrl(filePath: string) {
    // In MySQL version, files are served directly via /uploads endpoint
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    return `${apiUrl.replace('/api', '')}/uploads/${filePath}`;
  },

  async delete(id: string) {
    return apiClient.delete(`/attachments/${id}`);
  },
};
