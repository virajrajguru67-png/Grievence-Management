import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { attachmentService } from '@/services/attachmentService';
import { toast } from 'sonner';

export function useAttachments(grievanceId: string) {
  return useQuery({
    queryKey: ['attachments', grievanceId],
    queryFn: () => attachmentService.getByGrievance(grievanceId),
    enabled: !!grievanceId,
  });
}

export function useUploadAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ grievanceId, file, userId }: { grievanceId: string; file: File; userId: string }) =>
      attachmentService.upload(grievanceId, file, userId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attachments', variables.grievanceId] });
      toast.success('File uploaded successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to upload file', { description: error.message });
    },
  });
}

export function useDeleteAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, userId }: { id: string; userId: string }) =>
      attachmentService.delete(id, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attachments'] });
      toast.success('File deleted successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to delete file', { description: error.message });
    },
  });
}

