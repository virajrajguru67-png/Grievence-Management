import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { assignmentService } from '@/services/assignmentService';
import { toast } from 'sonner';

export function useAssignmentHistory(grievanceId: string) {
  return useQuery({
    queryKey: ['assignment-history', grievanceId],
    queryFn: () => assignmentService.getAssignmentHistory(grievanceId),
    enabled: !!grievanceId,
  });
}

export function useAssignGrievance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ grievanceId, assignedTo, assignedBy, notes }: { grievanceId: string; assignedTo: string; assignedBy: string; notes?: string }) =>
      assignmentService.assign({ 
        grievance_id: grievanceId, 
        assigned_to: assignedTo, 
        notes 
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      queryClient.invalidateQueries({ queryKey: ['grievance', variables.grievanceId] });
      queryClient.invalidateQueries({ queryKey: ['assignment-history', variables.grievanceId] });
      toast.success('Grievance assigned successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to assign grievance', { description: error.message });
    },
  });
}

export function useUnassignGrievance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ grievanceId, userId }: { grievanceId: string; userId: string }) =>
      assignmentService.unassign(grievanceId, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      queryClient.invalidateQueries({ queryKey: ['grievance', variables.grievanceId] });
      queryClient.invalidateQueries({ queryKey: ['assignment-history', variables.grievanceId] });
      toast.success('Grievance unassigned successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to unassign grievance', { description: error.message });
    },
  });
}

export function useReassignGrievance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ grievanceId, newAssignee, assignedBy, notes }: { grievanceId: string; newAssignee: string; assignedBy: string; notes?: string }) =>
      assignmentService.reassign(grievanceId, newAssignee, assignedBy, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['grievances'] });
      queryClient.invalidateQueries({ queryKey: ['grievance', variables.grievanceId] });
      queryClient.invalidateQueries({ queryKey: ['assignment-history', variables.grievanceId] });
      toast.success('Grievance reassigned successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to reassign grievance', { description: error.message });
    },
  });
}

