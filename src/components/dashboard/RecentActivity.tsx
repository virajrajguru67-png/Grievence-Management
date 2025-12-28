import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/grievance/StatusBadge';
import type { Grievance } from '@/types/database';
import { format } from 'date-fns';
import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface RecentActivityProps {
    grievances: Grievance[];
    isLoading?: boolean;
}

export function RecentActivity({ grievances, isLoading }: RecentActivityProps) {
    const recentGrievances = grievances?.slice(0, 5) || [];

    return (
        <Card className="col-span-1 lg:col-span-2 border-primary/10 shadow-sm transition-all hover:shadow-md h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="space-y-1">
                    <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
                    <CardDescription>Latest updates from your grievances</CardDescription>
                </div>
                <Link to="/grievances">
                    <Button variant="ghost" size="sm" className="text-xs h-8">
                        View All <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                </Link>
            </CardHeader>
            <CardContent className="flex-1">
                <div className="space-y-4">
                    {recentGrievances.length > 0 ? (
                        recentGrievances.map((grievance) => (
                            <div
                                key={grievance.id}
                                className="flex items-start justify-between gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50"
                            >
                                <div className="space-y-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                            {grievance.ticket_number}
                                        </span>
                                        <h4 className="font-medium text-sm truncate text-foreground">{grievance.subject}</h4>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <Clock className="h-3 w-3" />
                                        <span>{format(new Date(grievance.updated_at), 'MMM d, h:mm a')}</span>
                                        <span>•</span>
                                        <span>{grievance.category?.name}</span>
                                    </div>
                                </div>
                                <StatusBadge status={grievance.status} />
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12 text-muted-foreground text-sm">
                            No recent activity found.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
