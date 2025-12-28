import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { activityService } from '@/services/activityService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Search } from 'lucide-react';
import { format } from 'date-fns';

export default function AuditLogs() {
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs', actionFilter],
    queryFn: () => activityService.getAll({ action: actionFilter !== 'all' ? actionFilter : undefined }),
  });

  const filteredLogs = logs?.filter((log: any) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      log.user?.full_name?.toLowerCase().includes(query) ||
      log.grievance?.ticket_number?.toLowerCase().includes(query) ||
      log.action?.toLowerCase().includes(query)
    );
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold">Audit Logs</h1>
        <p className="text-xs sm:text-sm text-muted-foreground">View system activity and audit trail</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="grievance_created">Grievance Created</SelectItem>
            <SelectItem value="status_changed">Status Changed</SelectItem>
            <SelectItem value="grievance_assigned">Grievance Assigned</SelectItem>
            <SelectItem value="comment_added">Comment Added</SelectItem>
            <SelectItem value="attachment_uploaded">Attachment Uploaded</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader className="p-4">
          <CardTitle className="text-base">Activity Logs</CardTitle>
          <CardDescription className="text-xs">Complete audit trail of all system actions</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Grievance</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs && filteredLogs.length > 0 ? (
                filteredLogs.map((log: any) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm">
                      {format(new Date(log.created_at), 'MMM d, yyyy h:mm a')}
                    </TableCell>
                    <TableCell>{log.user?.full_name || 'Unknown'}</TableCell>
                    <TableCell>
                      <span className="font-medium capitalize">
                        {log.action?.replace(/_/g, ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      {log.grievance ? (
                        <a
                          href={`/grievances/${log.grievance_id}`}
                          className="text-primary hover:underline"
                        >
                          {log.grievance.ticket_number}
                        </a>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {log.details ? JSON.stringify(log.details) : '-'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No logs found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
