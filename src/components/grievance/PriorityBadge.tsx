import { Badge } from '@/components/ui/badge';
import type { GrievancePriority } from '@/types/database';

interface PriorityBadgeProps {
  priority: GrievancePriority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const priorityConfig: Record<GrievancePriority, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline' }> = {
    low: { label: 'Low', variant: 'secondary' },
    medium: { label: 'Medium', variant: 'default' },
    high: { label: 'High', variant: 'warning' },
    critical: { label: 'Critical', variant: 'destructive' },
  };

  const config = priorityConfig[priority];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

