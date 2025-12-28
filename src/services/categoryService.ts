import { apiClient } from '@/integrations/api/client';
import type { Category } from '@/types/database';

export const categoryService = {
  async getAll(departmentId?: string) {
    const params = departmentId ? `?department_id=${departmentId}` : '';
    return apiClient.get<Category[]>(`/categories${params}`);
  },

  async getById(id: string) {
    return apiClient.get<Category>(`/categories/${id}`);
  },

  async create(name: string, description?: string, departmentId?: string) {
    return apiClient.post<Category>('/categories', {
      name,
      description,
      department_id: departmentId
    });
  },

  async update(id: string, updates: { name?: string; description?: string; department_id?: string }) {
    return apiClient.patch<Category>(`/categories/${id}`, updates);
  },

  async delete(id: string) {
    return apiClient.delete(`/categories/${id}`);
  },
};
