import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useGrievances } from '@/hooks/useGrievances';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/grievance/StatusBadge';
import { PriorityBadge } from '@/components/grievance/PriorityBadge';
import { CreateGrievanceModal } from '@/components/grievance/CreateGrievanceModal';
import { Plus, Loader2, List, Grid } from 'lucide-react';
import { format } from 'date-fns';

export default function MyGrievances() {
  const { user } = useAuth();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const { data: grievances, isLoading } = useGrievances({
    complainant_id: user?.id,
  });

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">My Grievances</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">View all your submitted grievances</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center border rounded-md">
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="rounded-r-none"
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="rounded-l-none"
            >
              <Grid className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Grievance
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : grievances && grievances.length > 0 ? (
        viewMode === 'list' ? (
          <Card>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket Number</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grievances.map((grievance: any) => (
                    <TableRow key={grievance.id}>
                      <TableCell className="font-medium">{grievance.ticket_number}</TableCell>
                      <TableCell>{grievance.subject}</TableCell>
                      <TableCell>{grievance.category?.name || '-'}</TableCell>
                      <TableCell>{grievance.department?.name || '-'}</TableCell>
                      <TableCell>
                        <StatusBadge status={grievance.status} />
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={grievance.priority} />
                      </TableCell>
                      <TableCell>{format(new Date(grievance.created_at), 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        <Link to={`/grievances/${grievance.id}`}>
                          <Button variant="outline" size="sm">View</Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {grievances.map((grievance: any) => (
              <Card key={grievance.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        {grievance.ticket_number}
                        <StatusBadge status={grievance.status} />
                        <PriorityBadge priority={grievance.priority} />
                      </CardTitle>
                      <CardDescription className="mt-1">{grievance.subject}</CardDescription>
                      <div className="mt-2 text-xs text-muted-foreground">
                        {grievance.category?.name} • {grievance.department?.name} • {format(new Date(grievance.created_at), 'MMM d, yyyy')}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link to={`/grievances/${grievance.id}`}>
                    <Button variant="outline" className="w-full">View Details</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No grievances found</p>
            <Button className="mt-4" onClick={() => setCreateModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Grievance
            </Button>
          </CardContent>
        </Card>
      )}

      <CreateGrievanceModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

