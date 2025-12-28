import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function Workflows() {
  return (
    <div className="w-full px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold">Workflow Management</h1>
        <p className="text-xs sm:text-sm text-muted-foreground">Configure workflow rules and automation</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workflow Rules</CardTitle>
          <CardDescription>Configure automatic assignment and escalation rules</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Workflow configuration coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
}
