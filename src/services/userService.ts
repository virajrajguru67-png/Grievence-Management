import { apiClient } from '@/integrations/api/client';
import type { UserRole, Profile } from '@/types/database';

export interface User extends Profile {
  role?: UserRole;
  department?: {
    id: string;
    name: string;
    description: string | null;
  };
}

export const userService = {
  async getAll() {
    return apiClient.get<User[]>('/users');
  },

  async getById(id: string) {
    return apiClient.get<User>(`/users/${id}`);
  },

  async updateRole(userId: string, role: UserRole) {
    return apiClient.patch(`/users/${userId}/role`, { role });
  },

  async updateProfile(userId: string, updates: {
    full_name?: string;
    avatar_url?: string;
    department_id?: string | null;
  }) {
    return apiClient.patch<Profile>(`/users/${userId}`, updates);
  },

  async getHandlers() {
    return apiClient.get<User[]>('/users/handlers');
  },
};
