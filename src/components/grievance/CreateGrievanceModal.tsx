import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateGrievance } from '@/hooks/useGrievances';
import { useQuery } from '@tanstack/react-query';
import { categoryService } from '@/services/categoryService';
import { departmentService } from '@/services/departmentService';
import type { Category, Department } from '@/types/database';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface CreateGrievanceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateGrievanceModal({ open, onOpenChange }: CreateGrievanceModalProps) {
  const { user } = useAuth();
  const createGrievance = useCreateGrievance();
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.getAll(),
  });
  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
  });

  // Type assertions for the data arrays
  const typedCategories = (categories || []) as (Category & { department?: Department | null })[];
  const typedDepartments = (departments || []) as Department[];

  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category_id: '',
    department_id: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    is_anonymous: false,
  });

  const resetForm = () => {
    setFormData({
      subject: '',
      description: '',
      category_id: '',
      department_id: '',
      priority: 'medium',
      is_anonymous: false,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('You must be logged in to create a grievance');
      return;
    }

    if (!formData.subject || !formData.description || !formData.category_id || !formData.department_id) {
      toast.error('Please fill in all required fields');
      return;
    }

    createGrievance.mutate(
      {
        data: {
          subject: formData.subject,
          description: formData.description,
          category_id: formData.category_id,
          department_id: formData.department_id,
          priority: formData.priority,
          is_anonymous: formData.is_anonymous,
        },
        userId: user.id,
      },
      {
        onSuccess: () => {
          toast.success('Grievance created successfully!');
          resetForm();
          onOpenChange(false);
        },
        onError: (error: any) => {
          toast.error('Failed to create grievance', { description: error.message });
        },
      }
    );
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Grievance</DialogTitle>
          <DialogDescription>Submit a new grievance for review</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
              disabled={createGrievance.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={6}
              disabled={createGrievance.isPending}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Department *</Label>
              <Select
                value={formData.department_id}
                onValueChange={(value) => setFormData({ ...formData, department_id: value, category_id: '' })}
                required
                disabled={createGrievance.isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {typedDepartments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                required
                disabled={createGrievance.isPending || !formData.department_id}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {typedCategories
                    .filter((cat) => !formData.department_id || cat.department_id === formData.department_id)
                    .map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priority *</Label>
            <Select
              value={formData.priority}
              onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
              required
              disabled={createGrievance.isPending}
            >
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

          <div className="flex items-center space-x-2">
            <Checkbox
              id="anonymous"
              checked={formData.is_anonymous}
              onCheckedChange={(checked) => setFormData({ ...formData, is_anonymous: checked as boolean })}
              disabled={createGrievance.isPending}
            />
            <Label htmlFor="anonymous" className="cursor-pointer">
              Submit anonymously
            </Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createGrievance.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createGrievance.isPending}>
              {createGrievance.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Submit Grievance
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

