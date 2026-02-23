'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingService } from '@/services/bookingService';
import { groundService } from '@/services/groundService';
import { userService } from '@/services/userService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Search, Loader2, Calendar, Hash, CheckCircle, XCircle, MapPin, User, Banknote, CalendarCheck, Clock, Download } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function BookingsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const queryClient = useQueryClient();

    // Fetch all related entities for data hydration
    const { data: bookings = [], isLoading: isLoadingBookings } = useQuery({
        queryKey: ['bookings'],
        queryFn: bookingService.getAllBookings,
    });
    const { data: grounds = [], isLoading: isLoadingGrounds } = useQuery({
        queryKey: ['grounds'],
        queryFn: groundService.getAllGrounds,
    });
    const { data: users = [], isLoading: isLoadingUsers } = useQuery({
        queryKey: ['users'],
        queryFn: userService.getAllUsers,
    });

    const isLoading = isLoadingBookings || isLoadingGrounds || isLoadingUsers;

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string, status: string }) =>
            bookingService.updateBookingStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bookings'] });
        },
    });

    // Hydrate data and memoize for performance
    const hydratedBookings = useMemo(() => {
        return bookings.map(booking => {
            const resolvedUser = users.find(u => u.id === booking.userId);
            const resolvedGround = grounds.find(g => g.id === booking.groundHasCategoryId);

            const userName = resolvedUser ? resolvedUser.name || 'Unknown User' : 'Unknown User';
            const groundName = resolvedGround ? resolvedGround.name : 'Unknown Ground';
            const groundLocation = resolvedGround ? `${resolvedGround.city}, ${resolvedGround.state}` : 'Unknown Location';

            return {
                ...booking,
                userName,
                groundName,
                groundLocation
            };
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [bookings, grounds, users]);

    const filteredBookings = hydratedBookings.filter((booking) => {
        const term = searchTerm.toLowerCase();
        const matchesSearch =
            booking.id.toLowerCase().includes(term) ||
            booking.userName.toLowerCase().includes(term) ||
            booking.groundName.toLowerCase().includes(term) ||
            booking.groundLocation.toLowerCase().includes(term);

        const matchesStatus = statusFilter === 'all' || booking.status?.toLowerCase() === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusStyles = (status: string) => {
        const s = status?.trim().toLowerCase();
        if (s === 'confirmed' || s === 'approved') return {
            badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]',
            cardBorder: 'border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.05)]',
            gradient: 'from-emerald-500/0 via-emerald-500/20 to-emerald-500/0'
        };
        if (s === 'pending') return {
            badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]',
            cardBorder: 'border-amber-500/30 shadow-[0_0_30px_rgba(245,158,11,0.05)]',
            gradient: 'from-amber-500/0 via-amber-500/20 to-amber-500/0'
        };
        if (s === 'cancelled' || s === 'rejected' || s === 'declined') return {
            badge: 'bg-rose-500/10 text-rose-500 border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.1)]',
            cardBorder: 'border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.05)]',
            gradient: 'from-rose-500/0 via-rose-500/20 to-rose-500/0'
        };
        if (s === 'completed') return {
            badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]',
            cardBorder: 'border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.05)]',
            gradient: 'from-blue-500/0 via-blue-500/20 to-blue-500/0'
        };
        return {
            badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
            cardBorder: 'border-white/5 shadow-3xl',
            gradient: 'from-white/0 via-white/5 to-white/0'
        };
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <CalendarCheck size={20} className="text-purple-500" />
                            </div>
                            <span className="text-purple-400 font-black text-xs uppercase tracking-[0.3em]">Reservations</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Bookings
                        </h1>
                        <p className="text-slate-400 font-bold tracking-tight text-lg mt-2">Manage all turf reservations and scheduling.</p>
                    </div>

                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4 items-center">
                        <div className="w-full sm:w-[350px] relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search by ID, User, or Ground..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full h-14 pl-12 pr-4 bg-[#0A0A0A] border border-white/10 focus:border-purple-500/50 focus:bg-white/[0.02] rounded-2xl text-white placeholder:text-slate-600 font-bold tracking-wide outline-none transition-all shadow-inner"
                            />
                        </div>
                        <Button className="w-full sm:w-auto shrink-0 h-14 px-8 rounded-2xl bg-white/[0.03] border border-white/10 text-white hover:bg-white/10 hover:border-white/20 font-black uppercase tracking-widest text-xs transition-all shadow-lg hover:shadow-2xl">
                            <Download size={18} className="mr-3 text-slate-400" />
                            Export Data
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                    {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={cn(
                                "px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all border outline-none",
                                statusFilter === status
                                    ? "bg-purple-500/20 text-purple-400 border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                                    : "bg-[#0A0A0A] text-slate-500 border-white/10 hover:bg-white/5 hover:text-white"
                            )}
                        >
                            {status}
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center py-40">
                        <Loader2 className="animate-spin text-purple-500 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" size={40} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                        {filteredBookings.map((booking, idx) => {
                            const styles = getStatusStyles(booking.status);

                            return (
                                <motion.div
                                    key={booking.id || idx}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: Math.min(idx * 0.05, 0.5) }}
                                    className="group"
                                >
                                    <div className={cn(
                                        "flex flex-col h-full relative overflow-hidden transition-all duration-300 bg-[#0A0A0A] rounded-[40px] border backdrop-blur-3xl",
                                        styles.cardBorder,
                                        booking.status?.toLowerCase() === 'pending' ? "hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(245,158,11,0.15)]" : "hover:-translate-y-1 hover:shadow-2xl"
                                    )}>
                                        {/* Glowing line top */}
                                        <div className={cn("absolute top-0 left-0 right-0 h-1.5 opacity-70 group-hover:opacity-100 transition-opacity bg-gradient-to-r", styles.gradient)} />

                                        <div className="p-8 flex-1 relative z-10 flex flex-col">
                                            {/* Top Row: Date & Status */}
                                            <div className="flex justify-between items-start mb-8 gap-4">
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1">Reservation Date</span>
                                                    <div className="text-xl font-black text-white tracking-tighter">
                                                        {booking.date ? new Date(booking.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : 'N/A'}
                                                    </div>
                                                </div>
                                                <div className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border backdrop-blur-md", styles.badge)}>
                                                    {booking.status || 'Unknown'}
                                                </div>
                                            </div>

                                            {/* Ground Info */}
                                            <div className="mb-8">
                                                <h3 className="text-2xl font-black text-white tracking-tighter flex items-center gap-4 mb-2">
                                                    <div className="w-12 h-12 rounded-[16px] bg-[#111] border border-white/10 flex items-center justify-center shrink-0 shadow-inner group-hover:border-purple-500/30 transition-colors">
                                                        <MapPin size={20} className="text-purple-400 group-hover:scale-110 transition-transform" />
                                                    </div>
                                                    <span className="truncate leading-none" title={booking.groundName}>{booking.groundName}</span>
                                                </h3>
                                                <p className="text-sm font-bold tracking-wide text-slate-500 ml-16 truncate">{booking.groundLocation}</p>
                                            </div>

                                            {/* User & Financial Details Grid */}
                                            <div className="bg-[#111] border border-white/5 rounded-[24px] p-1 flex-1 mb-8">
                                                {/* User Row */}
                                                <div className="flex items-center gap-4 p-4 mb-1">
                                                    <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-300 font-black shrink-0 shadow-inner text-lg">
                                                        {booking.userName.split(' ').map(n => n[0]).join('').substring(0, 2) || 'U'}
                                                    </div>
                                                    <div className="min-w-0 pr-4">
                                                        <p className="font-black text-white tracking-tight text-lg truncate">{booking.userName}</p>
                                                        <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mt-0.5 truncate flex items-center gap-1">
                                                            <Hash size={10} /> {booking.id?.substring(booking.id.length - 8) || 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="h-px bg-white/5 mx-4" />

                                                {/* Stats Row */}
                                                <div className="grid grid-cols-2 p-4 gap-4">
                                                    <div>
                                                        <span className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500 block mb-1">Time</span>
                                                        <div className="flex items-center gap-2 text-slate-300 font-bold">
                                                            <Clock size={14} className="text-purple-500" />
                                                            {/* @ts-ignore */}
                                                            {booking.startTime || '12:00 PM'} {/* Fallback if no start time */}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-[10px] uppercase font-black tracking-[0.2em] text-emerald-500/70 block mb-1">Amount Paid</span>
                                                        <div className="flex items-center justify-end gap-1 text-emerald-400 font-black text-xl tracking-tighter">
                                                            ₹{booking.totalAmount?.toLocaleString() || '0'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>

                                        {booking.status?.toLowerCase() === 'pending' && (
                                            <div className="px-8 py-6 bg-[#111] border-t border-white/5 flex gap-4 relative z-10 backdrop-blur-md">
                                                <Button
                                                    className="flex-1 h-12 bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-all font-black uppercase tracking-widest text-[10px] rounded-xl"
                                                    onClick={() => updateStatusMutation.mutate({ id: booking.id, status: 'Declined' })}
                                                >
                                                    <XCircle size={16} className="mr-2" /> Decline
                                                </Button>
                                                <Button
                                                    className="flex-1 h-12 bg-amber-500 border border-amber-500 text-black hover:bg-amber-400 hover:border-amber-400 transition-all font-black uppercase tracking-widest text-[10px] rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)]"
                                                    onClick={() => updateStatusMutation.mutate({ id: booking.id, status: 'Approved' })}
                                                >
                                                    <CheckCircle size={16} className="mr-2" /> Approve
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}

                        {filteredBookings.length === 0 && (
                            <div className="col-span-full py-32 text-center border border-dashed border-white/10 rounded-[40px] bg-[#0A0A0A] backdrop-blur-sm relative overflow-hidden">
                                <div className="absolute inset-0 bg-[#0A0A0A] pointer-events-none" />
                                <div className="relative z-10">
                                    <div className="w-20 h-20 mx-auto rounded-3xl bg-[#111] border border-white/5 flex items-center justify-center mb-6 shadow-inner">
                                        <Calendar size={32} className="text-slate-700" />
                                    </div>
                                    <h3 className="text-2xl font-black text-white tracking-tighter mb-2">No Bookings Found</h3>
                                    <p className="text-sm font-bold tracking-wide text-slate-500">We couldn't find any reservations matching your criteria.</p>
                                    <Button className="mt-8 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-black uppercase tracking-widest text-xs h-12 px-8 rounded-2xl" onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}>
                                        Clear All Filters
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
