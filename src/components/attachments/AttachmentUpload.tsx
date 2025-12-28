import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUploadAttachment } from '@/hooks/useAttachments';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Loader2 } from 'lucide-react';

interface AttachmentUploadProps {
  grievanceId: string;
}

export function AttachmentUpload({ grievanceId }: AttachmentUploadProps) {
  const { user } = useAuth();
  const uploadAttachment = useUploadAttachment();
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = () => {
    if (!file || !user) return;

    uploadAttachment.mutate(
      {
        grievanceId,
        file,
        userId: user.id,
      },
      {
        onSuccess: () => {
          setFile(null);
          // Reset file input
          const input = document.getElementById('file-upload') as HTMLInputElement;
          if (input) input.value = '';
        },
      }
    );
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor="file-upload" className="text-sm">Upload Attachment</Label>
      <div className="flex gap-2 items-center">
        <Input
          id="file-upload"
          type="file"
          onChange={handleFileChange}
          disabled={uploadAttachment.isPending}
          className="flex-1 h-9 text-sm"
        />
        <Button
          onClick={handleUpload}
          disabled={!file || uploadAttachment.isPending}
          size="sm"
          className="h-9"
        >
          {uploadAttachment.isPending ? (
            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
          ) : (
            <Upload className="mr-2 h-3 w-3" />
          )}
          Upload
        </Button>
      </div>
      {file && (
        <p className="text-xs text-muted-foreground truncate">
          Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
        </p>
      )}
    </div>
  );
}

