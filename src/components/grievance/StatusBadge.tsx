import { Badge } from '@/components/ui/badge';
import type { GrievanceStatus } from '@/types/database';

interface StatusBadgeProps {
  status: GrievanceStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusConfig: Record<GrievanceStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline' }> = {
    submitted: { label: 'Submitted', variant: 'default' },
    acknowledged: { label: 'Acknowledged', variant: 'info' },
    in_progress: { label: 'In Progress', variant: 'info' },
    pending_information: { label: 'Pending Information', variant: 'warning' },
    escalated: { label: 'Escalated', variant: 'warning' },
    resolved: { label: 'Resolved', variant: 'success' },
    closed: { label: 'Closed', variant: 'secondary' },
    reopened: { label: 'Reopened', variant: 'warning' },
  };

  const config = statusConfig[status];

  return <Badge variant={config.variant}>{config.label}</Badge>;
}

