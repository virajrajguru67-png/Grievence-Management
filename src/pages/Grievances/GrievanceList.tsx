import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGrievances } from '@/hooks/useGrievances';
import { useQuery } from '@tanstack/react-query';
import { categoryService } from '@/services/categoryService';
import { departmentService } from '@/services/departmentService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatusBadge } from '@/components/grievance/StatusBadge';
import { PriorityBadge } from '@/components/grievance/PriorityBadge';
import { CreateGrievanceModal } from '@/components/grievance/CreateGrievanceModal';
import { Plus, Search, Loader2, List, Grid } from 'lucide-react';
import { format } from 'date-fns';
import type { GrievanceStatus, GrievancePriority } from '@/types/database';
import { cn } from "@/lib/utils";

export default function GrievanceList() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<GrievanceStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<GrievancePriority | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
  });
  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const { data: grievances, isLoading } = useGrievances({
    search: searchQuery || undefined,
    status: statusFilter !== 'all' ? statusFilter : undefined,
    priority: priorityFilter !== 'all' ? priorityFilter : undefined,
    category_id: categoryFilter !== 'all' ? categoryFilter : undefined,
    department_id: departmentFilter !== 'all' ? departmentFilter : undefined,
  });

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Grievances</h1>
          <p className="text-muted-foreground mt-1">View and manage all system grievances</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center border border-border/60 rounded-md shadow-sm bg-card">
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className={cn("rounded-r-none px-3", viewMode === 'list' && "bg-muted font-medium")}
            >
              <List className="h-4 w-4" />
            </Button>
            <div className="w-[1px] h-4 bg-border/60"></div>
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className={cn("rounded-l-none px-3", viewMode === 'grid' && "bg-muted font-medium")}
            >
              <Grid className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={() => setCreateModalOpen(true)} className="shadow-sm">
            <Plus className="mr-2 h-4 w-4" />
            New Grievance
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search grievances..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="acknowledged">Acknowledged</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={(value: any) => setPriorityFilter(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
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
          </CardContent>
        </Card>
      )}

      <CreateGrievanceModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

