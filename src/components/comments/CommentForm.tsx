import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateComment } from '@/hooks/useComments';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

interface CommentFormProps {
  grievanceId: string;
}

export function CommentForm({ grievanceId }: CommentFormProps) {
  const { user, role } = useAuth();
  const createComment = useCreateComment();
  const [comment, setComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const canPostInternal = ['handler', 'department_head', 'admin', 'super_admin'].includes(role || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !comment.trim()) return;

    createComment.mutate(
      {
        data: {
          grievance_id: grievanceId,
          comment: comment.trim(),
          is_internal: isInternal && canPostInternal,
        },
        userId: user.id,
      },
      {
        onSuccess: () => {
          setComment('');
          setIsInternal(false);
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-3">
      <Textarea
        placeholder="Add a comment..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        disabled={createComment.isPending}
        className="text-sm"
      />
      {canPostInternal && (
        <div className="flex items-center space-x-2">
          <Checkbox
            id="internal"
            checked={isInternal}
            onCheckedChange={(checked) => setIsInternal(checked as boolean)}
            disabled={createComment.isPending}
          />
          <Label htmlFor="internal" className="cursor-pointer text-xs sm:text-sm">
            Internal comment (not visible to complainant)
          </Label>
        </div>
      )}
      <Button type="submit" size="sm" disabled={createComment.isPending || !comment.trim()}>
        {createComment.isPending && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
        Post Comment
      </Button>
    </form>
  );
}

