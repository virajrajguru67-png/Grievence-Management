import { useQuery } from '@tanstack/react-query';
import { useGrievances } from '@/hooks/useGrievances';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Download } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function Reports() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { data: grievances } = useGrievances({
    status: statusFilter !== 'all' ? statusFilter as any : undefined,
  });

  const handleExport = () => {
    // TODO: Implement CSV/PDF export
    alert('Export functionality coming soon!');
  };

  const stats = {
    total: grievances?.length || 0,
    submitted: grievances?.filter((g: any) => g.status === 'submitted').length || 0,
    inProgress: grievances?.filter((g: any) => g.status === 'in_progress').length || 0,
    resolved: grievances?.filter((g: any) => g.status === 'resolved').length || 0,
    closed: grievances?.filter((g: any) => g.status === 'closed').length || 0,
  };

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">Reports</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">Grievance reports and analytics</p>
        </div>
        <Button size="sm" onClick={handleExport} className="w-full sm:w-auto">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Submitted</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.submitted}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.resolved}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Grievance Report</CardTitle>
              <CardDescription className="text-xs">Detailed grievance listing</CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grievances && grievances.length > 0 ? (
                grievances.map((grievance: any) => (
                  <TableRow key={grievance.id}>
                    <TableCell className="font-medium">{grievance.ticket_number}</TableCell>
                    <TableCell>{grievance.subject}</TableCell>
                    <TableCell>{grievance.status}</TableCell>
                    <TableCell className="capitalize">{grievance.priority}</TableCell>
                    <TableCell>{format(new Date(grievance.created_at), 'MMM d, yyyy')}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No grievances found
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
