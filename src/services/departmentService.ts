import { apiClient } from '@/integrations/api/client';
import type { Department } from '@/types/database';

export const departmentService = {
  async getAll() {
    return apiClient.get<Department[]>('/departments');
  },

  async getById(id: string) {
    return apiClient.get<Department>(`/departments/${id}`);
  },

  async create(name: string, description?: string, headId?: string) {
    return apiClient.post<Department>('/departments', {
      name,
      description,
      head_id: headId
    });
  },

  async update(id: string, updates: { name?: string; description?: string; head_id?: string }) {
    return apiClient.patch<Department>(`/departments/${id}`, updates);
  },

  async delete(id: string) {
    return apiClient.delete(`/departments/${id}`);
  },
};
