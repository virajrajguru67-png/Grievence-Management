import { useAuth } from '@/contexts/AuthContext';
import { useNotifications, useMarkAllAsRead } from '@/hooks/useNotifications';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2, Bell, Check, Monitor, Moon, Sun, Smartphone, Mail, Globe, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { toast } from 'sonner';
import { usePreferences } from '@/hooks/usePreferences';

export default function Settings() {
  const { user, profile, role } = useAuth();
  const { data: notifications, isLoading } = useNotifications(user?.id || '', false);
  const markAllAsRead = useMarkAllAsRead();
  const { setTheme, theme } = useTheme();

  const { preferences, updatePreference } = usePreferences(user?.id);

  const handleMarkAllRead = () => {
    if (user) {
      markAllAsRead.mutate();
    }
  };

  const handlePreferenceChange = async (key: 'email' | 'browser' | 'marketing', value: boolean) => {
    // Special logic for Browser Notifications
    if (key === 'browser' && value === true) {
      if (!('Notification' in window)) {
        toast.error('This browser does not support desktop notifications');
        return;
      }

      if (Notification.permission === 'granted') {
        updatePreference('browserNotifications', true);
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        updatePreference('browserNotifications', true);
        new Notification('Notifications Enabled', { body: 'You will now receive desktop notifications.' });
      } else {
        toast.error('Notification permission denied');
        updatePreference('browserNotifications', false);
      }
      return;
    }

    // Default handling mapping
    const map: Record<string, keyof typeof preferences> = {
      'email': 'emailNotifications',
      'browser': 'browserNotifications',
      'marketing': 'marketingEmails'
    };

    updatePreference(map[key], value);
  };

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-muted-foreground text-lg">Manage your account and preferences</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="col-span-full lg:col-span-1 shadow-sm hover:shadow-md transition-all duration-300 h-fit">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your personal information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center text-center p-4">
              <Avatar className="h-24 w-24 mb-4 border-4 border-background shadow-lg">
                <AvatarImage src={profile?.avatar_url || ''} />
                <AvatarFallback className="text-2xl bg-primary/10 text-primary">{initials}</AvatarFallback>
              </Avatar>
              <h3 className="font-bold text-xl">{profile?.full_name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{profile?.email}</p>
              <Badge variant="secondary" className="px-3 py-1 text-xs uppercase tracking-wider font-semibold">
                {role?.replace('_', ' ')}
              </Badge>
            </div>
          </CardContent>
          <CardFooter className="flex justify-center pb-6">
            <Button variant="outline" size="sm" className="w-full">Edit Profile</Button>
          </CardFooter>
        </Card>

        {/* Appearance & Preferences Column */}
        <div className="col-span-full lg:col-span-2 space-y-6">

          {/* Appearance Card */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the application looks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div
                  className={cn(
                    "cursor-pointer rounded-lg border-2 p-1 hover:border-primary transition-all",
                    theme === 'light' ? "border-primary bg-primary/5" : "border-transparent bg-muted/50"
                  )}
                  onClick={() => setTheme('light')}
                >
                  <div className="space-y-2 text-center p-2">
                    <div className="mx-auto bg-white border border-slate-200 rounded-md h-20 w-full shadow-sm flex items-center justify-center">
                      <div className="h-4 w-4 rounded-full bg-slate-900/10"></div>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Sun className="h-4 w-4" />
                      <span className="text-sm font-medium">Light</span>
                    </div>
                  </div>
                </div>
                <div
                  className={cn(
                    "cursor-pointer rounded-lg border-2 p-1 hover:border-primary transition-all",
                    theme === 'dark' ? "border-primary bg-primary/5" : "border-transparent bg-muted/50"
                  )}
                  onClick={() => setTheme('dark')}
                >
                  <div className="space-y-2 text-center p-2">
                    <div className="mx-auto bg-slate-900 border border-slate-700 rounded-md h-20 w-full shadow-sm flex items-center justify-center">
                      <div className="h-4 w-4 rounded-full bg-slate-400/20"></div>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Moon className="h-4 w-4" />
                      <span className="text-sm font-medium">Dark</span>
                    </div>
                  </div>
                </div>
                <div
                  className={cn(
                    "cursor-pointer rounded-lg border-2 p-1 hover:border-primary transition-all",
                    theme === 'super-dark' ? "border-primary bg-primary/5" : "border-transparent bg-muted/50"
                  )}
                  onClick={() => setTheme('super-dark')}
                >
                  <div className="space-y-2 text-center p-2">
                    <div className="mx-auto bg-black border border-neutral-800 rounded-md h-20 w-full shadow-sm flex items-center justify-center">
                      <div className="h-4 w-4 rounded-full bg-white/20"></div>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 rounded-full bg-current border border-current" />
                      <span className="text-sm font-medium whitespace-nowrap">Super Dark</span>
                    </div>
                  </div>
                </div>
                <div
                  className={cn(
                    "cursor-pointer rounded-lg border-2 p-1 hover:border-primary transition-all",
                    theme === 'system' ? "border-primary bg-primary/5" : "border-transparent bg-muted/50"
                  )}
                  onClick={() => setTheme('system')}
                >
                  <div className="space-y-2 text-center p-2">
                    <div className="mx-auto bg-gradient-to-r from-white via-slate-400 to-slate-900 border border-slate-200 rounded-md h-20 w-full shadow-sm flex items-center justify-center opacity-80">
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Monitor className="h-4 w-4" />
                      <span className="text-sm font-medium">System</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* App Preferences */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader>
              <CardTitle>Application Preferences</CardTitle>
              <CardDescription>Manage notifications and other settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="email-notifs" className="flex flex-col space-y-1">
                  <span className="font-medium">Email Notifications</span>
                  <span className="font-normal text-xs text-muted-foreground">Receive emails about grievance updates</span>
                </Label>
                <Switch id="email-notifs" checked={preferences.emailNotifications} onCheckedChange={(c) => handlePreferenceChange('email', c)} />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="browser-notifs" className="flex flex-col space-y-1">
                  <span className="font-medium">Browser Notifications</span>
                  <span className="font-normal text-xs text-muted-foreground">Show popup notifications in browser</span>
                </Label>
                <Switch id="browser-notifs" checked={preferences.browserNotifications} onCheckedChange={(c) => handlePreferenceChange('browser', c)} />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="marketing-emails" className="flex flex-col space-y-1">
                  <span className="font-medium">Marketing Emails</span>
                  <span className="font-normal text-xs text-muted-foreground">Receive news and product updates (optional)</span>
                </Label>
                <Switch id="marketing-emails" checked={preferences.marketingEmails} onCheckedChange={(c) => handlePreferenceChange('marketing', c)} />
              </div>
            </CardContent>
          </Card>

          {/* Notifications Card - Moved down */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <div className="space-y-1">
                <CardTitle>Recent Notifications</CardTitle>
                <CardDescription>Your latest system alerts</CardDescription>
              </div>
              {notifications && notifications.length > 0 && (
                <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="h-8">
                  <Check className="mr-2 h-3.5 w-3.5" />
                  Mark all read
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
                </div>
              ) : notifications && notifications.length > 0 ? (
                <div className="space-y-1">
                  {notifications.map((notification: any) => (
                    <div
                      key={notification.id}
                      className={`flex items-start gap-4 p-4 rounded-lg transition-colors ${!notification.is_read
                        ? 'bg-primary/5 border border-primary/10'
                        : 'hover:bg-muted/50 border border-transparent'
                        }`}
                    >
                      <div className={`mt-1 p-2 rounded-full flex-shrink-0 ${!notification.is_read ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-medium ${!notification.is_read ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {notification.title}
                          </p>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap bg-muted px-1.5 py-0.5 rounded-full">
                            {format(new Date(notification.created_at), 'MMM d, h:mm a')}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                  <div className="p-3 bg-muted rounded-full mb-3">
                    <Bell className="h-6 w-6 opacity-50" />
                  </div>
                  <p className="font-medium">No system notifications</p>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
