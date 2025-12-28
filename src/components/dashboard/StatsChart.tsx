import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Grievance } from '@/types/database';

interface StatsChartProps {
    grievances: Grievance[];
}

export function StatsChart({ grievances }: StatsChartProps) {
    const data = useMemo(() => {
        if (!grievances) return [];

        const stats = grievances.reduce((acc, curr) => {
            acc[curr.status] = (acc[curr.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return Object.entries(stats).map(([name, value]) => ({
            name: name.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            value,
        }));
    }, [grievances]);

    const COLORS = {
        Submitted: '#94a3b8', // Slate 400
        Acknowledged: '#3b82f6', // Blue 500
        'In Progress': '#f59e0b', // Amber 500
        'Pending Information': '#ec4899', // Pink 500
        Resolved: '#10b981', // Emerald 500
        Closed: '#64748b', // Slate 500
    };

    const getColor = (status: string) => {
        return COLORS[status as keyof typeof COLORS] || '#cbd5e1';
    }

    if (data.length === 0) {
        return (
            <Card className="col-span-1 shadow-sm h-full flex flex-col">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base font-medium">Status Overview</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex items-center justify-center min-h-[300px] text-muted-foreground">
                    No data available
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="col-span-1 border-primary/10 shadow-sm transition-all hover:shadow-md h-full flex flex-col">
            <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">Status Overview</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={getColor(entry.name)} strokeWidth={0} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            itemStyle={{ color: '#1e293b', fontWeight: 500 }}
                        />
                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
