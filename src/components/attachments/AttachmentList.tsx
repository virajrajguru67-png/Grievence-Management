import { useAttachments, useDeleteAttachment } from '@/hooks/useAttachments';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AttachmentUpload } from './AttachmentUpload';
import { FileText, Download, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { attachmentService } from '@/services/attachmentService';

interface AttachmentListProps {
  grievanceId: string;
}

export function AttachmentList({ grievanceId }: AttachmentListProps) {
  const { user } = useAuth();
  const { data: attachments, isLoading } = useAttachments(grievanceId);
  const deleteAttachment = useDeleteAttachment();

  const handleDownload = async (filePath: string, fileName: string) => {
    try {
      const url = await attachmentService.getDownloadUrl(filePath);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
    } catch (error: any) {
      console.error('Download failed:', error);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this attachment?')) {
      deleteAttachment.mutate({ id, userId: user?.id || '' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Attachments</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <AttachmentUpload grievanceId={grievanceId} />
        {attachments && attachments.length > 0 ? (
          <div className="space-y-1.5">
            {attachments.map((attachment: any) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between p-2 border rounded-md"
              >
                <div className="flex items-center gap-3 flex-1">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{attachment.file_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(attachment.file_size / 1024).toFixed(2)} KB • {format(new Date(attachment.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDownload(attachment.file_path, attachment.file_name)}
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  {user?.id === attachment.uploaded_by && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(attachment.id)}
                      disabled={deleteAttachment.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No attachments</p>
        )}
      </CardContent>
    </Card>
  );
}

