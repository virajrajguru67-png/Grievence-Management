import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { grievanceService, type CreateGrievanceData, type UpdateGrievanceData } from '@/services/grievanceService';
import type { GrievanceStatus, GrievancePriority } from '@/types/database';
import { toast } from 'sonner';

export function useGrievances(filters?: {
  status?: GrievanceStatus;
  priority?: GrievancePriority;
  category_id?: string;
  department_id?: string;
  assigned_to?: string;
  complainant_id?: string;
  search?: string;
}, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['grievances', filters],
    queryFn: () => grievanceService.getAll(filters),
    ...options
  });
}

export function useGrievance(id: string) {
  return useQuery({
    queryKey: ['grievance', id],
    queryFn: () => grievanceService.getById(id),
    enabled: !!id,
  });
}

export function useCreateGrievance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, userId }: { data: CreateGrievanceData; userId: string }) =>
      grievanceService.create(data, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      toast.success('Grievance created successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to create grievance', { description: error.message });
    },
  });
}

export function useUpdateGrievance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates, userId }: { id: string; updates: UpdateGrievanceData; userId: string }) =>
      grievanceService.update(id, updates, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      queryClient.invalidateQueries({ queryKey: ['grievance', variables.id] });
      toast.success('Grievance updated successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to update grievance', { description: error.message });
    },
  });
}

export function useUpdateGrievanceStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, userId, notes }: { id: string; status: GrievanceStatus; userId: string; notes?: string }) =>
      grievanceService.updateStatus(id, status, userId, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      queryClient.invalidateQueries({ queryKey: ['grievance', variables.id] });
      toast.success('Status updated successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to update status', { description: error.message });
    },
  });
}

