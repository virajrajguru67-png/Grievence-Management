import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateGrievance } from '@/hooks/useGrievances';
import { useQuery } from '@tanstack/react-query';
import { categoryService } from '@/services/categoryService';
import { departmentService } from '@/services/departmentService';
import type { Category, Department } from '@/types/database';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';

export default function CreateGrievance() {
  const navigate = useNavigate();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.subject || !formData.description || !formData.category_id || !formData.department_id) {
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
          navigate('/my-grievances');
        },
      }
    );
  };

  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 max-w-full overflow-x-hidden">
      <Card>
        <CardHeader>
          <CardTitle>Create New Grievance</CardTitle>
          <CardDescription>Submit a new grievance for review</CardDescription>
        </CardHeader>
        <CardContent>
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

            <div className="flex gap-4">
              <Button type="submit" disabled={createGrievance.isPending} className="flex-1">
                {createGrievance.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Grievance
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/my-grievances')}
                disabled={createGrievance.isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

