import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { slaService } from '@/services/slaService';
import { toast } from 'sonner';

export function useSLATracking(grievanceId: string) {
  return useQuery({
    queryKey: ['sla-tracking', grievanceId],
    queryFn: () => slaService.getSLAStatus(grievanceId),
    enabled: !!grievanceId,
    refetchInterval: 60000, // Refetch every minute
  });
}

export function useSLAViolations() {
  return useQuery({
    queryKey: ['sla-violations'],
    queryFn: () => slaService.checkViolations(),
    refetchInterval: 60000,
  });
}

export function useSLAConfigs() {
  return useQuery({
    queryKey: ['sla-configs'],
    queryFn: () => slaService.getAllConfigs(),
  });
}

export function useCreateSLAConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: any) => slaService.createConfig(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sla-configs'] });
      toast.success('SLA configuration created successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to create SLA configuration', { description: error.message });
    },
  });
}

export function useUpdateSLAConfig() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => slaService.updateConfig(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sla-configs'] });
      toast.success('SLA configuration updated successfully!');
    },
    onError: (error: any) => {
      toast.error('Failed to update SLA configuration', { description: error.message });
    },
  });
}

