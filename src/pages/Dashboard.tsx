import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGrievances } from '@/hooks/useGrievances';
import { useUnreadCount } from '@/hooks/useNotifications';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { FileText, Plus, List, User, Settings, Bell, AlertCircle, ArrowRight } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { CreateGrievanceModal } from '@/components/grievance/CreateGrievanceModal';
import { StatsChart } from '@/components/dashboard/StatsChart';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { profile, role, user } = useAuth();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { data: myGrievances } = useGrievances({
    complainant_id: user?.id,
  });
  const { data: assignedGrievances } = useGrievances({
    assigned_to: user?.id,
  });
  const { data: unreadCount = 0 } = useUnreadCount(user?.id || '');

  const isHandler = ['handler', 'department_head', 'admin', 'super_admin'].includes(role || '');
  const isAdmin = ['admin', 'super_admin'].includes(role || '');

  // Fetch appropriate grievances for stats based on role
  // If admin/department_head, they might want to see ALL grievances for stats, 
  // currently useGrievances with no args fetches all if allowed by RLS policy (which usually restricts to assigned/created).
  // For proper admin dash, we ideally need a "getAll" specifically for stats, but let's reuse useGrievances contextually.

  // For simplicity:
  // - Regular users: see stats of THEIR grievances
  // - Handlers/Admins: see stats of grievances ASSIGNED to them (or all if we had an "all" endpoint accessible here without heavy refactor)
  // Let's stick to showing stats for 'myGrievances' for users, and 'assignedGrievances' for handlers, 
  // BUT for Admins we arguably want Global stats.

  // Let's assume an admin wants to see EVERYTHING.
  // We'll add a separate query for "allGrievances" if role is admin.

  const { data: allGrievances } = useGrievances({}, { enabled: isAdmin });

  const statsGrievances = isAdmin ? allGrievances : (isHandler ? assignedGrievances : myGrievances);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-muted-foreground text-lg">
          Welcome back, <span className="font-medium text-foreground">{profile?.full_name || 'User'}</span>
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Quick Actions Card - Prominent */}
        <Card className="col-span-full sm:col-span-2 lg:col-span-1 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-lg relative overflow-hidden group">
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="relative">
            <CardTitle className="flex items-center gap-2 text-primary">
              <Plus className="h-5 w-5" />
              Quick Action
            </CardTitle>
            <CardDescription className="text-primary/70">Need to file a new grievance?</CardDescription>
          </CardHeader>
          <CardContent className="relative">
            <Button size="lg" className="w-full shadow-md text-base font-medium transition-transform active:scale-95" onClick={() => setCreateModalOpen(true)}>
              <Plus className="mr-2 h-5 w-5" />
              New Grievance
            </Button>
          </CardContent>
        </Card>

        {/* My Grievances Stats */}
        <Card className="hover:shadow-md transition-all duration-300 hover:border-primary/50 relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">My Grievances</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div className="text-4xl font-bold tracking-tighter tabular-nums">
                {myGrievances?.length || 0}
              </div>
              <div className="bg-primary/10 p-2 rounded-full mb-1">
                <List className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <Link to="/my-grievances">
                <Button variant="ghost" size="sm" className="w-full text-xs group justify-between hover:bg-muted text-muted-foreground">
                  View Details
                  <ArrowRight className="h-3 w-3 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Assigned Stats (Handler only) */}
        {isHandler && (
          <Card className="hover:shadow-md transition-all duration-300 hover:border-primary/50 relative overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Assigned to Me</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div className="text-4xl font-bold tracking-tighter tabular-nums">
                  {assignedGrievances?.length || 0}
                </div>
                <div className="bg-orange-500/10 p-2 rounded-full mb-1">
                  <FileText className="h-5 w-5 text-orange-500" />
                </div>
              </div>
              <div className="mt-4">
                <Link to="/assigned-to-me">
                  <Button variant="ghost" size="sm" className="w-full text-xs group justify-between hover:bg-muted text-muted-foreground">
                    View Work
                    <ArrowRight className="h-3 w-3 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notifications Stats */}
        <Card className="hover:shadow-md transition-all duration-300 hover:border-primary/50 relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div className={cn("text-4xl font-bold tracking-tighter tabular-nums", unreadCount > 0 ? "text-destructive" : "")}>
                {unreadCount}
              </div>
              <div className={cn("p-2 rounded-full mb-1", unreadCount > 0 ? "bg-destructive/10" : "bg-muted")}>
                <Bell className={cn("h-5 w-5", unreadCount > 0 ? "text-destructive" : "text-muted-foreground")} />
              </div>
            </div>
            <div className="mt-4">
              <Link to="/settings">
                <Button variant="ghost" size="sm" className="w-full text-xs group justify-between hover:bg-muted text-muted-foreground">
                  View All
                  <ArrowRight className="h-3 w-3 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Admin Quick Links */}
        {isAdmin && (
          <Card className="col-span-full lg:col-span-2 hover:shadow-md transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-lg">Administration</CardTitle>
              <CardDescription>System management and configuration</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <Link to="/admin/users">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors">
                  <User className="h-6 w-6 text-primary mb-1" />
                  <span className="font-semibold">Users</span>
                  <span className="text-xs text-muted-foreground font-normal">Manage access</span>
                </Button>
              </Link>
              <Link to="/settings">
                <Button variant="outline" className="w-full h-auto py-4 flex flex-col items-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors">
                  <Settings className="h-6 w-6 text-primary mb-1" />
                  <span className="font-semibold">Settings</span>
                  <span className="text-xs text-muted-foreground font-normal">System config</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Analytics & Activity Section - NEW */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 h-[400px]">
        <StatsChart grievances={statsGrievances || []} />
        <RecentActivity grievances={statsGrievances || []} />
      </div>

      <CreateGrievanceModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

