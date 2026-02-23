'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { slotService } from '@/services/slotService';
import { groundService } from '@/services/groundService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Calendar, MapPin, Clock, Loader2, Plus, Check, X, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

const formatTime = (time: string | Date | any) => {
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

function SlotsManager() {
    const searchParams = useSearchParams();
    const initialGroundId = searchParams?.get('groundId') || '1';

    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [selectedGround, setSelectedGround] = useState<string>(initialGroundId);

    const { data: grounds = [] } = useQuery({
        queryKey: ['grounds'],
        queryFn: groundService.getAllGrounds,
    });

    const { data: slots = [], isLoading } = useQuery({
        queryKey: ['slots', selectedGround, selectedDate],
        queryFn: () => slotService.getSlotsByGroundAndDate(selectedGround, selectedDate),
        enabled: !!selectedGround && !!selectedDate,
    });

    // Calculate stats
    const totalSlots = slots.length;
    const bookedSlots = slots.filter(s => s.isBooked).length;
    const availableSlots = totalSlots - bookedSlots;
    const occupancyRate = totalSlots > 0 ? Math.round((bookedSlots / totalSlots) * 100) : 0;

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-8 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <Calendar size={20} className="text-emerald-500" />
                            </div>
                            <span className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">Inventory Control</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Slots
                        </h1>
                        <p className="text-slate-400 font-bold tracking-tight text-lg mt-2">Manage daily availability and pricing for your enterprise turfs.</p>
                    </div>
                    <Button className="shrink-0 h-14 px-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 font-black uppercase tracking-widest text-xs transition-all shadow-lg hover:shadow-emerald-500/25">
                        <Plus size={18} className="mr-3" />
                        Generate Slots
                    </Button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-4 lg:grid-cols-3 gap-6">
                    {/* Controls Sidebar (Elite Style) */}
                    <Card className="lg:col-span-1 p-8 bg-[#0A0A0A]/80 border-white/5 rounded-[40px] shadow-3xl backdrop-blur-xl h-fit space-y-8">
                        <div>
                            <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 mb-4 block">Select Ground</label>
                            <div className="space-y-3">
                                {grounds.map(ground => (
                                    <button
                                        key={ground.id}
                                        onClick={() => setSelectedGround(ground.id)}
                                        className={cn(
                                            "w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left border relative overflow-hidden group",
                                            selectedGround === ground.id
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
                                                : "bg-[#111] text-slate-400 border-white/5 hover:bg-white/5 hover:text-white"
                                        )}
                                    >
                                        <div className={cn("absolute left-0 top-0 bottom-0 w-1 transition-all", selectedGround === ground.id ? "bg-emerald-400" : "bg-transparent group-hover:bg-white/20")} />
                                        <MapPin size={20} className={cn("shrink-0", selectedGround === ground.id ? "text-emerald-400" : "text-slate-500")} />
                                        <span className="font-black tracking-tight text-sm truncate">{ground.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 mb-4 block">Select Date</label>
                            <Input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                icon={Calendar}
                                className="bg-[#111] border-white/5 text-white h-14 rounded-2xl font-bold tracking-widest"
                            />
                        </div>

                        <div className="pt-8 border-t border-white/10">
                            <h3 className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-6 flex items-center gap-2">
                                <Activity size={14} /> Daily Summary
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center bg-[#111] p-4 rounded-2xl border border-white/5">
                                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Available</span>
                                    <span className="font-black text-emerald-400 text-lg">{availableSlots}</span>
                                </div>
                                <div className="flex justify-between items-center bg-[#111] p-4 rounded-2xl border border-white/5">
                                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Booked</span>
                                    <span className="font-black text-amber-400 text-lg">{bookedSlots}</span>
                                </div>
                                <div className="flex justify-between items-center bg-[#111] p-4 rounded-2xl border border-white/5">
                                    <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Occupancy</span>
                                    <span className="font-black text-blue-400 text-lg">{occupancyRate}%</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Slots Grid (Elite Style) */}
                    <Card className="xl:col-span-3 lg:col-span-2 min-h-[500px] border border-white/5 bg-[#0A0A0A] rounded-[40px] shadow-3xl p-8 relative overflow-hidden">

                        {/* Huge Background Date Text */}
                        <div className="absolute -right-10 -top-10 text-[150px] font-black text-white/5 tracking-tighter leading-none pointer-events-none z-0">
                            {new Date(selectedDate).getDate()}
                        </div>

                        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 pb-6 border-b border-white/5 gap-4">
                            <div>
                                <h2 className="text-3xl font-black text-white tracking-tighter">
                                    {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long' })}
                                </h2>
                                <p className="text-emerald-400 font-bold tracking-tight">
                                    {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-xs font-black uppercase tracking-widest bg-[#111] p-2 rounded-2xl border border-white/5">
                                <div className="flex items-center gap-2 text-emerald-400 px-3 py-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></span> Available
                                </div>
                                <div className="flex items-center gap-2 text-amber-500 px-3 py-1">
                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></span> Booked
                                </div>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex justify-center items-center h-[300px]">
                                <Loader2 className="animate-spin text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" size={40} />
                            </div>
                        ) : (
                            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 lg:grid-cols-4 gap-4">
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
                                    <div className="col-span-full flex flex-col items-center justify-center py-32 border border-dashed border-white/10 rounded-3xl bg-[#111]">
                                        <Calendar size={64} className="mb-6 text-slate-800" />
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm mb-2">No active inventory</p>
                                        <p className="text-slate-600 font-medium">Generate slots to start accepting bookings.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default function SlotsPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center p-24"><Loader2 className="animate-spin text-emerald-500" /></div>}>
            <SlotsManager />
        </Suspense>
    );
}
