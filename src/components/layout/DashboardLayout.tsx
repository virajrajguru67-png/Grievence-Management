import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useNotificationContext } from '@/contexts/NotificationContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  LayoutDashboard,
  FileText,
  Plus,
  Users,
  Settings,
  LogOut,
  Bell,
  BarChart3,
  Building2,
  Tag,
  Shield,
  Workflow,
  FileCheck,
  User,
  Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/ThemeToggle';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { profile, role, signOut } = useAuth();
  const { unreadCount } = useNotificationContext();
  const location = useLocation();
  const navigate = useNavigate();

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const isHandler = ['handler', 'department_head', 'admin', 'super_admin'].includes(role || '');
  const isAdmin = ['admin', 'super_admin'].includes(role || '');

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/grievances', label: 'All Grievances', icon: FileText },
    { path: '/my-grievances', label: 'My Grievances', icon: FileCheck },
    ...(isHandler
      ? [
        { path: '/assigned-to-me', label: 'Assigned to Me', icon: FileText },
        { path: '/reports', label: 'Reports', icon: BarChart3 },
      ]
      : []),
    ...(isAdmin
      ? [
        { path: '/admin/users', label: 'Users', icon: Users },
        { path: '/admin/departments', label: 'Departments', icon: Building2 },
        { path: '/admin/categories', label: 'Categories', icon: Tag },
        { path: '/admin/sla', label: 'SLA Settings', icon: Shield },
        { path: '/admin/workflows', label: 'Workflows', icon: Workflow },
        { path: '/admin/audit-logs', label: 'Audit Logs', icon: FileCheck },
      ]
      : []),
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col h-screen flex-shrink-0 transition-all duration-300 ease-in-out">
        <div className="h-16 border-b border-sidebar-border flex items-center px-6 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-sidebar-primary/10 rounded-md">
              <Scale className="h-5 w-5 text-sidebar-primary" />
            </div>
            <h1 className="text-base font-bold tracking-tight text-sidebar-foreground whitespace-nowrap">Grievance System</h1>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'w-full justify-start h-10 px-3 mb-1 font-medium transition-colors duration-200',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
                      : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  )}
                >
                  <Icon className={cn("mr-3 h-4 w-4", isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground")} />
                  <span className="text-sm">{item.label}</span>
                  {item.path === '/settings' && unreadCount > 0 && (
                    <Badge variant="destructive" className="ml-auto h-5 min-w-5 flex items-center justify-center p-0 text-[10px] rounded-full">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                  )}
                </Button>
              </Link>
            );
          })}
        </div>

        {/* Sidebar Footer (User Profile Summary could go here) */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/50 transition-colors cursor-pointer group" onClick={() => navigate('/settings')}>
            <Avatar className="h-8 w-8 border border-sidebar-border">
              <AvatarImage src={profile?.avatar_url || ''} />
              <AvatarFallback className="text-xs bg-sidebar-accent text-sidebar-foreground">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <p className="text-sm font-medium text-sidebar-foreground truncate group-hover:text-sidebar-accent-foreground transition-colors">{profile?.full_name || 'User'}</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">{profile?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-background/50 relative">
        {/* Top Header */}
        <header className="h-16 border-b border-border/40 bg-background/80 backdrop-blur-md flex items-center justify-between px-6 flex-shrink-0 z-10 sticky top-0">
          <div className="flex-1 min-w-0">
            {/* Dynamic Breadcrumbs could be here */}
            <h2 className="text-lg font-medium text-foreground/80 tracking-tight">
              {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>
          <div className="flex items-center gap-4 flex-shrink-0">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            <Link to="/settings">
              <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-full hover:bg-muted text-muted-foreground">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-destructive ring-2 ring-background"></span>
                )}
              </Button>
            </Link>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 ring-offset-background hover:ring-2 hover:ring-ring hover:ring-offset-2 transition-all">
                  <Avatar className="h-9 w-9 border border-border">
                    <AvatarImage src={profile?.avatar_url || ''} />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">{initials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{profile?.full_name || 'User'}</p>
                    <p className="text-xs leading-none text-muted-foreground">{profile?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/settings')} className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile Information</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
          <div className="mx-auto max-w-7xl animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

