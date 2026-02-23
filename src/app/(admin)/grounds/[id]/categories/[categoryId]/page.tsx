'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { groundService } from '@/services/groundService';
import { slotService } from '@/services/slotService';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Loader2, Info, Edit, Play, Calendar, Activity, X, Check, Clock, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { toast } from 'sonner';

const formatTime = (time: string | Date) => {
    if (!time) return '';
    try {
        const date = typeof time === 'string' ? new Date(time) : time;
        if (isNaN(date.getTime())) {
            // Check if it's already HH:mm format
            if (typeof time === 'string' && /^\d{2}:\d{2}$/.test(time)) return time;
            return time.toString();
        }
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    } catch (e) {
        return time.toString();
    }
};

export default function CategoryDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const queryClient = useQueryClient();
    const groundId = params?.id as string;
    const categoryId = params?.categoryId as string;

    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

    // Edit Pitch State
    const [isEditPitchModalOpen, setIsEditPitchModalOpen] = useState(false);
    const [isAddSlotModalOpen, setIsAddSlotModalOpen] = useState(false);
    const [newSlotStartTime, setNewSlotStartTime] = useState('08:00');
    const [newSlotEndTime, setNewSlotEndTime] = useState('09:00');
    const [newSlotPrice, setNewSlotPrice] = useState('');
    const [editPitchName, setEditPitchName] = useState('');
    const [editPitchPrice, setEditPitchPrice] = useState('');
    const [editPitchSlotDuration, setEditPitchSlotDuration] = useState('60');
    const [editPitchBookingWindow, setEditPitchBookingWindow] = useState('7');
    const [editPitchRescheduleEnabled, setEditPitchRescheduleEnabled] = useState(false);
    const [editPitchRescheduleBefore, setEditPitchRescheduleBefore] = useState('24');
    const [editPitchStartTime, setEditPitchStartTime] = useState('06:00');
    const [editPitchEndTime, setEditPitchEndTime] = useState('23:00');
    const [editPitchStatus, setEditPitchStatus] = useState('Active');
    const [editPitchCoverImage, setEditPitchCoverImage] = useState('');

    const { data: categories = [], isLoading } = useQuery({
        queryKey: ['groundCategories', groundId],
        queryFn: () => groundService.getGroundCategories(groundId),
        enabled: !!groundId,
    });

    const { data: slots = [], isLoading: slotsLoading } = useQuery({
        queryKey: ['slots', categoryId, selectedDate],
        queryFn: () => slotService.getSlotsByCategoryAndDate(categoryId, selectedDate),
        enabled: !!categoryId && !!selectedDate,
    });

    const category = categories.find(c => c.id === categoryId);

    const updatePitchMutation = useMutation({
        mutationFn: async (payload: any) => {
            return groundService.updateGroundCategory(categoryId, payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groundCategories', groundId] });
            setIsEditPitchModalOpen(false);
        }
    });

    const generateSlotsMutation = useMutation({
        mutationFn: async () => {
            return slotService.autoGenerateSlots(categoryId);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['slots', categoryId, selectedDate] });
            toast.success('Inventory generated based on working hours.');
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to generate slots');
        }
    });

    const clearSlotsMutation = useMutation({
        mutationFn: async () => {
            const slotsToDelete = slots.filter(s => !s.isBooked);
            return Promise.all(slotsToDelete.map(s => slotService.deleteSlot(s.id)));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['slots', categoryId, selectedDate] });
            toast.success('Unbooked slots cleared for this date.');
        }
    });

    const createSlotMutation = useMutation({
        mutationFn: async (payload: any) => {
            return slotService.createSlot(payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['slots', categoryId, selectedDate] });
            setIsAddSlotModalOpen(false);
            toast.success('Slot created successfully.');
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to create slot');
        }
    });

    // Calculate slot stats
    const totalSlots = slots.length;
    const bookedSlots = slots.filter(s => s.isBooked).length;
    const availableSlots = totalSlots - bookedSlots;
    const occupancyRate = totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 100) : 0;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-40">
                <Loader2 className="animate-spin text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" size={40} />
            </div>
        );
    }

    if (!category) {
        return (
            <div className="flex flex-col items-center justify-center py-40 text-slate-400 bg-[#050505] -mx-4 md:-mx-8 lg:-mx-12 min-h-[calc(100vh-100px)]">
                <Info size={48} className="mb-4 opacity-50 text-slate-600" />
                <h2 className="text-3xl font-black text-white tracking-tighter mb-2">Category Not Found</h2>
                <p className="font-bold tracking-wide text-slate-500 mb-8">The pitch or category you requested could not be loaded.</p>
                <Button onClick={() => router.push(`/grounds/${groundId}`)} className="bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs h-12 px-8 rounded-2xl border border-white/10 shadow-lg">Return to Ground</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-[1200px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-12 mt-12">
                    <div className="flex items-start gap-4">
                        <Link href={`/grounds/${groundId}`}>
                            <Button variant="ghost" className="h-12 w-12 rounded-2xl bg-white/[0.03] hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white transition-all shadow-inner shrink-0 mt-1">
                                <ArrowLeft size={20} />
                            </Button>
                        </Link>
                        <div>
                            <span className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em] block mb-2">Category Profile</span>
                            <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9] text-wrap break-words max-w-2xl">{category.name}</h1>
                            <p className="text-slate-400 font-bold tracking-tight text-lg mt-3">Pitch & Configuration Metadata</p>
                        </div>
                    </div>

                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4">
                        <Button
                            onClick={() => {
                                if (category) {
                                    setEditPitchName(category.name || '');
                                    setEditPitchPrice(category.hourlyPricing?.toString() || '');
                                    setEditPitchSlotDuration(category.slotDuration?.toString() || '60');
                                    setEditPitchBookingWindow(category.dayToAllowUserCanBook?.toString() || '7');
                                    setEditPitchRescheduleEnabled(category.isRescheduleEnabled || false);
                                    setEditPitchRescheduleBefore(category.rescheduleBefore?.toString() || '24');
                                    setEditPitchStatus(category.status || 'Active');

                                    // Initialize hours from workingDay if available
                                    if (category.workingDay && category.workingDay.length > 0) {
                                        setEditPitchStartTime(category.workingDay[0].startTime || '06:00');
                                        setEditPitchEndTime(category.workingDay[0].endTime || '23:00');
                                    }
                                }
                                setIsEditPitchModalOpen(true);
                            }}
                            className="w-full sm:w-auto h-14 px-8 rounded-2xl bg-white/[0.03] hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs border border-white/10 shadow-[0_4px_20px_-10px_rgba(255,255,255,0.1)] transition-all"
                        >
                            <Edit size={16} className="mr-3 text-emerald-400" />
                            Edit Setup
                        </Button>
                        <Button
                            onClick={() => {
                                if (slots.length === 0) {
                                    generateSlotsMutation.mutate();
                                } else {
                                    document.getElementById('slots-inventory')?.scrollIntoView({ behavior: 'smooth' });
                                }
                            }}
                            disabled={generateSlotsMutation.isPending}
                            className={cn(
                                "w-full sm:w-auto h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-xs transition-all",
                                slots.length === 0
                                    ? "bg-blue-600 hover:bg-blue-500 text-white border border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
                                    : "bg-emerald-500 hover:bg-emerald-400 text-black border border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]"
                            )}
                        >
                            {generateSlotsMutation.isPending ? (
                                <Loader2 className="animate-spin mr-3" size={14} />
                            ) : slots.length === 0 ? (
                                <Plus size={14} className="mr-3" />
                            ) : (
                                <Play size={14} className="mr-3 fill-black" />
                            )}
                            {slots.length === 0 ? 'Create Slots' : 'Manage Inventory'}
                        </Button>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

                    {/* Left Column: Configuration Profile */}
                    <div className="lg:col-span-7 space-y-6 lg:space-y-8">
                        <Card className="p-0 overflow-hidden bg-[#0A0A0A] border border-white/5 shadow-2xl rounded-[40px]">
                            <div className="p-8 md:p-10 border-b border-white/5 bg-gradient-to-br from-white/[0.02] to-transparent">
                                <h3 className="text-2xl font-black text-white tracking-tighter">Configuration Profile</h3>
                                <p className="text-slate-500 font-bold tracking-wide mt-1">Technical specifications and current operational status.</p>
                            </div>

                            <div className="p-8 md:p-10 space-y-4">
                                <div className="flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#111] shadow-inner group transition-colors hover:border-white/10">
                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-emerald-500/20 rounded-full" />
                                        Status
                                    </span>
                                    <span className={cn(
                                        "px-4 py-2 text-[10px] font-black rounded-xl uppercase tracking-[0.2em] shadow-sm border",
                                        category.status?.toLowerCase() === 'active'
                                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[inset_0_1px_1px_rgba(16,185,129,0.1)]"
                                            : "bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[inset_0_1px_1px_rgba(245,158,11,0.1)]"
                                    )}>
                                        {category.status}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#111] shadow-inner group transition-colors hover:border-white/10">
                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-slate-800 rounded-full group-hover:bg-slate-700 transition-colors" />
                                        Surface Type
                                    </span>
                                    <span className="text-lg font-black text-white tracking-tight">{category.turfType || 'Unspecified'}</span>
                                </div>

                                <div className="flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#111] shadow-inner group transition-colors hover:border-white/10">
                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-slate-800 rounded-full group-hover:bg-slate-700 transition-colors" />
                                        Dimensions
                                    </span>
                                    <span className="text-lg font-black text-white tracking-tight">{category.size || 'Standard'}</span>
                                </div>

                                {/* New Config Fields */}
                                <div className="flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#111] shadow-inner group transition-colors hover:border-white/10">
                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-slate-800 rounded-full group-hover:bg-slate-700 transition-colors" />
                                        Slot Duration
                                    </span>
                                    <span className="text-lg font-black text-white tracking-tight">{category.slotDuration || 60} mins</span>
                                </div>

                                <div className="flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#111] shadow-inner group transition-colors hover:border-white/10">
                                    <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-3">
                                        <div className="w-1.5 h-6 bg-slate-800 rounded-full group-hover:bg-slate-700 transition-colors" />
                                        Advance Booking
                                    </span>
                                    <span className="text-lg font-black text-white tracking-tight">{category.dayToAllowUserCanBook || 7} Days</span>
                                </div>

                                <div className="flex flex-col gap-2 p-5 rounded-2xl border border-white/5 bg-[#111] shadow-inner group transition-colors hover:border-white/10">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-3">
                                            <div className="w-1.5 h-6 bg-slate-800 rounded-full group-hover:bg-slate-700 transition-colors" />
                                            Reschedule Policy
                                        </span>
                                        <span className={cn(
                                            "px-4 py-2 text-[10px] font-black rounded-xl uppercase tracking-[0.2em] shadow-sm border",
                                            category.isRescheduleEnabled
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[inset_0_1px_1px_rgba(16,185,129,0.1)]"
                                                : "bg-slate-500/10 text-slate-400 border-slate-500/20 shadow-[inset_0_1px_1px_rgba(148,163,184,0.1)]"
                                        )}>
                                            {category.isRescheduleEnabled ? 'Enabled' : 'Disabled'}
                                        </span>
                                    </div>
                                    {category.isRescheduleEnabled && (
                                        <div className="mt-2 text-[11px] font-black text-emerald-500/80 uppercase tracking-widest pl-4 border-l-2 border-emerald-500/20 ml-2">
                                            Up to {category.rescheduleBefore || 24} hours before start
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Right Column: Pricing and Visuals */}
                    <div className="lg:col-span-5 space-y-6 lg:space-y-8">

                        {/* Pricing Card */}
                        <Card className="p-0 overflow-hidden bg-slate-900 border border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.05)] rounded-[40px] relative group">
                            {/* Inner glow effect */}
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-50 pointer-events-none" />
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 blur-[80px] -mr-20 -mt-20 pointer-events-none transition-opacity duration-700 group-hover:opacity-100 opacity-60" />

                            <div className="p-8 md:p-10 relative z-10">
                                <h3 className="text-2xl font-black text-white tracking-tighter mb-1">Hourly Pricing</h3>
                                <p className="text-emerald-500/80 font-bold tracking-wide text-sm mb-8">Base rate before dynamic multipliers.</p>

                                <div className="flex items-end gap-3 p-6 rounded-3xl bg-black/40 border border-emerald-500/10 shadow-inner backdrop-blur-md w-fit">
                                    <span className="text-5xl lg:text-6xl font-black text-emerald-400 tracking-tighter drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                                        ₹{category.hourlyPricing}
                                    </span>
                                    <span className="text-emerald-500/60 font-black pb-2 uppercase tracking-[0.2em] text-[10px]">
                                        / 60 mins
                                    </span>
                                </div>
                            </div>
                        </Card>

                        {/* Media Card */}
                        <Card className="p-10 border border-dashed border-white/10 bg-[#0A0A0A] shadow-inner rounded-[40px] relative overflow-hidden text-center flex flex-col items-center justify-center min-h-[300px]">
                            <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] to-[#111] pointer-events-none" />

                            <div className="relative z-10 flex flex-col items-center max-w-[280px]">
                                <div className="w-20 h-20 rounded-3xl bg-[#111] border border-white/5 flex items-center justify-center mb-6 shadow-inner text-slate-600">
                                    <Info size={32} />
                                </div>
                                <h4 className="text-xl font-black text-white mb-2 tracking-tighter">Pitch Visuals</h4>
                                <p className="text-slate-500 text-sm font-bold tracking-wide mb-8">No images uploaded for this specific pitch category yet.</p>
                                <Button className="h-12 px-8 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest text-xs border border-white/10 transition-all w-full">
                                    Upload Media
                                </Button>
                            </div>
                        </Card>

                    </div>
                </div>

                {/* Slots Management Section */}
                <div className="pt-12">
                    <div className="flex flex-col sm:flex-row items-end justify-between gap-6 mb-8">
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-tighter mb-2">Slot Inventory</h2>
                            <p className="text-slate-400 font-bold tracking-tight">Manage the specific daily availability for this pitch.</p>
                        </div>
                        <div className="w-full sm:w-[350px]">
                            <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 mb-2 block">Select Date</label>
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                icon={Calendar}
                                className="bg-[#111] border-white/5 text-white h-14 rounded-2xl font-bold tracking-widest"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Summary Stats */}
                        <Card className="lg:col-span-1 p-8 bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl h-fit space-y-6">
                            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-500 flex items-center gap-2">
                                <Activity size={14} /> Daily Summary
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center bg-[#111] p-5 rounded-2xl border border-white/5">
                                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Available</span>
                                    <span className="font-black text-emerald-400 text-2xl">{availableSlots}</span>
                                </div>
                                <div className="flex justify-between items-center bg-[#111] p-5 rounded-2xl border border-white/5">
                                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Booked</span>
                                    <span className="font-black text-amber-400 text-2xl">{bookedSlots}</span>
                                </div>
                                <div className="flex justify-between items-center bg-[#111] p-5 rounded-2xl border border-white/5">
                                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Occupancy</span>
                                    <span className="font-black text-blue-400 text-2xl">{occupancyRate}%</span>
                                </div>
                                <div className="pt-4 space-y-3">
                                    <Button
                                        onClick={() => {
                                            setNewSlotPrice(category?.hourlyPricing?.toString() || '');
                                            setIsAddSlotModalOpen(true);
                                        }}
                                        className="w-full h-12 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-black uppercase tracking-widest text-[10px] transition-all"
                                    >
                                        <Plus size={12} className="mr-2" />
                                        Add Custom Slot
                                    </Button>

                                    <Button
                                        onClick={() => {
                                            if (confirm('Are you sure you want to clear all unbooked slots for this date?')) {
                                                clearSlotsMutation.mutate();
                                            }
                                        }}
                                        disabled={clearSlotsMutation.isPending || slots.filter(s => !s.isBooked).length === 0}
                                        className="w-full h-12 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-black uppercase tracking-widest text-[10px] transition-all"
                                    >
                                        {clearSlotsMutation.isPending ? <Loader2 className="animate-spin mr-2" size={12} /> : <X size={12} className="mr-2" />}
                                        Clear Unbooked
                                    </Button>

                                    <Button
                                        onClick={() => generateSlotsMutation.mutate()}
                                        disabled={generateSlotsMutation.isPending}
                                        className="w-full h-12 rounded-2xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-black uppercase tracking-widest text-[10px] transition-all"
                                    >
                                        {generateSlotsMutation.isPending ? <Loader2 className="animate-spin mr-2" size={12} /> : <Activity size={12} className="mr-2" />}
                                        Force Sync
                                    </Button>
                                </div>
                            </div>
                        </Card>

                        {/* Slots Grid */}
                        <Card className="lg:col-span-3 min-h-[400px] border border-white/5 bg-[#0A0A0A] rounded-[40px] shadow-3xl p-8 relative overflow-hidden">
                            {/* Huge Background Date Text */}
                            <div className="absolute -right-10 -top-10 text-[150px] font-black text-white/5 tracking-tighter leading-none pointer-events-none z-0">
                                {new Date(selectedDate).getDate()}
                            </div>

                            <div className="relative z-10 flex flex-wrap items-center gap-4 text-xs font-black uppercase tracking-widest bg-[#111] p-3 rounded-2xl border border-white/5 w-fit mb-8">
                                <div className="flex items-center gap-2 text-emerald-400 px-3 py-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></span> Available
                                </div>
                                <div className="flex items-center gap-2 text-amber-500 px-3 py-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></span> Booked
                                </div>
                            </div>

                            {slotsLoading ? (
                                <div className="flex justify-center items-center h-[200px]">
                                    <Loader2 className="animate-spin text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" size={40} />
                                </div>
                            ) : (
                                <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {slots.map((slot, idx) => (
                                        <motion.div
                                            key={slot.id || idx}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className={cn(
                                                "p-6 rounded-3xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative group overflow-hidden",
                                                slot.isBooked
                                                    ? "bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40 opacity-80"
                                                    : "bg-[#111] border-white/5 hover:border-emerald-500/30 hover:bg-emerald-500/5 hover:-translate-y-1 shadow-lg hover:shadow-emerald-500/10"
                                            )}
                                        >
                                            <div className={cn(
                                                "absolute top-4 right-4",
                                                slot.isBooked ? "text-amber-500/50" : "text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            )}>
                                                {slot.isBooked ? <X size={16} /> : <Check size={16} />}
                                            </div>

                                            <Clock size={28} className={cn(
                                                "mb-4",
                                                slot.isBooked ? "text-amber-500/40" : "text-slate-400 group-hover:text-emerald-400 transition-colors"
                                            )} />
                                            <p className={cn(
                                                "font-black text-2xl tracking-tighter mb-1",
                                                slot.isBooked ? "text-amber-500/50" : "text-white"
                                            )}>
                                                {formatTime(slot.startTime)}
                                            </p>
                                            <p className={cn(
                                                "text-[9px] font-black uppercase tracking-[0.2em] mb-4",
                                                slot.isBooked ? "text-amber-500/70" : "text-emerald-500"
                                            )}>
                                                {slot.isBooked ? "Booked" : "Available"}
                                            </p>
                                            <div className={cn(
                                                "text-xs font-black tracking-widest py-2 px-4 rounded-xl w-full border backdrop-blur-sm transition-colors",
                                                slot.isBooked ? "bg-amber-500/10 border-amber-500/20 text-amber-500/50" : "bg-white/5 border-white/5 text-slate-400 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 group-hover:text-emerald-400"
                                            )}>
                                                ₹{slot.price}
                                            </div>
                                        </motion.div>
                                    ))}

                                    {slots.length === 0 && (
                                        <div className="col-span-full flex flex-col items-center justify-center py-20 border border-dashed border-white/10 rounded-3xl bg-[#111]">
                                            <Calendar size={64} className="mb-6 text-slate-800" />
                                            <p className="text-slate-500 font-bold uppercase tracking-widest text-sm mb-2">No active inventory</p>
                                            <p className="text-slate-600 font-medium">No slots generated for this category on the selected date.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>

            {/* Edit Pitch Side Drawer */}
            <AnimatePresence>
                {isEditPitchModalOpen && (
                    <div key="edit-pitch-modal" className="fixed inset-0 z-[100] flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={() => setIsEditPitchModalOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%', opacity: 0.5 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: '100%', opacity: 0.5 }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="relative w-full max-w-2xl bg-[#080808] border-l border-white/5 h-full shadow-2xl flex flex-col overflow-hidden will-change-transform"
                        >
                            <div className="p-8 md:p-10 border-b border-white/5 bg-[#050505]/50 backdrop-blur-xl shrink-0 z-10 sticky top-0 flex justify-between items-center">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                                            <div className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                                        </div>
                                        <p className="text-blue-500 font-black text-[11px] uppercase tracking-[0.3em]">Modify Unit</p>
                                    </div>
                                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Edit Pitch</h2>
                                </div>
                                <Button
                                    onClick={() => setIsEditPitchModalOpen(false)}
                                    variant="ghost"
                                    className="h-12 w-12 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all shadow-inner border border-white/5"
                                >
                                    <X size={20} />
                                </Button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-10 space-y-10">

                                {/* Section 1: Core Identifier */}
                                <div className="space-y-6 relative">
                                    <div className="absolute -left-10 top-2 bottom-0 w-[2px] bg-gradient-to-b from-blue-500/50 to-transparent hidden md:block" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] tracking-widest uppercase">01</div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Identity & Mapping</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2 col-span-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Custom Pitch Name <span className="text-blue-500">*</span></label>
                                            <input
                                                type="text"
                                                value={editPitchName}
                                                onChange={(e) => setEditPitchName(e.target.value)}
                                                placeholder="e.g. Turf A, Main Court"
                                                className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Display Status</label>
                                        <div className="flex gap-3">
                                            {['Active', 'Pending', 'Under Maintenance'].map((s) => (
                                                <button
                                                    key={s}
                                                    onClick={() => setEditPitchStatus(s)}
                                                    className={cn(
                                                        "flex-1 h-12 rounded-xl text-xs font-bold transition-all border",
                                                        editPitchStatus === s
                                                            ? "bg-blue-500/10 border-blue-500/50 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
                                                            : "bg-[#0f0f0f] border-white/5 text-slate-400 hover:border-white/20 hover:text-white"
                                                    )}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Section 2: Economics */}
                                <div className="space-y-6 relative">
                                    <div className="absolute -left-10 top-2 bottom-0 w-[2px] bg-gradient-to-b from-blue-500/30 to-transparent hidden md:block" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] tracking-widest uppercase">02</div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Booking Rules & Economics</h3>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Hourly Price <span className="text-blue-500">*</span></label>
                                            <div className="relative">
                                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</div>
                                                <input
                                                    type="number"
                                                    value={editPitchPrice}
                                                    onChange={(e) => setEditPitchPrice(e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full h-14 pl-9 pr-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Slot Duration</label>
                                            <div className="relative">
                                                <select
                                                    value={editPitchSlotDuration}
                                                    onChange={(e) => setEditPitchSlotDuration(e.target.value)}
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all appearance-none"
                                                >
                                                    <option value="30">30 Mins</option>
                                                    <option value="60">60 Mins</option>
                                                    <option value="90">90 Mins</option>
                                                    <option value="120">120 Mins</option>
                                                </select>
                                                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Adv. Booking</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={editPitchBookingWindow}
                                                    onChange={(e) => setEditPitchBookingWindow(e.target.value)}
                                                    placeholder="Days"
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                                                />
                                                <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 text-[10px] font-black uppercase tracking-widest pointer-events-none">Days</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 rounded-3xl bg-[#0f0f0f] border border-white/5 space-y-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="text-sm font-bold text-white tracking-tight">Allow Slot Rescheduling</h4>
                                                <p className="text-xs text-slate-500 mt-1">Users can modify their booked slots.</p>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer select-none">
                                                <input type="checkbox" className="sr-only peer" checked={editPitchRescheduleEnabled} onChange={(e) => setEditPitchRescheduleEnabled(e.target.checked)} />
                                                <div className="w-12 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500 border border-white/5"></div>
                                            </label>
                                        </div>

                                        <AnimatePresence>
                                            {editPitchRescheduleEnabled && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="space-y-2 pt-4 border-t border-white/5 overflow-hidden"
                                                >
                                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                                        <Clock size={12} className="text-blue-500" />
                                                        Minimum Deadline (Hours Before)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={editPitchRescheduleBefore}
                                                        onChange={(e) => setEditPitchRescheduleBefore(e.target.value)}
                                                        placeholder="e.g. 24"
                                                        className="w-full h-14 px-5 rounded-2xl bg-black/40 border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600"
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Section 3: Operations */}
                                <div className="space-y-6 relative">
                                    <div className="absolute -left-10 top-2 bottom-0 w-[2px] bg-gradient-to-b from-blue-500/10 to-transparent hidden md:block" />
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-black text-[10px] tracking-widest uppercase">03</div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Standard Operating Hours</h3>
                                    </div>

                                    <p className="text-sm text-slate-400">Sets the initial daily availability window. You can customize specific days later.</p>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Open At (24H)</label>
                                            <div className="relative">
                                                <input
                                                    type="time"
                                                    value={editPitchStartTime}
                                                    onChange={(e) => setEditPitchStartTime(e.target.value)}
                                                    className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all appearance-none outline-none [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Close At (24H)</label>
                                            <input
                                                type="time"
                                                value={editPitchEndTime}
                                                onChange={(e) => setEditPitchEndTime(e.target.value)}
                                                className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-blue-500/50 transition-all appearance-none outline-none [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
                                            />
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <div className="p-6 md:p-10 border-t border-white/5 bg-[#050505] shrink-0 mt-auto">
                                <Button
                                    className="w-full h-16 rounded-[24px] bg-blue-600 text-white hover:bg-blue-500 font-black uppercase tracking-[0.2em] text-sm shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] active:scale-[0.98] transition-all disabled:opacity-50 disabled:bg-white/5 disabled:text-white/30 disabled:border-white/10"
                                    onClick={() => {
                                        if (!editPitchName) return;

                                        // Map workingDay structure with LOWERCASE days for backend compatibility
                                        const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
                                        const updatedWorkingDay = weekDays.map(day => ({
                                            day,
                                            startTime: editPitchStartTime,
                                            endTime: editPitchEndTime,
                                            isActive: true,
                                            prices: [{
                                                startTime: editPitchStartTime,
                                                endTime: editPitchEndTime,
                                                typeWisePrice: Number(editPitchPrice) || 0,
                                                isActive: true
                                            }]
                                        }));

                                        const payload = {
                                            name: editPitchName,
                                            slotDuration: Number(editPitchSlotDuration) || 60,
                                            dayToAllowUserCanBook: Number(editPitchBookingWindow) || 7,
                                            isRescheduleEnabled: editPitchRescheduleEnabled,
                                            rescheduleBefore: editPitchRescheduleEnabled ? (Number(editPitchRescheduleBefore) || 24) : undefined,
                                            isActive: editPitchStatus === 'Active',
                                            status: editPitchStatus === 'Pending' ? 'pending' : undefined,
                                            coverImage: editPitchCoverImage || undefined,
                                            workingDay: updatedWorkingDay
                                        };
                                        updatePitchMutation.mutate(payload);
                                    }}
                                    disabled={!editPitchName || updatePitchMutation.isPending}
                                >
                                    {updatePitchMutation.isPending ? (
                                        <div className="flex items-center gap-3">
                                            <Loader2 className="animate-spin" size={20} /> Updating Unit
                                        </div>
                                    ) : 'Save Pitch Configuration'}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Add Custom Slot Modal */}
            <AnimatePresence>
                {isAddSlotModalOpen && (
                    <div key="add-slot-modal" className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAddSlotModalOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-lg bg-[#0A0A0A] border border-white/5 rounded-[40px] shadow-2xl overflow-hidden"
                        >
                            <div className="p-8 border-b border-white/5 flex justify-between items-center">
                                <div>
                                    <h3 className="text-2xl font-black text-white tracking-tighter">Add Custom Slot</h3>
                                    <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1">Manual Inventory Override</p>
                                </div>
                                <Button
                                    onClick={() => setIsAddSlotModalOpen(false)}
                                    variant="ghost"
                                    className="h-10 w-10 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400"
                                >
                                    <X size={18} />
                                </Button>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Start Time</label>
                                        <input
                                            type="time"
                                            value={newSlotStartTime}
                                            onChange={(e) => setNewSlotStartTime(e.target.value)}
                                            className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">End Time</label>
                                        <input
                                            type="time"
                                            value={newSlotEndTime}
                                            onChange={(e) => setNewSlotEndTime(e.target.value)}
                                            className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Slot Price (₹)</label>
                                    <input
                                        type="number"
                                        value={newSlotPrice}
                                        onChange={(e) => setNewSlotPrice(e.target.value)}
                                        placeholder="e.g. 1500"
                                        className="w-full h-14 px-5 rounded-2xl bg-[#0f0f0f] border border-white/5 text-white font-semibold focus:outline-none focus:border-emerald-500/50 transition-all outline-none"
                                    />
                                </div>

                                <Button
                                    onClick={() => {
                                        createSlotMutation.mutate({
                                            groundHasCategoryId: categoryId,
                                            date: selectedDate,
                                            startTime: newSlotStartTime,
                                            endTime: newSlotEndTime,
                                            price: Number(newSlotPrice),
                                            isActive: true,
                                            isBooked: false
                                        });
                                    }}
                                    disabled={!newSlotStartTime || !newSlotEndTime || !newSlotPrice || createSlotMutation.isPending}
                                    className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-widest text-xs shadow-lg shadow-emerald-500/20 transition-all mt-4"
                                >
                                    {createSlotMutation.isPending ? <Loader2 className="animate-spin mr-2" size={16} /> : <Plus size={16} className="mr-2" />}
                                    Create Slot
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
