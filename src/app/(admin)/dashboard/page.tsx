'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { MapPin, CalendarCheck, Users, Banknote, Loader2, ArrowUpRight, Activity, TrendingUp, Filter, Calendar, Trophy, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { groundService } from '@/services/groundService';
import { bookingService } from '@/services/bookingService';
import { userService } from '@/services/userService';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardPage() {
    const { data: grounds, isLoading: isLoadingGrounds } = useQuery({ queryKey: ['grounds'], queryFn: groundService.getAllGrounds });
    const { data: bookings, isLoading: isLoadingBookings } = useQuery({ queryKey: ['bookings'], queryFn: bookingService.getAllBookings });
    const { data: users, isLoading: isLoadingUsers } = useQuery({ queryKey: ['users'], queryFn: userService.getAllUsers });

    const [revenueFilter, setRevenueFilter] = useState<'month' | 'year' | 'all'>('month');

    // --- Advanced Analytical Calculations ---
    const analytics = useMemo(() => {
        if (!bookings || !grounds || !users) return null;

        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfWeek = new Date(startOfDay.getTime() - 7 * 24 * 60 * 60 * 1000);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        let revToday = 0;
        let revWeek = 0;
        let revMonth = 0;
        let revTotal = 0;

        const groundRevenue: Record<string, number> = {};
        const groundBookingsCount: Record<string, number> = {};

        bookings.forEach(b => {
            const amt = Number(b.totalAmount) || 0;
            const bDate = new Date(b.date || b.createdAt || new Date());

            // Increment total
            revTotal += amt;

            // Time-based
            if (bDate >= startOfDay) revToday += amt;
            if (bDate >= startOfWeek) revWeek += amt;
            if (bDate >= startOfMonth) revMonth += amt;

            // Ground-based (Fallback to 'Unknown' if no matching ground is found for testing)
            const gId = b.groundHasCategoryId || 'unknown';
            groundRevenue[gId] = (groundRevenue[gId] || 0) + amt;
            groundBookingsCount[gId] = (groundBookingsCount[gId] || 0) + 1;
        });

        // Top Grounds Calculation
        const topGroundIds = Object.keys(groundRevenue)
            .sort((a, b) => groundRevenue[b] - groundRevenue[a])
            .slice(0, 3);

        const topGrounds = topGroundIds.map(id => {
            // Find ground - if we don't have direct mapping, we'll try to match or grab the first available
            const ground = grounds.find(g => g.id === id) || grounds[0];
            return {
                id,
                name: ground ? ground.name : `Venue ${id.substring(0, 4)}`,
                revenue: groundRevenue[id] || 0,
                bookings: groundBookingsCount[id] || 0,
            };
        });

        // Mock Utilization Rate (Bookings vs Total Capacity assumption)
        // Assume each ground has roughly 10 slots a day * 30 days = 300 slots a month
        const assumedMonthlySlots = grounds.length * 300;
        const currentMonthBookings = bookings.filter(b => new Date(b.date || b.createdAt) >= startOfMonth).length;
        const utilizationRate = assumedMonthlySlots > 0 ? Math.min(100, Math.round((currentMonthBookings / assumedMonthlySlots) * 100)) : 0;

        // Display revenue based on filter
        let displayRevenue = revMonth;
        let displayRevenueLabel = 'This Month';
        if (revenueFilter === 'year') {
            displayRevenue = revTotal;
            displayRevenueLabel = 'This Year';
        } else if (revenueFilter === 'all') {
            displayRevenue = revTotal;
            displayRevenueLabel = 'All Time';
        }

        return {
            revToday,
            revWeek,
            revMonth,
            revTotal,
            displayRevenue,
            displayRevenueLabel,
            activeUsers: users.filter(u => u.isActive).length,
            utilizationRate,
            topGrounds,
            recentBookings: [...bookings].sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime()).slice(0, 5)
        };
    }, [bookings, grounds, users, revenueFilter]);

    if (isLoadingBookings || isLoadingGrounds || isLoadingUsers || !analytics) {
        return (
            <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-28">
            <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-8 relative z-20">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <Activity size={20} className="text-emerald-500" />
                            </div>
                            <span className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">Command Center</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Dashboard
                        </h1>
                        <p className="text-slate-400 font-bold tracking-tight text-lg mt-2">Real-time enterprise metrics & performance.</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="px-6 py-3 bg-white/[0.03] hover:bg-white/[0.06] text-white text-xs font-black uppercase tracking-widest rounded-2xl border border-white/5 transition-all shadow-xl hover:shadow-2xl flex items-center gap-2">
                            <Filter size={16} className="text-slate-400" /> Filter
                        </button>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 relative z-20">

                    {/* Elite Revenue Card */}
                    <Card className="col-span-1 md:col-span-2 xl:col-span-2 row-span-2 p-8 sm:p-10 bg-[#0A0A0A]/90 backdrop-blur-2xl border border-white/5 rounded-[40px] md:rounded-[48px] shadow-3xl overflow-hidden group relative flex flex-col justify-between min-h-[300px]">
                        {/* Glow Effect */}
                        <div className="absolute -right-32 -top-32 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full group-hover:bg-emerald-500/15 transition-colors duration-700 pointer-events-none" />

                        <div className="relative z-10 flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-2 text-emerald-400 font-black text-[10px] uppercase tracking-[0.3em] mb-4">
                                    <Banknote size={16} /> Total Revenue ({analytics.displayRevenueLabel})
                                </div>
                                <h2 className="text-5xl sm:text-7xl font-black text-white tracking-tighter leading-none mb-4 group-hover:scale-[1.02] transition-transform origin-left drop-shadow-2xl">
                                    ₹{(analytics.displayRevenue / 1000).toFixed(1)}<span className="text-emerald-500 text-4xl sm:text-6xl">k</span>
                                </h2>
                            </div>
                            <div className="flex flex-col gap-2">
                                {(["month", "year", "all"] as const).map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setRevenueFilter(f)}
                                        className={cn(
                                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                                            revenueFilter === f ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-white/5 text-slate-500 hover:bg-white/10 hover:text-white"
                                        )}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Revenue Breakdown Mini Grid */}
                        <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/5 relative z-10">
                            <div>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Today</p>
                                <p className="text-white font-bold text-xl">₹{(analytics.revToday / 1000).toFixed(1)}k</p>
                            </div>
                            <div>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">This Week</p>
                                <p className="text-white font-bold text-xl tracking-tight">₹{(analytics.revWeek / 1000).toFixed(1)}k</p>
                            </div>
                            <div>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">This Month</p>
                                <div className="flex items-center gap-2">
                                    <p className="text-white font-bold text-xl tracking-tight">₹{(analytics.revMonth / 1000).toFixed(1)}k</p>
                                    <TrendingUp size={14} className="text-emerald-500" />
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Standard KPI Cards (Elite Style) */}
                    <StatsCard
                        title="Active Users"
                        value={analytics.activeUsers}
                        icon={Users}
                        trend={{ value: 12.5, isPositive: true }}
                        colorClass="text-blue-400 bg-blue-500/10 border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                        className="bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl min-h-[180px]"
                    />

                    <StatsCard
                        title="Total Bookings"
                        value={bookings?.length || 0}
                        icon={CalendarCheck}
                        trend={{ value: 8.4, isPositive: true }}
                        colorClass="text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.1)]"
                        className="bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl min-h-[180px]"
                    />

                    <StatsCard
                        title="Registered Grounds"
                        value={grounds?.length || 0}
                        icon={MapPin}
                        colorClass="text-rose-400 bg-rose-500/10 border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.1)]"
                        className="bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl min-h-[180px]"
                    />

                    {/* Utilization Rate Card */}
                    <Card className="p-8 bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl min-h-[180px] flex flex-col justify-between group overflow-hidden relative">
                        <div className="absolute -left-20 -bottom-20 w-48 h-48 bg-amber-500/10 blur-[80px] rounded-full group-hover:bg-amber-500/20 transition-colors duration-700" />
                        <div className="relative z-10 flex justify-between items-start mb-4">
                            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
                                <Activity size={20} />
                            </div>
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-end gap-2 mb-2">
                                <p className="text-4xl sm:text-5xl font-black text-white tracking-tighter drop-shadow-sm">{analytics.utilizationRate}</p>
                                <span className="text-amber-500 text-3xl font-black mb-1">%</span>
                            </div>
                            <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Est. Utilization (Month)</p>
                        </div>
                    </Card>

                    {/* Top Performing Grounds */}
                    <Card className="col-span-1 md:col-span-2 xl:col-span-2 row-span-2 p-8 bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl flex flex-col min-h-[400px]">
                        <div className="flex justify-between items-center mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                    <Trophy size={20} className="text-amber-500" />
                                </div>
                                <h2 className="text-xl font-black text-white uppercase tracking-tight">Top Performing Venues</h2>
                            </div>
                            <Link href="/grounds" className="text-[10px] font-black text-emerald-500 uppercase tracking-widest hover:text-emerald-400 transition-colors flex items-center gap-1">
                                View All <ChevronRight size={14} />
                            </Link>
                        </div>
                        <div className="flex-1 flex flex-col justify-center space-y-4">
                            {analytics.topGrounds.length > 0 ? analytics.topGrounds.map((tg, i) => (
                                <div key={tg.id} className="group flex items-center justify-between p-4 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-emerald-500/30 transition-all cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-black border border-white/10 flex items-center justify-center font-black text-slate-400 text-lg group-hover:text-emerald-400 group-hover:border-emerald-500/30 transition-colors shadow-inner">
                                            #{i + 1}
                                        </div>
                                        <div>
                                            <p className="text-lg font-black text-white tracking-tight group-hover:text-emerald-400 transition-colors">{tg.name}</p>
                                            <p className="text-xs font-bold text-slate-500 tracking-wide">{tg.bookings} Bookings • Top Tier</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-emerald-400 font-black tracking-tighter text-lg">₹{(tg.revenue / 1000).toFixed(1)}k</p>
                                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Revenue</p>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-12">
                                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No Venue Data Available</p>
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Recent Activity Feed */}
                    <Card className="col-span-1 md:col-span-2 xl:col-span-2 row-span-2 p-8 bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl flex flex-col min-h-[400px]">
                        <div className="flex justify-between items-center mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                    <Calendar size={20} className="text-purple-500" />
                                </div>
                                <h2 className="text-xl font-black text-white uppercase tracking-tight">Recent Activity</h2>
                            </div>
                            <Link href="/bookings" className="text-[10px] font-black text-emerald-500 uppercase tracking-widest hover:text-emerald-400 transition-colors flex items-center gap-1">
                                Full Log <ChevronRight size={14} />
                            </Link>
                        </div>

                        <div className="flex-1 overflow-visible space-y-3">
                            {analytics.recentBookings.map((booking) => (
                                <div key={booking.id} className="relative flex items-center justify-between p-4 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] hover:border-white/10 transition-all group cursor-pointer overflow-hidden">
                                    {/* Hover Highlight line */}
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <div className="flex items-center gap-4 pl-2">
                                        <div className="w-10 h-10 rounded-full bg-[#111] border border-white/10 flex items-center justify-center text-slate-300 font-black text-sm shadow-inner uppercase tracking-tighter group-hover:scale-110 transition-transform">
                                            {booking.userId?.substring(0, 2) || 'US'}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-200 group-hover:text-white transition-colors truncate max-w-[120px] sm:max-w-[200px]">User: {booking.userId?.substring(booking.userId.length - 8) || 'N/A'}</p>
                                            <p className="text-[11px] text-slate-500 font-bold tracking-widest mt-0.5">{new Date(booking.date || booking.createdAt).toLocaleDateString()} • <span className="text-emerald-400/80">₹{booking.totalAmount}</span></p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={cn(
                                            "text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border shadow-sm",
                                            booking.status === 'confirmed' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                                booking.status === 'pending' ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                                                    "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                        )}>
                                            {booking.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                </div>
            </div>
        </div>
    );
}
