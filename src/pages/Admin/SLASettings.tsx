import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { slaService } from '@/services/slaService';
import { categoryService } from '@/services/categoryService';
import { departmentService } from '@/services/departmentService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { GrievancePriority } from '@/types/database';

export default function SLASettings() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSLA, setSelectedSLA] = useState<any>(null);
  const [priority, setPriority] = useState<GrievancePriority>('medium');
  const [categoryId, setCategoryId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [responseTime, setResponseTime] = useState('24');
  const [resolutionTime, setResolutionTime] = useState('72');

  const { data: slaConfigs, isLoading } = useQuery({
    queryKey: ['sla-configs'],
    queryFn: () => slaService.getAllConfigs(),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
  });

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  const createSLA = useMutation({
    mutationFn: () =>
      slaService.createConfig({
        priority,
        category_id: categoryId || null,
        department_id: departmentId || null,
        response_time_hours: parseInt(responseTime),
        resolution_time_hours: parseInt(resolutionTime),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sla-configs'] });
      toast.success('SLA configuration created successfully!');
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error('Failed to create SLA configuration', { description: error.message });
    },
  });

  const updateSLA = useMutation({
    mutationFn: (id: string) =>
      slaService.updateConfig(id, {
        priority,
        category_id: categoryId || null,
        department_id: departmentId || null,
        response_time_hours: parseInt(responseTime),
        resolution_time_hours: parseInt(resolutionTime),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sla-configs'] });
      toast.success('SLA configuration updated successfully!');
      setDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error('Failed to update SLA configuration', { description: error.message });
    },
  });

  const resetForm = () => {
    setPriority('medium');
    setCategoryId('');
    setDepartmentId('');
    setResponseTime('24');
    setResolutionTime('72');
    setSelectedSLA(null);
  };

  const handleCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleEdit = (sla: any) => {
    setSelectedSLA(sla);
    setPriority(sla.priority);
    setCategoryId(sla.category_id || '');
    setDepartmentId(sla.department_id || '');
    setResponseTime(sla.response_time_hours.toString());
    setResolutionTime(sla.resolution_time_hours.toString());
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!responseTime || !resolutionTime) {
      toast.error('Response and resolution times are required');
      return;
    }

    if (selectedSLA) {
      updateSLA.mutate(selectedSLA.id);
    } else {
      createSLA.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold">SLA Settings</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">Configure Service Level Agreements</p>
        </div>
        <Button size="sm" onClick={handleCreate} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          New SLA Configuration
        </Button>
      </div>

      <Card>
        <CardHeader className="p-4">
          <CardTitle className="text-base">SLA Configurations</CardTitle>
          <CardDescription className="text-xs">View and manage SLA rules</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-4">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Priority</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Response Time</TableHead>
                <TableHead>Resolution Time</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slaConfigs && slaConfigs.length > 0 ? (
                slaConfigs.map((sla: any) => (
                  <TableRow key={sla.id}>
                    <TableCell className="font-medium capitalize">{sla.priority}</TableCell>
                    <TableCell>{sla.category?.name || 'All'}</TableCell>
                    <TableCell>{sla.department?.name || 'All'}</TableCell>
                    <TableCell>{sla.response_time_hours} hours</TableCell>
                    <TableCell>{sla.resolution_time_hours} hours</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" onClick={() => handleEdit(sla)}>
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No SLA configurations found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedSLA ? 'Edit SLA Configuration' : 'Create SLA Configuration'}</DialogTitle>
            <DialogDescription>
              {selectedSLA ? 'Update SLA configuration' : 'Create a new SLA configuration'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Priority *</Label>
              <Select value={priority} onValueChange={(value: GrievancePriority) => setPriority(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId || "all"} onValueChange={(value) => setCategoryId(value === "all" ? "" : value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <Select value={departmentId || "all"} onValueChange={(value) => setDepartmentId(value === "all" ? "" : value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Response Time (hours) *</Label>
                <Input
                  type="number"
                  value={responseTime}
                  onChange={(e) => setResponseTime(e.target.value)}
                  min="1"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Resolution Time (hours) *</Label>
                <Input
                  type="number"
                  value={resolutionTime}
                  onChange={(e) => setResolutionTime(e.target.value)}
                  min="1"
                  required
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={createSLA.isPending || updateSLA.isPending}>
              {(createSLA.isPending || updateSLA.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {selectedSLA ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
