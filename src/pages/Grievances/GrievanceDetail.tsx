import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useGrievance, useUpdateGrievanceStatus } from '@/hooks/useGrievances';
import { useAssignGrievance } from '@/hooks/useAssignments';
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/userService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/grievance/StatusBadge';
import { PriorityBadge } from '@/components/grievance/PriorityBadge';
import { CommentThread } from '@/components/comments/CommentThread';
import { AttachmentList } from '@/components/attachments/AttachmentList';
import { ArrowLeft, Loader2, UserPlus } from 'lucide-react';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState } from 'react';
import type { GrievanceStatus } from '@/types/database';

export default function GrievanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { data: grievance, isLoading } = useGrievance(id || '');
  const updateStatus = useUpdateGrievanceStatus();
  const assignGrievance = useAssignGrievance();
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedHandler, setSelectedHandler] = useState('');

  const { data: handlers = [], isLoading: handlersLoading, error: handlersError } = useQuery({
    queryKey: ['handlers'],
    queryFn: () => userService.getHandlers(),
    enabled: ['handler', 'department_head', 'admin', 'super_admin'].includes(role || ''),
  });

  const canAssign = ['department_head', 'admin', 'super_admin'].includes(role || '');
  const canUpdateStatus = ['handler', 'department_head', 'admin', 'super_admin'].includes(role || '');

  const handleStatusChange = (newStatus: GrievanceStatus) => {
    if (!user || !id) return;
    updateStatus.mutate({ id, status: newStatus, userId: user.id });
  };

  const handleAssign = () => {
    if (!user || !id || !selectedHandler) return;
    assignGrievance.mutate(
      {
        grievanceId: id,
        assignedTo: selectedHandler,
        assignedBy: user.id,
      },
      {
        onSuccess: () => {
          setAssignDialogOpen(false);
          setSelectedHandler('');
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!grievance) {
    return (
      <div className="w-full px-4 sm:px-6 py-4 sm:py-6 max-w-full overflow-x-hidden">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-sm text-muted-foreground">Grievance not found</p>
            <Link to="/grievances">
              <Button variant="outline" size="sm" className="mt-4">Back to Grievances</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start max-w-[1600px] mx-auto">
        {/* Main Content Column */}
        <div className="flex-1 space-y-6 min-w-0">
          <div className="flex items-start gap-4">
            <Link to="/grievances">
              <Button variant="ghost" size="icon" className="mt-1 h-8 w-8 rounded-full hover:bg-muted">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">{grievance.ticket_number}</h1>
                <StatusBadge status={grievance.status} />
                <PriorityBadge priority={grievance.priority} />
              </div>
              <h2 className="text-xl font-medium text-muted-foreground break-words">{grievance.subject}</h2>
            </div>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">{grievance.description}</p>
            </CardContent>
          </Card>

          <AttachmentList grievanceId={grievance.id} />
          <CommentThread grievanceId={grievance.id} />
        </div>

        {/* Sidebar Column */}
        <div className="w-full lg:w-80 xl:w-96 space-y-6 flex-shrink-0">
          {/* Actions Card */}
          {(canAssign || canUpdateStatus) && (
            <Card className="shadow-sm border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-primary">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {canAssign && (
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-background hover:bg-background/80"
                    onClick={() => setAssignDialogOpen(true)}
                    disabled={!!grievance.assigned_to}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    {grievance.assigned_to ? 'Reassign' : 'Assign Handler'}
                  </Button>
                )}

                {canUpdateStatus && (
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-muted-foreground">Update Status</span>
                    <Select
                      value={grievance.status}
                      onValueChange={(value: GrievanceStatus) => handleStatusChange(value)}
                      disabled={updateStatus.isPending}
                    >
                      <SelectTrigger className="w-full bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="submitted">Submitted</SelectItem>
                        <SelectItem value="acknowledged">Acknowledged</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="pending_information">Pending Information</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Details Card */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Ticket Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Category</span>
                  <p className="text-sm font-medium">{grievance.category?.name || '-'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Department</span>
                  <p className="text-sm font-medium">{grievance.department?.name || '-'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Created</span>
                  <p className="text-sm font-medium">{format(new Date(grievance.created_at), 'MMM d, yyyy h:mm a')}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Complainant</span>
                  <p className="text-sm font-medium flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] items-center">
                      {grievance.complainant?.full_name?.charAt(0) || 'U'}
                    </div>
                    {grievance.complainant?.full_name || 'Anonymous'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">Assigned To</span>
                  <p className="text-sm font-medium">
                    {grievance.assigned_user ? (
                      <span className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded-full bg-orange-500/10 text-orange-600 flex items-center justify-center text-[10px]">
                          {grievance.assigned_user.full_name?.charAt(0) || 'H'}
                        </div>
                        {grievance.assigned_user.full_name}
                      </span>
                    ) : (
                      <span className="text-muted-foreground italic">Unassigned</span>
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Grievance</DialogTitle>
            <DialogDescription>Select a handler to assign this grievance to</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 sm:space-y-4 py-2 sm:py-4">
            {handlersLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="ml-2 text-xs sm:text-sm text-muted-foreground">Loading handlers...</span>
              </div>
            ) : handlersError ? (
              <div className="text-xs sm:text-sm text-destructive py-4">
                Error loading handlers. Please try again.
              </div>
            ) : handlers.length === 0 ? (
              <div className="text-xs sm:text-sm text-muted-foreground py-4">
                No handlers available. Please ensure there are users with "handler" or "department_head" roles in the system.
              </div>
            ) : (
              <Select value={selectedHandler} onValueChange={setSelectedHandler}>
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Select handler" />
                </SelectTrigger>
                <SelectContent>
                  {handlers.map((handler: any) => (
                    <SelectItem key={handler.id} value={handler.id}>
                      {handler.full_name || handler.email} {handler.department?.name ? `(${handler.department.name})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAssignDialogOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleAssign} disabled={!selectedHandler || assignGrievance.isPending}>
              {assignGrievance.isPending && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

