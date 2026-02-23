'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { groundService } from '@/services/groundService';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Search, MapPin, Loader2, Edit, Trash2, ShieldCheck, CalendarIcon, Map, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function GroundsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const queryClient = useQueryClient();
    const router = useRouter();
    
    const { data: grounds = [], isLoading } = useQuery({
        queryKey: ['grounds'],
        queryFn: groundService.getAllGrounds,
    });

    const filteredGrounds = grounds.filter((ground) =>
        ground.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ground.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ground.status?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const deleteMutation = useMutation({
        mutationFn: groundService.deleteGround,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['grounds'] });
            toast.success('Ground deleted successfully');
            setDeletingId(null);
        },
        onError: () => {
            toast.error('Failed to delete ground');
            setDeletingId(null);
        }
    });

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.preventDefault(); // Prevent Link navigation
        if (confirm('Are you sure you want to delete this ground? This action cannot be undone.')) {
            setDeletingId(id);
            deleteMutation.mutate(id);
        }
    };

    const getStatusStyles = (status: string) => {
        const s = status?.toLowerCase();
        if (s === 'approved') return {
            badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[inset_0_1px_1px_rgba(16,185,129,0.2)]',
            dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]',
            cardBorder: 'hover:border-emerald-500/30 hover:shadow-[0_0_40px_rgba(16,185,129,0.1)]',
            textHover: 'group-hover:text-emerald-400'
        };
        if (s === 'pending') return {
            badge: 'bg-amber-500/20 text-amber-500 border-amber-500/30 shadow-[inset_0_1px_1px_rgba(245,158,11,0.2)]',
            dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]',
            cardBorder: 'hover:border-amber-500/30 hover:shadow-[0_0_40px_rgba(245,158,11,0.1)]',
            textHover: 'group-hover:text-amber-400'
        };
        return {
            badge: 'bg-rose-500/20 text-rose-500 border-rose-500/30 shadow-[inset_0_1px_1px_rgba(244,63,94,0.2)]',
            dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]',
            cardBorder: 'hover:border-rose-500/30 hover:shadow-[0_0_40px_rgba(244,63,94,0.1)]',
            textHover: 'group-hover:text-rose-400'
        };
    };

    return (
        <div className="min-h-screen bg-[#050505] -mt-10 -mx-4 md:-mx-8 pb-32 px-4 md:px-8 xl:px-12 pt-16">
            <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 mt-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                <Map size={20} className="text-emerald-500" />
                            </div>
                            <span className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">Venue Control</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter drop-shadow-sm uppercase leading-[0.9]">
                            Grounds
                        </h1>
                        <p className="text-slate-400 font-bold tracking-tight text-lg mt-2">Manage your venue locations, pricing, and availability.</p>
                    </div>

                    <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4 items-center">
                        <div className="w-full sm:w-[350px] relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search grounds, cities, or status..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full h-14 pl-12 pr-4 bg-[#0A0A0A] border border-white/10 focus:border-emerald-500/50 focus:bg-white/[0.02] rounded-2xl text-white placeholder:text-slate-600 font-bold tracking-wide outline-none transition-all shadow-inner"
                            />
                        </div>
                        <Link href="/grounds/add/edit" className="w-full sm:w-auto">
                            <Button className="w-full sm:w-auto shrink-0 h-14 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black border border-emerald-400 font-black uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                                <Plus size={18} className="mr-3" />
                                Add Ground
                            </Button>
                        </Link>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center py-40">
                        <Loader2 className="animate-spin text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" size={40} />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
                        {filteredGrounds.map((ground, idx) => {
                            const styles = getStatusStyles(ground.status || '');

                            return (
                                <motion.div
                                    key={ground.id || idx}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: Math.min(idx * 0.05, 0.4) }}
                                >
                                    <div onClick={() => router.push(`/grounds/${ground.id}`)} className="cursor-pointer h-full">
                                        <Card className={cn(
                                            "p-0 overflow-hidden flex flex-col group h-full min-h-[460px] bg-[#0A0A0A] border border-white/10 transition-all duration-500 rounded-[40px] shadow-2xl relative",
                                            styles.cardBorder
                                        )}>
                                            {/* Top Image Section */}
                                            <div className="h-[260px] relative overflow-hidden bg-slate-900 border-b border-white/5">
                                                {ground.coverImage ? (
                                                    <img 
                                                        src={ground.coverImage} 
                                                        alt={ground.name} 
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out opacity-90 group-hover:opacity-100" 
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-700 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 to-black">
                                                        <MapPin size={48} className="opacity-40 mb-2" />
                                                        <span className="text-xs uppercase tracking-widest font-bold opacity-40">No Image provided</span>
                                                    </div>
                                                )}
                                                
                                                {/* Image Overlays */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-transparent" />
                                                <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />

                                                {/* Status Pill */}
                                                <div className="absolute top-6 right-6 z-10">
                                                    <div className={cn(
                                                        "px-4 py-2 text-[10px] font-black rounded-xl uppercase tracking-[0.2em] border backdrop-blur-xl flex items-center gap-2",
                                                        styles.badge
                                                    )}>
                                                        <span className={cn("w-1.5 h-1.5 rounded-full", styles.dot)} />
                                                        {ground.status || 'Unknown'}
                                                    </div>
                                                </div>

                                                {/* Action Buttons Overlay (on hover) */}
                                                <div className="absolute top-6 left-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                                                    <button 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.push(`/grounds/${ground.id}/edit`);
                                                        }}
                                                        className="w-10 h-10 rounded-xl bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-emerald-500 hover:border-emerald-500 hover:text-black transition-all shadow-xl group/edit"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => handleDelete(ground.id, e)}
                                                        disabled={deleteMutation.isPending && deletingId === ground.id}
                                                        className="w-10 h-10 rounded-xl bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-rose-500 hover:border-rose-500 transition-all shadow-xl disabled:opacity-50"
                                                    >
                                                        {deleteMutation.isPending && deletingId === ground.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Bottom Content Section */}
                                            <div className="p-8 flex-1 flex flex-col relative z-20 bg-[#0A0A0A]">
                                                {/* Absolute positioned Title to overlap the image */}
                                                <div className="absolute -top-16 left-8 right-8">
                                                    <h3 className={cn("text-3xl font-black text-white mb-2 tracking-tighter drop-shadow-lg truncate transition-colors", styles.textHover)}>
                                                        {ground.name}
                                                    </h3>
                                                    <div className="flex items-center text-slate-400 font-bold tracking-wide text-sm truncate bg-black/40 backdrop-blur-md w-fit px-3 py-1.5 rounded-lg border border-white/10">
                                                        <MapPin size={14} className="mr-2 shrink-0 text-emerald-500" />
                                                        <span className="truncate">{ground.address1}, {ground.city}</span>
                                                    </div>
                                                </div>

                                                {/* Push content down to avoid overlap */}
                                                <div className="mt-8 flex-1 flex flex-col">
                                                    <div className="grid grid-cols-2 gap-4 mb-6 relative">
                                                        <div className="bg-[#111] border border-white/5 p-4 rounded-2xl relative overflow-hidden group/card shadow-inner">
                                                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity" />
                                                            <p className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-1 flex items-center gap-1.5 relative z-10"><MapPin size={12} className="text-slate-600" /> Region</p>
                                                            <p className="text-sm font-bold text-slate-300 truncate capitalize relative z-10" title={`${ground.state}, ${ground.country}`}>{ground.state || 'N/A'}</p>
                                                        </div>
                                                        <div className="bg-[#111] border border-white/5 p-4 rounded-2xl relative overflow-hidden group/card shadow-inner">
                                                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity" />
                                                            <p className="text-[10px] uppercase tracking-widest font-black text-slate-500 mb-1 flex items-center gap-1.5 relative z-10"><CalendarIcon size={12} className="text-slate-600" /> Added On</p>
                                                            <p className="text-sm font-bold text-slate-300 relative z-10">
                                                                {ground.createdAt ? new Date(ground.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-white/5">
                                                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shadow-[inset_0_1px_1px_rgba(16,185,129,0.1)]">
                                                            <ShieldCheck size={14} className="text-emerald-500" />
                                                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Verified</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 group-hover:text-white transition-colors">
                                                            Details <span className="group-hover:translate-x-1 transition-transform inline-block">→</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </Card>
                                    </div >
                                </motion.div>
                            );
                        })}

                        {filteredGrounds.length === 0 && (
                            <div className="col-span-full py-32 text-center flex flex-col items-center justify-center border border-dashed border-white/10 rounded-[40px] bg-[#0A0A0A] backdrop-blur-sm relative overflow-hidden">
                                <div className="absolute inset-0 bg-[#0A0A0A] pointer-events-none" />
                                <div className="relative z-10 flex flex-col items-center">
                                    <div className="w-20 h-20 rounded-3xl bg-[#111] border border-white/5 flex items-center justify-center mb-6 shadow-inner">
                                        <MapPin size={32} className="text-slate-700" />
                                    </div>
                                    <p className="text-2xl font-black text-white tracking-tighter mb-2">No Grounds Found</p>
                                    <p className="text-sm font-bold tracking-wide text-slate-500 mb-8">We couldn't find any venues matching "{searchTerm}".</p>
                                    <Button className="bg-white/5 hover:bg-white/10 text-white border border-white/10 font-black uppercase tracking-widest text-xs h-12 px-8 rounded-2xl transition-all" onClick={() => setSearchTerm('')}>
                                        Clear Search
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
