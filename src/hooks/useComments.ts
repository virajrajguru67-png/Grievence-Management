import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commentService, type CreateCommentData } from '@/services/commentService';
import { toast } from 'sonner';

export function useComments(grievanceId: string, userId: string, userRole: string) {
  return useQuery({
    queryKey: ['comments', grievanceId],
    queryFn: () => commentService.getByGrievance(grievanceId, userId, userRole),
    enabled: !!grievanceId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, userId }: { data: CreateCommentData; userId: string }) =>
      commentService.create(data, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['comments', variables.data.grievance_id] });
      toast.success('Comment added successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to add comment', { description: error.message });
    },
  });
}

export function useUpdateComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, comment, userId }: { id: string; comment: string; userId: string }) =>
      commentService.update(id, comment, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      toast.success('Comment updated successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to update comment', { description: error.message });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) =>
      commentService.delete(id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] });
      toast.success('Comment deleted successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to delete comment', { description: error.message });
    },
  });
}

