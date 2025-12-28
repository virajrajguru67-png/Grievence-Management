import { useComments } from '@/hooks/useComments';
import { useAuth } from '@/contexts/AuthContext';
import { CommentItem } from './CommentItem';
import { CommentForm } from './CommentForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

interface CommentThreadProps {
  grievanceId: string;
}

export function CommentThread({ grievanceId }: CommentThreadProps) {
  const { user, role } = useAuth();
  const { data: comments, isLoading } = useComments(grievanceId, user?.id || '', role || 'complainant');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="p-4">
        <CardTitle className="text-base">Comments</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-3 sm:space-y-4">
        {comments && comments.length > 0 ? (
          <div className="space-y-3 sm:space-y-4">
            {comments.map((comment: any) => (
              <CommentItem key={comment.id} comment={comment} />
            ))}
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-muted-foreground">No comments yet</p>
        )}
        <CommentForm grievanceId={grievanceId} />
      </CardContent>
    </Card>
  );
}

