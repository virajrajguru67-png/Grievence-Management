import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface CommentItemProps {
  comment: any;
}

export function CommentItem({ comment }: CommentItemProps) {
  const user = comment.created_by_user;
  const initials = user?.full_name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <div className="flex gap-3">
      <Avatar>
        <AvatarImage src={user?.avatar_url} />
        <AvatarFallback>{initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">{user?.full_name || 'Unknown'}</span>
          {comment.is_internal && (
            <Badge variant="secondary" className="text-xs">Internal</Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {format(new Date(comment.created_at), 'MMM d, yyyy h:mm a')}
          </span>
        </div>
        <p className="text-sm whitespace-pre-wrap">{comment.comment}</p>
      </div>
    </div>
  );
}

