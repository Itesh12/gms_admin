import React from 'react';
import { Card } from '../ui/Card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    colorClass?: string;
    className?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, colorClass = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]", className }: StatsCardProps) {
    return (
        <Card className={cn("flex flex-col justify-between overflow-hidden group hover:border-white/10 transition-colors bg-gradient-to-br from-white/[0.03] to-transparent p-6 sm:p-8", className)}>
            <div className="flex justify-between items-start mb-8">
                <div className={cn("p-3.5 rounded-2xl border backdrop-blur-md", colorClass)}>
                    <Icon size={22} className="opacity-90 drop-shadow-md" />
                </div>

                {trend && (
                    <div className={cn(
                        "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                        trend.isPositive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    )}>
                        {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                    </div>
                )}
            </div>

            <div className="space-y-1.5 z-10">
                <p className="text-4xl sm:text-5xl font-black text-white tracking-tighter drop-shadow-sm">{value}</p>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">{title}</p>
            </div>

            {/* Ambient Background Glow matching the icon color */}
            <div className={cn(
                "absolute -right-20 -bottom-20 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none transition-opacity duration-500 group-hover:opacity-40",
                colorClass.split(' ')[0].replace('text-', 'bg-') // Extract color from text-emerald-400 to bg-emerald-400 
            )} />
        </Card>
    );
}
